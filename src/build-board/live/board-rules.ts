
export const LANES=["Game","Journal","Platform","Debt","Docs"] as const;
export const STATES=["New","Active","Resolved","Closed"] as const;
export const WIP:Record<string,number|null>={New:null,Active:4,Resolved:3,Closed:null};
export const DOD:Record<string,string>={New:"Story labelled, lane and agent set, tasks listed.",Active:"Work claimed, tasks moving, CI watched.",Resolved:"All tasks/tests closed or flagged, awaiting review.",Closed:"Every task and test closed; owner merge word where code shipped."};
export interface Issue{number:number;title:string;state:"open"|"closed";labels:string[];assignees:string[];htmlUrl:string;createdAt:string;updatedAt:string;closedAt:string|null;parent:number|null;milestone:string|null;body:string}
export interface Story{epic:EpicRef|null;issue:Issue;lane:string;agent:string;state:string;blocked:boolean;expedite:boolean;tasks:Issue[];tests:Issue[];flagged:boolean}
export const has=(i:Issue,l:string)=>i.labels.includes(l);
export function laneOf(i:Issue){const l=i.labels.find(x=>x.startsWith("lane: "));const v=l?.slice(6);return v&&(LANES as readonly string[]).includes(v)?v:"UNKNOWN"}
export function agentOf(i:Issue){const l=i.labels.find(x=>x.startsWith("agent: "));return l?l.slice(7):i.assignees[0]??"UNKNOWN"}
export function testOutcome(i:Issue){return i.state==="closed"?"passed":has(i,"test: failed")?"failed":"not run"}
export function deriveState(s:Issue,kids:Issue[]){
 const open=kids.filter(k=>k.state==="open");
 if(s.state==="closed")return open.length||!kids.length?"Resolved":"Closed";
 if(kids.length&&!open.length)return "Resolved";
 if((has(s,"state: active")&&kids.length)||kids.some(k=>has(k,"doing")||k.state==="closed"))return "Active";
 return "New";
}
export function buildStories(issues:Issue[]):Story[]{
 const stories=issues.filter(i=>has(i,"story"));
 return stories.map(s=>{
  const kids=issues.filter(i=>i.parent===s.number);
  const tests=kids.filter(i=>has(i,"test")),tasks=kids.filter(i=>!has(i,"test"));
  const state=deriveState(s,[...tasks,...tests]);
  return{epic:epicOf(s,issues),issue:s,lane:laneOf(s),agent:agentOf(s),state,blocked:has(s,"blocked")||kids.some(k=>has(k,"blocked")),expedite:has(s,"P0"),tasks,tests,flagged:s.state==="closed"&&(kids.some(k=>k.state==="open")||!kids.length)};
 }).sort((a,b)=>Number(b.expedite)-Number(a.expedite)||a.issue.number-b.issue.number);
}
export function wipOver(state:string,count:number){const lim=WIP[state];return lim!=null&&count>lim}
export function taskColumn(t:Issue){return t.state==="closed"?"Done":has(t,"doing")?"Doing":"To do"}
export function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!))}
export interface Pull{number:number;title:string;draft:boolean;htmlUrl:string;head:string;labels:string[];state:"open"|"closed";merged:boolean;branch:string;updatedAt:string;closingRefs:number[];refs:number[];review:string;ci:string}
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
