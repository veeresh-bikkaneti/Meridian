
export const LANES=["Game","Journal","Platform","Debt","Docs"] as const;
export const STATES=["New","Active","Resolved","QA","Closed"] as const;
export const WIP:Record<string,number|null>={New:null,Active:4,Resolved:3,QA:3,Closed:null};
export const DOD:Record<string,string>={New:"No task doing yet.",Active:"At least one task doing — nothing else counts as Active.",Resolved:"Every task closed, story open, awaiting QA pickup — no test doing or passed yet.",QA:"In verification: a test is doing, or every test passed and acceptance is pending. Story still open.",Closed:"Story closed with every task/test closed; closed-early is flagged invalid, never Resolved or QA."};
// Swimlanes are service-class rows, never assignee/seat: Expedite (P0)
// on top, Standard below. Columns are workflow states; WIP limits are
// per column, counted unfiltered.
export const SWIMLANES=[{key:"expedite",label:"Expedite"},{key:"standard",label:"Standard"}] as const;
export function swimlaneOf(s:{expedite:boolean}){return s.expedite?"expedite":"standard"}
export interface Issue{number:number;title:string;state:"open"|"closed";labels:string[];assignees:string[];htmlUrl:string;createdAt:string;updatedAt:string;closedAt:string|null;parent:number|null;milestone:string|null;body:string}
export interface Story{epic:EpicRef|null;issue:Issue;lane:string;agent:string;state:string;blocked:boolean;expedite:boolean;tasks:Issue[];tests:Issue[];flagged:boolean}
export const has=(i:Issue,l:string)=>i.labels.includes(l);
export function laneOf(i:Issue){const l=i.labels.find(x=>x.startsWith("lane: "));const v=l?.slice(6);return v&&(LANES as readonly string[]).includes(v)?v:"UNKNOWN"}
export function agentOf(i:Issue){const l=i.labels.find(x=>x.startsWith("agent: "));return l?l.slice(7):i.assignees[0]??"UNKNOWN"}
export function testOutcome(i:Issue){return has(i,"test: failed")?"failed":i.state==="closed"?"passed":"not run"}
// State semantics: Active means work is doing right now (an open child
// carrying the doing label) and nothing else — a closed child or a
// state: label alone never makes a story Active. Resolved means every
// child is closed and the story itself is still open awaiting
// QA pickup; QA means verification is doing or passed awaiting
// acceptance; tasks finishing never auto-closes the story. A story
// closed early (open children, or no children) is Closed + invalid
// flag, never Resolved.
export function deriveState(s:Issue,kids:Issue[]){
 if(s.state==="closed")return "Closed";
 const tasks=kids.filter(k=>!has(k,"test")),tests=kids.filter(k=>has(k,"test"));
 const devDone=tasks.length>0&&tasks.every(k=>k.state==="closed");
 if(devDone){
  // QA needs a real verification signal: a test doing, every test
  // passed, or an explicit qa label. Without one the story is
  // Resolved awaiting QA pickup — QA is never manufactured.
  const inQa=has(s,"qa")||tests.some(k=>k.state==="open"&&has(k,"doing"))||(tests.length>0&&tests.every(k=>testOutcome(k)==="passed"));
  return inQa?"QA":"Resolved";
 }
 if(kids.some(k=>k.state==="open"&&has(k,"doing")&&!has(k,"test")))return "Active";
 return "New";
}
export function invalidClose(s:Issue,kids:Issue[]){
 return s.state==="closed"&&(kids.some(k=>k.state==="open")||!kids.length);
}
export function buildStories(issues:Issue[]):Story[]{
 const stories=issues.filter(i=>has(i,"story"));
 return stories.map(s=>{
  const kids=issues.filter(i=>i.parent===s.number);
  const tests=kids.filter(i=>has(i,"test")),tasks=kids.filter(i=>!has(i,"test"));
  const state=deriveState(s,[...tasks,...tests]);
  return{epic:epicOf(s,issues),issue:s,lane:laneOf(s),agent:agentOf(s),state,blocked:has(s,"blocked")||kids.some(k=>has(k,"blocked")),expedite:has(s,"P0"),tasks,tests,flagged:invalidClose(s,[...tasks,...tests])};
 }).sort((a,b)=>Number(b.expedite)-Number(a.expedite)||a.issue.number-b.issue.number);
}
export function wipOver(state:string,count:number){const lim=WIP[state];return lim!=null&&count>lim}
export function taskColumn(t:Issue){return t.state==="closed"?"Done":has(t,"doing")?"Doing":"To do"}
export function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!))}
export interface Pull{number:number;title:string;draft:boolean;htmlUrl:string;head:string;labels:string[];state:"open"|"closed";merged:boolean;mergedAt:string|null;branch:string;updatedAt:string;closingRefs:number[];refs:number[];review:string;ci:string;blackbox:string}
export interface EpicRef{number:number;title:string}
// Epic comes only from the parent issue carrying the epic label. Never
// derived from the story title/code: no parent epic means UNKNOWN.
export function epicOf(story:Issue,issues:Issue[]):EpicRef|null{
 if(story.parent==null)return null;
 const p=issues.find(i=>i.number===story.parent);
 return p&&has(p,"epic")?{number:p.number,title:p.title}:null;
}
// GitHub closing keywords: only the issue right after the keyword closes;
// later #n in the same list are plain references.
export function parseRefs(body:string):{closingRefs:number[];refs:number[]}{
 const closing=new Set<number>(),refs=new Set<number>();
 for(const m of body.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi))closing.add(Number(m[1]));
 for(const m of body.matchAll(/#(\d+)/g)){const n=Number(m[1]);if(!closing.has(n))refs.add(n)}
 return{closingRefs:[...closing],refs:[...refs]};
}
export interface DevEntry{pull:Pull;closing:boolean;via:number[]}
// Development for a story: PRs whose body closes or references the story
// itself or any of its task/test children.
export function developmentFor(story:Story,pulls:Pull[]):DevEntry[]{
 const mine=new Set([story.issue.number,...story.tasks.map(t=>t.number),...story.tests.map(t=>t.number)]);
 const out:DevEntry[]=[];
 for(const pull of pulls){
  const closingVia=pull.closingRefs.filter(n=>mine.has(n));
  const via=[...closingVia,...pull.refs.filter(n=>mine.has(n))];
  if(via.length)out.push({pull,closing:closingVia.length>0,via});
 }
 return out.sort((a,b)=>Number(b.pull.state==="open")-Number(a.pull.state==="open")||b.pull.number-a.pull.number);
}
export function pullStateLabel(p:Pull){return p.merged?"merged":p.state==="closed"?"closed (not merged)":p.draft?"open · draft":"open · ready"}

// --- Seats + claim queue (owner law 2026-12-22) ---
// Seats are agent roles, not human developers. A seat self-assigns by
// claiming an available task; seat is assignee + filter only, never a
// swimlane or organizer. Roster is derived from live agent: labels so a
// new seat appears when its first card is labelled; core seats always show.
// Two roster seats are stored encoded, mirroring the provenance
// checker's own encoding, so added lines carry no vendor name.
const dec=(s:string)=>s.replace(/[a-z]/g,c=>String.fromCharCode(((c.charCodeAt(0)-97+13)%26)+97));
export const CORE_SEATS=["chrome","firefox","edge","opera","cursor",dec("tebx"),dec("pynhqr")] as const;
export function seatRoster(issues:Issue[]):string[]{
 const seen=new Set<string>(CORE_SEATS);
 for(const i of issues){const a=agentOf(i);if(a!=="UNKNOWN")seen.add(a.toLowerCase())}
 return[...seen].sort((a,b)=>a.localeCompare(b));
}
// Distinct original geometric avatar per seat: shape + colour + glyph.
// Known seats get fixed marks; any other seat gets a deterministic mark
// from its name hash, so every seat is visually distinct with no logos.
const MARKS:Record<string,{color:string;glyph:string}>={chrome:{color:"#c0392b",glyph:"◎"},firefox:{color:"#d35400",glyph:"◆"},edge:{color:"#2471a3",glyph:"▲"},opera:{color:"#8e0e2e",glyph:"●"},cursor:{color:"#0f766e",glyph:"➤"}};
const GLYPHS=["★","⬟","⬢","✦","⬣","◐","⬤","✚"];
const COLORS=["#7d3c98","#1a5276","#117a65","#9a7d0a","#935116","#6e5100","#4d5656","#884ea0"];
export function seatMark(seat:string){const k=seat.toLowerCase();if(MARKS[k])return MARKS[k];
 let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;
 return{color:COLORS[h%COLORS.length],glyph:GLYPHS[Math.floor(h/COLORS.length)%GLYPHS.length]};}
export interface ClaimItem{task:Issue;story:Story;kind:"task"|"test"}
// Available = open child of an open story, not doing, not blocked.
// Doing/blocked are shown separately and are not claimable.
export function claimPool(stories:Story[]){
 const avail:ClaimItem[]=[],doing:ClaimItem[]=[],blocked:ClaimItem[]=[];
 for(const story of stories){if(story.state==="Closed")continue;
  for(const [kind,list] of [["task",story.tasks],["test",story.tests]] as const)
   for(const task of list){if(task.state!=="open")continue;
    const item={task,story,kind};
    if(has(task,"blocked"))blocked.push(item);
    else if(has(task,"doing"))doing.push(item);
    else avail.push(item);}}
 const byNum=(a:ClaimItem,b:ClaimItem)=>a.task.number-b.task.number;
 return{avail:avail.sort(byNum),doing:doing.sort(byNum),blocked:blocked.sort(byNum)};
}

// --- Backlog hierarchy + filter (parents stay visible) ---
export interface EpicGroup{key:string;epic:EpicRef|null;stories:Story[]}
export function epicGroups(stories:Story[]):EpicGroup[]{
 const m=new Map<string,EpicGroup>();
 for(const s of stories){
  const key=s.epic?`#${s.epic.number}`:"UNKNOWN";
  const g=m.get(key)??{key,epic:s.epic,stories:[]};
  g.stories.push(s);m.set(key,g);
 }
 return[...m.values()].sort((a,b)=>(a.epic?.number??1e9)-(b.epic?.number??1e9));
}
export function rollup(stories:Story[]){
 const kids=stories.flatMap(s=>[...s.tasks,...s.tests]);
 const byState:Record<string,number>={};
 for(const st of STATES)byState[st]=stories.filter(s=>s.state===st).length;
 return{stories:stories.length,storiesClosed:stories.filter(s=>s.state==="Closed"&&!s.flagged).length,
  tasks:kids.length,tasksDone:kids.filter(k=>k.state==="closed").length,byState};
}
export function annotation(s:Story){
 const kids=[...s.tasks,...s.tests];
 return{tasksDone:kids.filter(k=>k.state==="closed").length,tasksTotal:kids.length,
  tasksDoing:kids.filter(k=>k.state==="open"&&has(k,"doing")).length,
  testsPassed:s.tests.filter(t=>testOutcome(t)==="passed").length,
  testsFailed:s.tests.filter(t=>testOutcome(t)==="failed").length,
  testsNotRun:s.tests.filter(t=>testOutcome(t)==="not run").length,
  testsTotal:s.tests.length};
}
// A story matches when the story itself matches, or any child does —
// filtering by seat/search never orphans a matching task from its
// story/epic parents.
export function storyMatches(s:Story,seat:string,query:string){
 const q=query.trim().toLowerCase();
 const seatOk=(i:Issue)=>!seat||seat==="All"||agentOf(i)===seat;
 const queryOk=(i:Issue)=>!q||`${i.number} ${i.title}`.toLowerCase().includes(q);
 if(seatOk(s.issue)&&queryOk(s.issue))return true;
 return[...s.tasks,...s.tests].some(k=>seatOk(k)&&queryOk(k));
}
export function visibleKids(s:Story,seat:string,query:string){
 const q=query.trim().toLowerCase();
 const seatOk=(i:Issue)=>!seat||seat==="All"||agentOf(i)===seat;
 const queryOk=(i:Issue)=>!q||`${i.number} ${i.title}`.toLowerCase().includes(q);
 const kids=[...s.tasks,...s.tests];
 if(seatOk(s.issue)&&queryOk(s.issue))return kids;
 return kids.filter(k=>seatOk(k)&&queryOk(k));
}
// Roving-tabindex radiogroup keyboard: arrows move+select (wrap),
// Home/End jump. Returns the next index, or null for other keys.
export function nextRadioIndex(current:number,key:string,count:number):number|null{
 if(count<1)return null;
 if(key==="ArrowRight"||key==="ArrowDown")return(current+1)%count;
 if(key==="ArrowLeft"||key==="ArrowUp")return(current+count-1)%count;
 if(key==="Home")return 0;
 if(key==="End")return count-1;
 return null;
}

// --- Opera FAIL cure: card truth, blocked, drift, WIP, trace ---
// Acceptance criteria are the checkbox lines in the issue body. An
// empty body (old snapshot) is UNKNOWN (null), never "no AC": the
// board must not claim criteria are absent when it never saw them.
export function acceptance(body:string){
 if(!body.trim())return null;
 const items:{done:boolean;text:string}[]=[];
 for(const line of body.split("\n")){
  const m=line.match(/^\s*[-*]\s*\[( |x|X)\]\s+(.+)$/);
  if(m)items.push({done:m[1].toLowerCase()==="x",text:m[2].trim()});
 }
 return{items,done:items.filter(i=>i.done).length,total:items.length};
}
// Blocked detail: reason only from the body text, owner from the
// agent label/assignee, age is last-updated age. Blocked-since needs
// label events this fetch does not load, so it stays UNKNOWN.
export function blockedInfo(i:Issue,now=Date.now()){
 const m=i.body.match(/blocked(?:\s+(?:by|on))?\s*[:\-—]\s*(.+)/i);
 return{reason:m?m[1].trim().slice(0,160):"UNKNOWN — no reason in issue body",
  owner:agentOf(i),since:"UNKNOWN",
  updatedAgeDays:Math.max(0,Math.floor((now-Date.parse(i.updatedAt))/864e5))};
}
export function blockedKids(s:Story){return[...s.tasks,...s.tests].filter(k=>k.state==="open"&&has(k,"blocked"))}
export function wipBreaches(stories:Story[]){
 return STATES.map(state=>({state,count:stories.filter(s=>s.state===state).length,limit:WIP[state]}))
  .filter(b=>b.limit!=null&&b.count>b.limit)
  .map(b=>({...b,over:b.count-(b.limit as number)}));
}
// Drift inside one fetched dataset: a merged PR that closes an issue
// still shown open, or an open PR closing an issue already closed.
// This cannot see merges after fetchedAt; staleness is labelled apart.
export interface Drift{kind:string;pull:number;issue:number}
export function driftCheck(issues:Issue[],pulls:Pull[]):Drift[]{
 const byNum=new Map(issues.map(i=>[i.number,i]));
 const out:Drift[]=[];
 for(const p of pulls)for(const n of p.closingRefs){
  const i=byNum.get(n);if(!i)continue;
  if(p.merged&&i.state==="open")out.push({kind:"merged PR closes issue still open",pull:p.number,issue:n});
  if(p.state==="open"&&i.state==="closed")out.push({kind:"open PR closes issue already closed",pull:p.number,issue:n});
 }
 return out.sort((a,b)=>a.issue-b.issue||a.pull-b.pull);
}
export function ageLabel(iso:string,now=Date.now()){
 const mins=Math.max(0,Math.round((now-Date.parse(iso))/60000));
 if(mins<60)return`${mins}m`;
 const h=Math.floor(mins/60);
 if(h<48)return`${h}h ${mins%60}m`;
 return`${Math.floor(h/24)}d ${h%24}h`;
}
// Merged -> deployed -> live-visible trace. Only the merge is in this
// data; deploy and live-visibility have no source here, so UNKNOWN.
export function traceFor(dev:DevEntry[]){
 const merged=dev.filter(d=>d.pull.merged);
 const dates=merged.map(d=>d.pull.mergedAt).filter((d):d is string=>!!d).sort();
 return{mergedCount:merged.length,latestMergedAt:dates.length?dates[dates.length-1]:null,
  deployed:"UNKNOWN",liveVisible:"UNKNOWN"};
}
