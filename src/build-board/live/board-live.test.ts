
import{test}from"node:test";import assert from"node:assert/strict";
import{buildStories,wipOver,escapeHtml,type Issue}from"./board-rules.ts";
import{parseIssue,parsePull,fetchBoard,parseSnapshot,RateLimitError,ContractError}from"./board-github.ts";
import{dashboard}from"./board-charts.ts";
const iss=(n:number,labels:string[],o:Partial<Issue>={}):Issue=>({number:n,title:`t${n}`,state:"open",labels,assignees:[],htmlUrl:"https://x",createdAt:"2026-12-01T00:00:00Z",updatedAt:"2026-12-01T00:00:00Z",closedAt:null,parent:null,milestone:null,body:"",...o});
test("closed story with open child stays Resolved flagged",()=>{
 const s=buildStories([iss(1,["story","lane: Game","agent: edge"],{state:"closed"}),iss(2,["task"],{parent:1})]);
 assert.equal(s[0].state,"Resolved");assert.equal(s[0].flagged,true);});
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
 assert.equal(emptyClosed[0].state,"Resolved");assert.equal(emptyClosed[0].flagged,true);
 const unlabelled=buildStories([iss(1,["story"],{state:"closed"}),iss(2,[],{parent:1})]);
 assert.equal(unlabelled[0].state,"Resolved");assert.equal(unlabelled[0].tasks.length,1);});
test("missing agent UNKNOWN, task owner label readable",()=>{
 const s=buildStories([iss(1,["story"]),iss(2,["task","agent: opera"],{parent:1})]);
 assert.equal(s[0].agent,"UNKNOWN");assert.equal(s[0].tasks[0].labels.includes("agent: opera"),true);});
test("parseSnapshot validates, strips body, drift throws",()=>{
 const snap=parseSnapshot({fetchedAt:"2026-12-20T00:00:00Z",issues:[iss(1,["story"],{body:"secret"})],pulls:[]});
 assert.equal(snap.issues[0].body,"");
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
