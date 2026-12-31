
import{test}from"node:test";import assert from"node:assert/strict";
import{buildStories,wipOver,escapeHtml,parseRefs,developmentFor,pullStateLabel,type Issue,type Pull}from"./board-rules.ts";
import{parseIssue,parsePull,fetchBoard,parseSnapshot,reviewStatus,RateLimitError,ContractError}from"./board-github.ts";
import{dashboard}from"./board-charts.ts";
const iss=(n:number,labels:string[],o:Partial<Issue>={}):Issue=>({number:n,title:`t${n}`,state:"open",labels,assignees:[],htmlUrl:"https://x",createdAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z",closedAt:null,parent:null,milestone:null,body:"",...o});
test("closed story with open child is Closed + invalid flag, never Resolved",()=>{
 const s=buildStories([iss(1,["story","lane: Game","agent: edge"],{state:"closed"}),iss(2,["task"],{parent:1})]);
 assert.equal(s[0].state,"Closed");assert.equal(s[0].flagged,true);});
test("agent order label>assignee>UNKNOWN, lane UNKNOWN quarantine",()=>{
 const s=buildStories([iss(1,["story"],{assignees:["bob"]}),iss(2,["story","agent: opera","lane: Docs"])]);
 assert.equal(s[0].agent,"bob");assert.equal(s[0].lane,"UNKNOWN");assert.equal(s[1].agent,"opera");});
test("expedite only P0, WIP soft ends unlimited",()=>{
 assert.equal(buildStories([iss(1,["story","P0"])])[0].expedite,true);
 assert.equal(wipOver("Active",5),true);assert.equal(wipOver("New",99),false);assert.equal(wipOver("Closed",99),false);});
test("escaping",()=>assert.equal(escapeHtml("<b>&"),"&lt;b&gt;&amp;"));
test("contract parseIssue parent + drift throws",()=>{
 const raw={number:5,title:"x",state:"open",labels:[{name:"task"}],assignees:[],html_url:"u",created_at:"c",updated_at:"u",closed_at:null,parent_issue_url:"https://api.github.com/repos/o/r/issues/3",milestone:null,body:""};
 assert.equal(parseIssue(raw).parent,3);
 assert.throws(()=>parseIssue({...raw,labels:"no"}),ContractError);});
test("fetchBoard pagination, dedupe, rate limit",async()=>{
 const mk=(n:number)=>({number:n,title:"x",state:"open",labels:[{name:"story"}],assignees:[],html_url:"u",created_at:"c",updated_at:"u",closed_at:null,parent_issue_url:null,milestone:null,body:""});
 let calls=0;const fake=async(url:string)=>{calls++;
  if(url.includes("/pulls"))return[];
  assert.ok(!url.includes("labels="));return url.includes("page=1")?[mk(1),mk(1),{...mk(2),labels:[],parent_issue_url:"https://api.github.com/repos/o/r/issues/1"}]:[]};
 const d=await fetchBoard(fake as never);assert.equal(d.issues.length,2);assert.equal(d.issues[1].parent,1);assert.ok(calls>=2);
 const limited=async()=>{throw new RateLimitError("x")};
 await assert.rejects(()=>fetchBoard(limited as never),RateLimitError);});
test("parsePull head short",()=>assert.equal(parsePull({number:1,title:"t",draft:true,html_url:"u",head:{sha:"1234567890"},labels:[]}).head,"12345678"));

test("state derives from kids, label cannot jump, all-done Resolved",()=>{
 const jump=buildStories([iss(1,["story","state: resolved"]),iss(2,["task","doing"],{parent:1})]);
 assert.equal(jump[0].state,"Active");
 const done=buildStories([iss(1,["story"]),iss(2,["task"],{parent:1,state:"closed"})]);
 assert.equal(done[0].state,"Resolved");
 const emptyClosed=buildStories([iss(1,["story"],{state:"closed"})]);
 assert.equal(emptyClosed[0].state,"Closed");assert.equal(emptyClosed[0].flagged,true);
 const unlabelled=buildStories([iss(1,["story"],{state:"closed"}),iss(2,[],{parent:1})]);
 assert.equal(unlabelled[0].state,"Closed");assert.equal(unlabelled[0].flagged,true);
 assert.equal(unlabelled[0].tasks.length,1);});
test("missing agent UNKNOWN, task owner label readable",()=>{
 const s=buildStories([iss(1,["story"]),iss(2,["task","agent: opera"],{parent:1})]);
 assert.equal(s[0].agent,"UNKNOWN");assert.equal(s[0].tasks[0].labels.includes("agent: opera"),true);});
test("parseSnapshot validates, keeps body for AC/blocked, drift throws",()=>{
 const snap=parseSnapshot({fetchedAt:"2026-12-20T00:00:00Z",issues:[iss(1,["story"],{body:"- [ ] ac"})],pulls:[]});
 assert.equal(snap.issues[0].body,"- [ ] ac");
 assert.throws(()=>parseSnapshot({fetchedAt:"2026-12-20T00:00:00Z",issues:[{...iss(1,["story"]),body:7}],pulls:[]}),ContractError);
 assert.throws(()=>parseSnapshot({fetchedAt:"2026-12-20T00:00:00Z",issues:[{number:1}],pulls:[]}),ContractError);});
test("dashboard lead median even count, flagged not done in CFD",()=>{
 const mk=(n:number,c:string)=>iss(n,["story","lane: Game"],{state:"closed",closedAt:c});
 const d=dashboard(buildStories([mk(1,"2026-12-03T00:00:00Z"),mk(2,"2026-12-05T00:00:00Z"),iss(3,["task"],{parent:1,state:"closed"}),iss(4,["task"],{parent:2,state:"closed"})]));
 assert.equal(d.leadMedian,3);});

test("state:active label alone cannot jump; strict snapshot sabotage",()=>{
 assert.equal(buildStories([iss(1,["story","state: active"])])[0].state,"New");
 const base={fetchedAt:"2026-12-20T00:00:00Z",issues:[iss(1,["story"])],pulls:[]};
 assert.throws(()=>parseSnapshot({...base,issues:[{...iss(1,["story"]),assignees:[7]}]}),ContractError);
 assert.throws(()=>parseSnapshot({...base,issues:[{...iss(1,["story"]),parent:"1"}]}),ContractError);
 assert.throws(()=>parseSnapshot({...base,fetchedAt:new Date(Date.now()+864e5).toISOString()}),ContractError);
 assert.throws(()=>parseSnapshot({...base,pulls:[{number:1,title:"t",draft:"yes",htmlUrl:"u",head:"h",labels:[]}]}),ContractError);
 assert.throws(()=>parseSnapshot({fetchedAt:base.fetchedAt,issues:base.issues}),ContractError);});

const pull=(n:number,o:Partial<Pull>={}):Pull=>({number:n,title:`pr${n}`,draft:false,htmlUrl:"https://x",head:"abc12345",labels:[],state:"open",merged:false,mergedAt:null,branch:`feat/${n}`,updatedAt:"2026-12-21T00:00:00Z",closingRefs:[],refs:[],review:"UNKNOWN",ci:"UNKNOWN",blackbox:"UNKNOWN",...o});
test("epic from parent epic issue only, never title-derived",()=>{
 const withEpic=buildStories([iss(10,["epic"],{title:"E1 Live"}),iss(1,["story"],{parent:10,title:"FW-09 x"})]);
 assert.deepEqual(withEpic[0].epic,{number:10,title:"E1 Live"});
 // Sabotage: FW title but no parent -> UNKNOWN (null), not code-derived.
 assert.equal(buildStories([iss(1,["story"],{title:"FW-09 x"})])[0].epic,null);
 // Parent without epic label is not an epic.
 assert.equal(buildStories([iss(10,["story"]),iss(1,["story"],{parent:10})]).find(s=>s.issue.number===1)!.epic,null);
 // Parent number pointing at a missing issue -> null, no crash.
 assert.equal(buildStories([iss(1,["story"],{parent:99})])[0].epic,null);});
test("closing refs close, plain refs only reference, list closes first only",()=>{
 assert.deepEqual(parseRefs("Closes #2\nRefs #1 and #3"),{closingRefs:[2],refs:[1,3]});
 assert.deepEqual(parseRefs("Fixes #2, #3"),{closingRefs:[2],refs:[3]});
 assert.deepEqual(parseRefs("resolves #4, closes #5"),{closingRefs:[4,5],refs:[]});
 assert.deepEqual(parseRefs("no refs"),{closingRefs:[],refs:[]});});
test("development maps via story/task refs, ignores unrelated PRs",()=>{
 const story=buildStories([iss(1,["story"]),iss(2,["task"],{parent:1}),iss(3,["test"],{parent:1})])[0];
 const dev=developmentFor(story,[
  pull(20,{closingRefs:[2]}),
  pull(21,{refs:[1],state:"closed",merged:true}),
  pull(22,{closingRefs:[99],refs:[98]}),
  pull(23,{refs:[3],draft:true})]);
 assert.deepEqual(dev.map(d=>[d.pull.number,d.closing,d.via]),[[23,false,[3]],[20,true,[2]],[21,false,[1]]]);
 assert.equal(pullStateLabel(dev[2].pull),"merged");
 assert.equal(pullStateLabel(pull(9,{state:"closed"})),"closed (not merged)");});
test("parsePull branch/merged/refs; drift throws",()=>{
 const p=parsePull({number:7,title:"t",draft:false,html_url:"u",state:"closed",merged_at:"2026-12-21T00:00:00Z",updated_at:"2026-12-21T01:00:00Z",body:"Closes #2, see #1",head:{sha:"1234567890",ref:"feat/x"},labels:[]});
 assert.equal(p.branch,"feat/x");assert.equal(p.merged,true);assert.equal(p.state,"closed");
 assert.deepEqual(p.closingRefs,[2]);assert.deepEqual(p.refs,[1]);
 assert.equal(p.review,"UNKNOWN");assert.equal(p.ci,"UNKNOWN");
 assert.throws(()=>parsePull({number:7,title:"t",html_url:"u",labels:[]}),ContractError);});
test("snapshot pull fields: old snapshot compat, new-field drift throws",()=>{
 const base={fetchedAt:"2026-12-20T00:00:00Z",issues:[iss(1,["story"])]};
 const old=parseSnapshot({...base,pulls:[{number:1,title:"t",draft:true,htmlUrl:"u",head:"h",labels:[]}]});
 assert.equal(old.pulls[0].state,"open");assert.equal(old.pulls[0].merged,false);
 assert.equal(old.pulls[0].branch,"UNKNOWN");assert.deepEqual(old.pulls[0].closingRefs,[]);
 assert.equal(old.pulls[0].review,"UNKNOWN");
 const good={...pull(2,{closingRefs:[1]})};
 assert.equal(parseSnapshot({...base,pulls:[good]}).pulls[0].closingRefs[0],1);
 for(const bad of[{...good,branch:7},{...good,state:"merged"},{...good,merged:"yes"},
  {...good,closingRefs:["1"]},{...good,refs:"1"},{...good,review:3},{...good,ci:null}])
  assert.throws(()=>parseSnapshot({...base,pulls:[bad]}),ContractError);});
test("fetchBoard pulls state=all bounded, enriches referenced open only",async()=>{
 const urls:string[]=[];
 const rawPull=(n:number,body:string,state="open")=>({number:n,title:"t",draft:false,html_url:"u",state,merged_at:null,updated_at:"2026-12-21T00:00:00Z",body,head:{sha:"1234567890",ref:"feat/x"},labels:[]});
 const fake=async(url:string)=>{urls.push(url);
  if(url.includes("/issues?"))return url.includes("page=1")?[{number:1,title:"s",state:"open",labels:[{name:"story"}],assignees:[],html_url:"u",created_at:"c",updated_at:"u",closed_at:null,parent_issue_url:null,milestone:null,body:""}]:[];
  if(url.includes("/pulls?")){assert.ok(url.includes("state=all"));return url.includes("page=1")?[rawPull(10,"Closes #1"),rawPull(11,"nothing"),rawPull(12,"Closes #1","closed")]:[]}
  if(url.includes("/pulls/10/reviews"))return[{user:{login:"a"},state:"APPROVED",commit_id:"1234567890abcdef"},{user:{login:"a"},state:"CHANGES_REQUESTED",commit_id:"1234567890abcdef"},{user:{login:"b"},state:"COMMENTED"}];
  if(url.includes("/issues/10/comments"))return[{body:"[build] ready for review"}];
  if(url.includes("/check-runs"))return{check_runs:[{status:"completed",conclusion:"success"},{status:"completed",conclusion:"failure"}]};
  throw new Error(`unexpected ${url}`)};
 const d=await fetchBoard(fake as never);
 const byNum=new Map(d.pulls.map(p=>[p.number,p]));
 assert.equal(byNum.get(10)!.review,"CHANGES_REQUESTED ×1 @ 12345678");
 assert.equal(byNum.get(10)!.ci,"failing 1/2");
 assert.equal(byNum.get(11)!.review,"UNKNOWN"); // unreferenced: not enriched
 assert.equal(byNum.get(12)!.review,"UNKNOWN"); // closed: not enriched
 assert.ok(!urls.some(u=>u.includes("/pulls/11/")||u.includes("/pulls/12/")));
 assert.ok(urls.filter(u=>u.includes("/pulls?")).length<=3);});
test("review status: [review] comment verdict, no formal review",()=>{
 // Meridian verdicts are [review] comments; formal reviews are absent.
 assert.equal(reviewStatus([], [{body:"[build] ready"},{body:"[review] seat · REQUIRED FIXES (2)"}]),"REQUIRED FIXES");
 assert.equal(reviewStatus([], [{body:"[review] REQUEST CHANGES"},{body:"[review] APPROVE exact head"}]),"APPROVE");
 assert.equal(reviewStatus([], []),"none yet"); // comments loaded, truly none
 assert.equal(reviewStatus([], null),"UNKNOWN"); // comments not loaded
 assert.equal(reviewStatus(null, []),"UNKNOWN"); // reviews not loaded
 assert.equal(reviewStatus(null, null),"UNKNOWN");
 // Verdict posted as a COMMENTED PR review body, no issue comment.
 assert.equal(reviewStatus([{state:"COMMENTED",body:"[review] rock · REQUIRED FIXES (2)",submitted_at:"2026-12-23T11:00:35Z",user:{login:"x"}}],[]),"REQUIRED FIXES");
 // Newest wins across both sources, either direction.
 assert.equal(reviewStatus([{state:"COMMENTED",body:"[review] APPROVE",submitted_at:"2026-12-23T12:00:00Z",user:{login:"x"}}],
  [{body:"[review] REQUIRED FIXES",created_at:"2026-12-23T11:00:00Z"}]),"APPROVE");
 assert.equal(reviewStatus([{state:"COMMENTED",body:"[review] APPROVE",submitted_at:"2026-12-23T11:00:00Z",user:{login:"x"}}],
  [{body:"[review] REQUEST CHANGES",created_at:"2026-12-23T12:00:00Z"}]),"REQUEST CHANGES");});

import{seatRoster,seatMark,claimPool}from"./board-rules.ts";
test("seat roster core + live labels, marks distinct",()=>{
 const r=seatRoster([iss(1,["story","agent: zeta"]),iss(2,["story"])]);
 assert.ok(r.includes("edge")&&r.includes("opera")&&r.includes("zeta"));
 assert.notEqual(seatMark("chrome").glyph,seatMark("firefox").glyph);
 assert.deepEqual(seatMark("zeta"),seatMark("zeta"));});
test("claim pool available/doing/blocked, closed story excluded",()=>{
 const s=buildStories([iss(1,["story","lane: Game","agent: edge"]),
  iss(2,["task"],{parent:1}),iss(3,["task","doing"],{parent:1}),
  iss(4,["test","blocked"],{parent:1}),iss(5,["task"],{parent:1,state:"closed"})]);
 const p=claimPool(s);
 assert.deepEqual(p.avail.map(x=>x.task.number),[2]);
 assert.deepEqual(p.doing.map(x=>x.task.number),[3]);
 assert.deepEqual(p.blocked.map(x=>x.task.number),[4]);});

import{deriveState,invalidClose,swimlaneOf,STATES,WIP,epicGroups,rollup,annotation,storyMatches,visibleKids,nextRadioIndex,taskColumn,testOutcome}from"./board-rules.ts";
test("semantics: Active is doing only, Resolved awaiting acceptance only",()=>{
 const story=iss(1,["story"]);
 // Closed child alone is not Active (the old conflation).
 assert.equal(deriveState(story,[iss(2,["task"],{parent:1,state:"closed"}),iss(3,["task"],{parent:1})]),"New");
 // state: labels cannot manufacture Active or Resolved.
 assert.equal(deriveState(iss(1,["story","state: active"]),[iss(2,["task"],{parent:1})]),"New");
 assert.equal(deriveState(iss(1,["story","state: resolved"]),[iss(2,["task"],{parent:1})]),"New");
 // Doing child is Active; doing label on a closed child is not.
 assert.equal(deriveState(story,[iss(2,["task","doing"],{parent:1})]),"Active");
 assert.equal(deriveState(story,[iss(2,["task","doing"],{parent:1,state:"closed"}),iss(3,["task"],{parent:1})]),"New");
 // All children closed + story open = Resolved, never auto-Closed.
 assert.equal(deriveState(story,[iss(2,["task"],{parent:1,state:"closed"})]),"Resolved");
 // No children + open = New; closed-early = Closed + invalid.
 assert.equal(deriveState(story,[]),"New");
 assert.equal(invalidClose(iss(1,["story"],{state:"closed"}),[iss(2,["task"],{parent:1})]),true);
 assert.equal(invalidClose(iss(1,["story"],{state:"closed"}),[iss(2,["task"],{parent:1,state:"closed"})]),false);
 assert.equal(invalidClose(story,[iss(2,["task"],{parent:1})]),false);});
test("task states To do/Doing/Done; failed test stays failed when closed",()=>{
 assert.equal(taskColumn(iss(2,["task"])),"To do");
 assert.equal(taskColumn(iss(2,["task","doing"])),"Doing");
 assert.equal(taskColumn(iss(2,["task","doing"],{state:"closed"})),"Done");
 assert.equal(testOutcome(iss(3,["test","test: failed"],{state:"closed"})),"failed");
 assert.equal(testOutcome(iss(3,["test"],{state:"closed"})),"passed");
 assert.equal(testOutcome(iss(3,["test"])),"not run");});
test("review verdict bound to exact head; stale or unbound is UNKNOWN",()=>{
 const head="abc12345";
 assert.equal(reviewStatus([], [{body:"[review] APPROVE exact head abc12345"}],head),"APPROVE @ abc12345");
 assert.match(reviewStatus([], [{body:"[review] APPROVE exact head def67890"}],head),/^UNKNOWN — verdict bound to def67890/);
 assert.match(reviewStatus([], [{body:"[review] APPROVE"}],head),/^UNKNOWN — verdict names no head/);
 // Formal review on an old commit does not read current.
 assert.match(reviewStatus([{user:{login:"a"},state:"APPROVED",commit_id:"def67890aaaa"}],[],head),/^UNKNOWN/);
 assert.equal(reviewStatus([{user:{login:"a"},state:"APPROVED",commit_id:"abc12345ffff"}],[],head),"APPROVED ×1 @ abc12345");});
test("epic one container with rollup; annotation counts tasks and tests",()=>{
 const stories=buildStories([
  iss(10,["epic"],{title:"E1"}),iss(11,["epic"],{title:"E2"}),
  iss(1,["story"],{parent:10}),iss(2,["story"],{parent:10,state:"closed"}),iss(3,["story"],{parent:11}),
  iss(4,["task"],{parent:1,state:"closed"}),iss(5,["test","test: failed"],{parent:1,state:"closed"}),
  iss(6,["test"],{parent:1}),iss(7,["task"],{parent:2,state:"closed"})]);
 const groups=epicGroups(stories);
 assert.deepEqual(groups.map(g=>[g.key,g.stories.length]),[["#10",2],["#11",1]]);
 assert.deepEqual(rollup(groups[0].stories),{stories:2,storiesClosed:1,tasks:4,tasksDone:3,byState:{New:0,Active:0,Resolved:1,QA:0,Closed:1}});
 const a=annotation(stories.find(s=>s.issue.number===1)!);
 assert.deepEqual(a,{tasksDone:2,tasksTotal:3,tasksDoing:0,testsPassed:0,testsFailed:1,testsNotRun:1,testsTotal:2});});
test("seat/search filter keeps parents: matching task keeps its story",()=>{
 const stories=buildStories([
  iss(10,["epic"],{title:"E1"}),
  iss(1,["story","agent: chrome"],{parent:10,title:"alpha"}),
  iss(2,["task","agent: edge"],{parent:1,title:"needle work"}),
  iss(3,["task","agent: chrome"],{parent:1,title:"other"})]);
 const s=stories[0];
 assert.equal(storyMatches(s,"edge",""),true);
 assert.deepEqual(visibleKids(s,"edge","").map(k=>k.number),[2]);
 assert.equal(storyMatches(s,"","needle"),true);
 assert.deepEqual(visibleKids(s,"","needle").map(k=>k.number),[2]);
 assert.equal(storyMatches(s,"opera",""),false);
 // Story itself matching shows all its kids.
 assert.deepEqual(visibleKids(s,"chrome","alpha").map(k=>k.number),[2,3]);});
test("radio keyboard: arrows wrap, Home/End jump, other keys ignored",()=>{
 assert.equal(nextRadioIndex(0,"ArrowRight",4),1);
 assert.equal(nextRadioIndex(3,"ArrowRight",4),0);
 assert.equal(nextRadioIndex(0,"ArrowLeft",4),3);
 assert.equal(nextRadioIndex(2,"ArrowDown",4),3);
 assert.equal(nextRadioIndex(2,"ArrowUp",4),1);
 assert.equal(nextRadioIndex(2,"Home",4),0);
 assert.equal(nextRadioIndex(2,"End",4),3);
 assert.equal(nextRadioIndex(2,"Tab",4),null);
 assert.equal(nextRadioIndex(0,"ArrowRight",0),null);});

test("dashboard delivered counts valid closes only, invalid excluded",()=>{
 const d=dashboard(buildStories([
  iss(1,["story"],{state:"closed",closedAt:"2026-12-03T00:00:00Z"}),
  iss(2,["task"],{parent:1,state:"closed"}),
  iss(3,["story"],{state:"closed",closedAt:"2026-12-03T00:00:00Z"}),
  iss(4,["task"],{parent:3})]));
 assert.equal(d.closed,1);assert.equal(d.remaining,1);assert.equal(d.total,2);});

import{acceptance,blockedInfo,wipBreaches,driftCheck,ageLabel,traceFor}from"./board-rules.ts";
import{blackboxStatus,ciStatus}from"./board-github.ts";
test("seat-tagged verdicts count, [build] never does, head-bound",()=>{
 const head="88b4caaa";
 assert.equal(reviewStatus([], [{body:"[opera] review: FAIL purpose-fit at head 88b4caaa"}],head),"FAIL @ 88b4caaa");
 assert.equal(reviewStatus([], [{body:"[rock] REQUIRED FIXES head 88b4caaa"}],head),"REQUIRED FIXES @ 88b4caaa");
 assert.match(reviewStatus([], [{body:"[opera] review: FAIL, no head named"}],head),/^UNKNOWN — verdict names no head/);
 assert.equal(reviewStatus([], [{body:"[build] APPROVE everything"}],head),"none yet");
 // Newest seat verdict wins over an older [review].
 assert.equal(reviewStatus([], [
  {body:"[review] APPROVE head 88b4caaa",created_at:"2026-12-23T10:00:00Z"},
  {body:"[opera] review: FAIL head 88b4caaa",created_at:"2026-12-23T11:00:00Z"}],head),"FAIL @ 88b4caaa");});
test("blackbox chip head-bound; a request is not a verdict",()=>{
 assert.equal(blackboxStatus([{body:"[build] please run blackbox"}], "abc12345"),"none yet");
 assert.equal(blackboxStatus([{body:"blackbox PASS @ abc12345"}], "abc12345"),"PASS @ abc12345");
 assert.match(blackboxStatus([{body:"blackbox FAIL @ def67890"}], "abc12345"),/^UNKNOWN — blackbox bound to def67890/);
 assert.match(blackboxStatus([{body:"FAIL blackbox"}], "abc12345"),/^UNKNOWN — blackbox names no head/);
 assert.equal(blackboxStatus(null,"abc12345"),"UNKNOWN");});
test("CI skipped is not passing",()=>{
 const run=(conclusion:string)=>({status:"completed",conclusion});
 assert.equal(ciStatus([run("success"),run("success"),run("skipped")]),"passing 2/2 · skipped 1");
 assert.equal(ciStatus([run("success"),run("failure"),run("skipped")]),"failing 1/3 · skipped 1");
 assert.equal(ciStatus([]),"none reported");});
test("acceptance criteria from checkboxes; empty body is UNKNOWN",()=>{
 assert.equal(acceptance(""),null);
 assert.deepEqual(acceptance("intro\n- [x] one\n- [ ] two\ntext"),
  {items:[{done:true,text:"one"},{done:false,text:"two"}],done:1,total:2});
 assert.equal(acceptance("no boxes here")!.total,0);});
test("blocked info: reason from body, owner, since UNKNOWN",()=>{
 const b=blockedInfo(iss(2,["task","blocked","agent: opera"],{body:"Blocked: waiting on #9",updatedAt:"2026-12-20T00:00:00Z"}),Date.parse("2026-12-23T00:00:00Z"));
 assert.equal(b.reason,"waiting on #9");assert.equal(b.owner,"opera");
 assert.equal(b.since,"UNKNOWN");assert.equal(b.updatedAgeDays,3);
 assert.match(blockedInfo(iss(3,["task","blocked"])).reason,/^UNKNOWN/);});
test("WIP breaches unfiltered; drift merged-closes-open",()=>{
 const stories=buildStories([iss(1,["story"]),iss(2,["story"]),iss(3,["story"]),iss(4,["story"]),iss(5,["story"]),
  iss(11,["task","doing"],{parent:1}),iss(12,["task","doing"],{parent:2}),iss(13,["task","doing"],{parent:3}),
  iss(14,["task","doing"],{parent:4}),iss(15,["task","doing"],{parent:5})]);
 assert.deepEqual(wipBreaches(stories),[{state:"Active",count:5,limit:4,over:1}]);
 const drift=driftCheck([iss(1,["story"]),iss(2,["story"],{state:"closed"})],
  [pull(20,{state:"closed",merged:true,mergedAt:"2026-12-22T00:00:00Z",closingRefs:[1]}),
   pull(21,{closingRefs:[2]}),pull(22,{refs:[1]})]);
 assert.deepEqual(drift.map(d=>[d.pull,d.issue]),[[20,1],[21,2]]);});
test("age label and merged trace with UNKNOWN deploy/live",()=>{
 const now=Date.parse("2026-12-23T12:00:00Z");
 assert.equal(ageLabel("2026-12-23T11:30:00Z",now),"30m");
 assert.equal(ageLabel("2026-12-22T08:00:00Z",now),"28h 0m");
 assert.equal(ageLabel("2026-12-20T00:00:00Z",now),"3d 12h");
 const t=traceFor([{pull:pull(20,{state:"closed",merged:true,mergedAt:"2026-12-22T00:00:00Z"}),closing:true,via:[1]}]);
 assert.deepEqual(t,{mergedCount:1,latestMergedAt:"2026-12-22T00:00:00Z",deployed:"UNKNOWN",liveVisible:"UNKNOWN"});});
test("snapshot pull mergedAt/blackbox defaults and drift",()=>{
 const base={fetchedAt:"2026-12-20T00:00:00Z",issues:[iss(1,["story"])]};
 const old=parseSnapshot({...base,pulls:[{number:1,title:"t",draft:true,htmlUrl:"u",head:"h",labels:[]}]});
 assert.equal(old.pulls[0].mergedAt,null);assert.equal(old.pulls[0].blackbox,"UNKNOWN");
 const good=pull(2,{merged:true,mergedAt:"2026-12-22T00:00:00Z",blackbox:"PASS @ abc12345"});
 assert.equal(parseSnapshot({...base,pulls:[good]}).pulls[0].blackbox,"PASS @ abc12345");
 for(const bad of[{...good,mergedAt:7},{...good,blackbox:3}])
  assert.throws(()=>parseSnapshot({...base,pulls:[bad]}),ContractError);});
test("dashboard flow baseline: byState, throughput, blocked",()=>{
 const now=new Date().toISOString();
 const d=dashboard(buildStories([
  iss(1,["story"],{state:"closed",closedAt:now}),iss(2,["task"],{parent:1,state:"closed",closedAt:now}),
  iss(3,["story"]),iss(4,["task","doing","blocked"],{parent:3})]));
 assert.equal(d.byState.Active,1);assert.equal(d.byState.Closed,1);
 assert.equal(d.throughput.stories,1);assert.equal(d.throughput.tasks,1);
 assert.equal(d.blockedOpen,1);});
test("fetchBoard enriches referenced merged PRs, bounded",async()=>{
 const rawPull=(n:number,state:string,mergedAt:string|null)=>({number:n,title:"t",draft:false,html_url:"u",state,merged_at:mergedAt,updated_at:"2026-12-21T00:00:00Z",body:"Closes #1",head:{sha:"1234567890",ref:"feat/x"},labels:[]});
 const fake=async(url:string)=>{
  if(url.includes("/issues?"))return url.includes("page=1")?[{number:1,title:"s",state:"open",labels:[{name:"story"}],assignees:[],html_url:"u",created_at:"c",updated_at:"u",closed_at:null,parent_issue_url:null,milestone:null,body:""}]:[];
  if(url.includes("/pulls?"))return url.includes("page=1")?[rawPull(30,"closed","2026-12-22T00:00:00Z")]:[];
  if(url.includes("/pulls/30/reviews"))return[];
  if(url.includes("/issues/30/comments"))return[{body:"[opera] review: APPROVE head 12345678\nblackbox PASS @ 12345678"}];
  if(url.includes("/check-runs"))return{check_runs:[{status:"completed",conclusion:"success"},{status:"completed",conclusion:"skipped"}]};
  throw new Error(`unexpected ${url}`)};
 const d=await fetchBoard(fake as never);
 assert.equal(d.pulls[0].review,"APPROVE @ 12345678");
 assert.equal(d.pulls[0].blackbox,"PASS @ 12345678");
 assert.equal(d.pulls[0].ci,"passing 1/1 · skipped 1");
 assert.equal(d.pulls[0].mergedAt,"2026-12-22T00:00:00Z");
 assert.equal(d.enriched,1);});

test("QA column: Resolved awaits pickup, QA needs verification signal",()=>{
 const story=iss(1,["story"]),done=iss(2,["task"],{parent:1,state:"closed"});
 assert.deepEqual([...STATES],["New","Active","Resolved","QA","Closed"]);
 assert.equal(WIP.QA,3);
 // Dev done, test not run: Resolved, not QA.
 assert.equal(deriveState(story,[done,iss(3,["test"],{parent:1})]),"Resolved");
 // Test doing: QA. All tests passed, story open: QA awaiting acceptance.
 assert.equal(deriveState(story,[done,iss(3,["test","doing"],{parent:1})]),"QA");
 assert.equal(deriveState(story,[done,iss(3,["test"],{parent:1,state:"closed"})]),"QA");
 // Failed test is not QA-passed; qa label alone before dev done is not QA.
 assert.equal(deriveState(story,[done,iss(3,["test","test: failed"],{parent:1,state:"closed"})]),"Resolved");
 assert.equal(deriveState(iss(1,["story","qa"]),[iss(2,["task","doing"],{parent:1})]),"Active");
 assert.equal(deriveState(iss(1,["story","qa"]),[done]),"QA");
 // Swimlane is service class only.
 assert.equal(swimlaneOf({expedite:true}),"expedite");
 assert.equal(swimlaneOf({expedite:false}),"standard");});

// --- One-board delivery counting (amendment tests 1-6) ---
import{delivery,overlayOrphans,plainTitleFor,sanitisePlainTitle}from"../one-board/delivery.ts";
import{resolveBoardMode}from"../one-board/board-mode.ts";
import{readFileSync}from"node:fs";
const story=(n:number,o:Partial<Issue>={},kids:Issue[]=[])=>[iss(n,["story","lane: Game"],o),...kids];
const kid=(n:number,parent:number,o:Partial<Issue>={})=>iss(n,["task"],{parent,...o});
test("delivery 1: M/N/partition/percent from fixture, closed-early in M not N",()=>{
 const issues=[
  ...story(1,{state:"closed",closedAt:"2026-12-10T00:00:00Z"},[kid(101,1,{state:"closed"})]),
  ...story(2,{state:"closed"},[kid(102,2)]), // closed early
  ...story(3,{},[kid(103,3,{labels:["task","doing"]})]), // Active
  ...story(4,{},[kid(104,4,{state:"closed"})]), // Resolved
  ...story(5,{labels:["story","lane: Game","qa"]},[kid(105,5,{state:"closed"})]), // QA
  ...story(6,{},[kid(106,6)]), // New
 ];
 const d=delivery(buildStories(issues),[]);
 assert.equal(d.total,6);assert.equal(d.delivered,1);assert.equal(d.percent,17);
 assert.equal(d.remaining,5);
 assert.deepEqual(d.partition,{fresh:1,active:1,resolved:1,qa:1,closedEarly:1});
 assert.equal(d.delivered+d.partition.fresh+d.partition.active+d.partition.resolved+d.partition.qa+d.partition.closedEarly,d.total);
 assert.equal(d.worksToday.length,1);assert.equal(d.inProgress.length,1);
 assert.equal(d.tasksDone,3);assert.equal(d.tasksTotal,6);});
test("delivery 2: new story raises M, percent recomputes, no frozen denominator",()=>{
 const base=story(1,{state:"closed"},[kid(101,1,{state:"closed"})]);
 assert.equal(delivery(buildStories(base),[]).percent,100);
 const grown=delivery(buildStories([...base,...story(2,{},[kid(102,2)])]),[]);
 assert.equal(grown.total,2);assert.equal(grown.percent,50);
 assert.equal(delivery([],[]).percent,null);});
test("delivery 3: epic/children/PRs/duplicates do not change M; merged+open is subset not N",()=>{
 const issues=[iss(10,["epic"],{title:"E"}),...story(1,{parent:10},[kid(101,1)]),iss(1,["story","lane: Game"],{parent:10})];
 const stories=buildStories(issues);
 // buildStories sees the duplicate row; fetchBoard dedupes upstream.
 const deduped=stories.filter((s,i)=>stories.findIndex(x=>x.issue.number===s.issue.number)===i);
 const d=delivery(deduped,[pull(50,{state:"closed",merged:true,mergedAt:"2026-12-20T00:00:00Z",refs:[101]})]);
 assert.equal(d.total,1);assert.equal(d.delivered,0);assert.equal(d.builtNotLive,1);
 assert.equal(d.remaining,1);});
test("delivery 4: Product/Tech totals identical; Debt excluded from Product next only",()=>{
 const issues=[
  ...story(1,{state:"closed"},[kid(101,1,{state:"closed"})]),
  iss(2,["story","lane: Debt"]),kid(102,2),
  iss(3,["story","lane: Game","P0"]),kid(103,3),
  iss(4,["story","lane: Game"]),kid(104,4),
 ];
 const d=delivery(buildStories(issues),[]);
 assert.deepEqual(d.whatsNextTech.map(s=>s.issue.number),[3,2,4]); // P0 first
 assert.deepEqual(d.whatsNextProduct.map(s=>s.issue.number),[3,4]);
 assert.equal(d.total,4);assert.equal(d.delivered,1);});
test("delivery 5: snapshot counts identically, stale labelled, never summed",()=>{
 const issues=[...story(1,{state:"closed"},[kid(101,1,{state:"closed"})]),...story(2,{},[kid(102,2)])];
 const snap=parseSnapshot({fetchedAt:"2026-12-23T23:26:09Z",issues,pulls:[]});
 assert.equal(snap.fetchedAt,"2026-12-23T23:26:09Z");
 const fromSnap=delivery(buildStories(snap.issues),snap.pulls);
 const fromLive=delivery(buildStories(issues),[]);
 assert.deepEqual(
  {t:fromSnap.total,n:fromSnap.delivered,p:fromSnap.percent},
  {t:fromLive.total,n:fromLive.delivered,p:fromLive.percent});});
test("delivery 6: overlay orphan/missing cannot change counts; blocked is subset",()=>{
 const issues=[
  ...story(1,{labels:["story","lane: Game","blocked"]},[kid(101,1)]),
  ...story(2,{},[kid(102,2,{labels:["task","blocked"]})]),
  ...story(3,{},[kid(103,3,{labels:["task","doing"]})]),
 ];
 const stories=buildStories(issues);
 const overlay={"1":{plainTitle:"First thing"},"999":{plainTitle:"Ghost"}};
 assert.deepEqual(overlayOrphans(overlay,stories),["999"]);
 const d=delivery(stories,[]);
 assert.equal(d.total,3);assert.equal(d.blocked,2);
 assert.deepEqual(d.whatsNextTech.map(s=>s.issue.number),[]); // blocked excluded, Active not next
 assert.equal(plainTitleFor(stories[0],overlay),"First thing");});
test("plain titles: raw fallback leaks no jargon, ids or seat names",()=>{
 const nasty=buildStories([iss(7,["story"],{title:"[opera] TD-99 refactor board-github.ts PR #981 head abc12345 middleware hydration"})])[0];
 const t=plainTitleFor(nasty,{});
 assert.ok(!/opera|TD-99|refactor|board-github|981|abc12345|middleware|hydration/i.test(t),t);
 assert.equal(sanitisePlainTitle("FW-11.3 Forest station"),"Forest station");
 const overlay=JSON.parse(readFileSync(new URL("../one-board/plain-overlay.json",import.meta.url),"utf8"));
 const titles=Object.values(overlay).map((e:any)=>sanitisePlainTitle(e.plainTitle));
 assert.equal(new Set(titles).size,titles.length); // no duplicate plain titles
 for(const title of titles)assert.ok(!/\b(TD|FW)-\d|#\d|\b(chrome|firefox|edge|opera|duckduck)\b/i.test(title),title);});

test("board mode: remembered Tech then explicit Product wins",()=>{
 assert.equal(resolveBoardMode(undefined,"tech",true),"tech");
 assert.equal(resolveBoardMode("product","tech",true),"product");
 assert.equal(resolveBoardMode("tech","product",true),"tech");
 assert.equal(resolveBoardMode(undefined,"product",true),"product");
 assert.equal(resolveBoardMode("tech","tech",false),"product");});

test("Product shows finished work once: one Milestones reached, no Works today duplicate",()=>{
 const view=readFileSync(new URL("../one-board/one-board-view.tsx",import.meta.url),"utf8");
 assert.equal(view.split("Milestones reached").length-1,1);
 assert.ok(!view.includes("Works today"),"finished items must not render twice");});
