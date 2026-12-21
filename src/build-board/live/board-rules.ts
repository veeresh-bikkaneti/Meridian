
export const LANES=["Game","Journal","Platform","Debt","Docs"] as const;
export const STATES=["New","Active","Resolved","Closed"] as const;
export const WIP:Record<string,number|null>={New:null,Active:4,Resolved:3,Closed:null};
export const DOD:Record<string,string>={New:"Story labelled, lane and agent set, tasks listed.",Active:"Work claimed, tasks moving, CI watched.",Resolved:"All tasks/tests closed or flagged, awaiting review.",Closed:"Every task and test closed; owner merge word where code shipped."};
export interface Issue{number:number;title:string;state:"open"|"closed";labels:string[];assignees:string[];htmlUrl:string;createdAt:string;updatedAt:string;closedAt:string|null;parent:number|null;milestone:string|null;body:string}
export interface Story{issue:Issue;lane:string;agent:string;state:string;blocked:boolean;expedite:boolean;tasks:Issue[];tests:Issue[];flagged:boolean}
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
  return{issue:s,lane:laneOf(s),agent:agentOf(s),state,blocked:has(s,"blocked")||kids.some(k=>has(k,"blocked")),expedite:has(s,"P0"),tasks,tests,flagged:s.state==="closed"&&(kids.some(k=>k.state==="open")||!kids.length)};
 }).sort((a,b)=>Number(b.expedite)-Number(a.expedite)||a.issue.number-b.issue.number);
}
export function wipOver(state:string,count:number){const lim=WIP[state];return lim!=null&&count>lim}
export function taskColumn(t:Issue){return t.state==="closed"?"Done":has(t,"doing")?"Doing":"To do"}
export function escapeHtml(s:string){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!))}
