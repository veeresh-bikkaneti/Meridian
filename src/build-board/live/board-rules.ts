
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
