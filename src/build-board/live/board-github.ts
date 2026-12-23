
import{parseRefs,type Issue,type Pull}from"./board-rules.ts";
export type{Pull}from"./board-rules.ts";
export const REPO="veeresh-bikkaneti/Meridian";
export class RateLimitError extends Error{}
export class ContractError extends Error{}
type Raw=Record<string,unknown>;
function str(r:Raw,k:string){const v=r[k];if(typeof v!=="string")throw new ContractError(`GitHub contract: ${k} not string`);return v}
export function parseIssue(r:Raw):Issue{
 if(typeof r.number!=="number"||!Array.isArray(r.labels)||!Array.isArray(r.assignees))throw new ContractError("GitHub contract: issue shape drift");
 const parentUrl=typeof r.parent_issue_url==="string"?r.parent_issue_url:null;
 const m=parentUrl?.match(/\/issues\/(\d+)$/);
 const ms=r.milestone as Raw|null;
 return{number:r.number,title:str(r,"title"),state:r.state==="closed"?"closed":"open",
 labels:(r.labels as Raw[]).map(l=>str(l,"name")),assignees:(r.assignees as Raw[]).map(a=>str(a,"login")),
 htmlUrl:str(r,"html_url"),createdAt:str(r,"created_at"),updatedAt:str(r,"updated_at"),
 closedAt:typeof r.closed_at==="string"?r.closed_at:null,parent:m?Number(m[1]):null,
 milestone:ms?str(ms,"title"):null,body:typeof r.body==="string"?r.body:""};
}
export function parsePull(r:Raw):Pull{
 if(typeof r.number!=="number"||!r.head||typeof r.head!=="object")throw new ContractError("GitHub contract: pull shape drift");
 const h=r.head as Raw;const{closingRefs,refs}=parseRefs(typeof r.body==="string"?r.body:"");
 return{number:r.number,title:str(r,"title"),draft:r.draft===true,htmlUrl:str(r,"html_url"),
 head:str(h,"sha").slice(0,8),branch:typeof h.ref==="string"?h.ref:"UNKNOWN",
 labels:Array.isArray(r.labels)?(r.labels as Raw[]).map(l=>str(l,"name")):[],
 state:r.state==="closed"?"closed":"open",merged:typeof r.merged_at==="string",
 updatedAt:typeof r.updated_at==="string"?r.updated_at:"",closingRefs,refs,review:"UNKNOWN",ci:"UNKNOWN"};
}
// Review/CI enrichment is bounded: only open PRs referenced by a story or
// its children, capped, because each PR costs three unauthenticated calls.
// Anything not enriched stays UNKNOWN, never guessed. Meridian verdicts
// are [review] posts — either PR issue comments or PR review bodies
// (state COMMENTED) — so the newest [review] verdict across both wins;
// formal review states are the fallback, and "none yet" is only claimed
// once both sources actually loaded.
export const MAX_PULL_PAGES=3,MAX_ENRICH=6;
// A verdict only counts for the exact head it names. A [review] post
// that names a different head is stale; one that names no head cannot
// be bound, so it reads UNKNOWN for the current head rather than
// current. Formal reviews bind through their commit_id the same way.
export function reviewStatus(reviews:unknown,comments:unknown,head=""):string{
 const verdicts:{body:string,at:string}[]=[];
 if(Array.isArray(comments))for(const c of comments as Raw[])
  if(typeof c.body==="string"&&c.body.startsWith("[review]"))
   verdicts.push({body:c.body,at:typeof c.created_at==="string"?c.created_at:""});
 if(Array.isArray(reviews))for(const r of reviews as Raw[])
  if(typeof r.body==="string"&&r.body.startsWith("[review]"))
   verdicts.push({body:r.body,at:typeof r.submitted_at==="string"?r.submitted_at:""});
 verdicts.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0);
 const newest=verdicts[verdicts.length-1];
 if(newest){
  const m=newest.body.split("\n")[0].match(/REQUIRED FIXES|REQUEST CHANGES|APPROVE|FAIL|PASS/);
  const verdict=m?m[0]:"[review] posted";
  if(!head)return verdict;
  const named=[...newest.body.matchAll(/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/gi)].map(x=>x[0].toLowerCase());
  if(named.some(n=>n.startsWith(head.toLowerCase())||head.toLowerCase().startsWith(n)))
   return `${verdict} @ ${head}`;
  if(named.length)return `UNKNOWN — verdict bound to ${named[0].slice(0,8)}, head moved to ${head}`;
  return `UNKNOWN — verdict names no head, current head ${head}`;
 }
 if(Array.isArray(reviews)){
  const latest=new Map<string,string>();
  for(const r of reviews as Raw[]){const u=(r.user as Raw|null)?.login;
   if(typeof u!=="string"||typeof r.state!=="string"||r.state==="COMMENTED")continue;
   const cid=typeof r.commit_id==="string"?r.commit_id:"";
   if(head&&cid&&!cid.toLowerCase().startsWith(head.toLowerCase()))continue;
   if(head&&!cid)continue;
   latest.set(u,r.state)}
  const counts=new Map<string,number>();for(const v of latest.values())counts.set(v,(counts.get(v)??0)+1);
  if(counts.size)return[...counts].map(([k,v])=>`${k} ×${v}`).join(" · ")+(head?` @ ${head}`:"");
  if(head&&reviews.some(r=>typeof (r as Raw).state==="string"&&(r as Raw).state!=="COMMENTED"))
   return `UNKNOWN — no formal review bound to head ${head}`;
 }
 return Array.isArray(comments)&&Array.isArray(reviews)?"none yet":"UNKNOWN";
}
async function enrich(get:GetJson,pulls:Pull[],issues:Issue[]){
 const mine=new Set(issues.filter(i=>i.labels.includes("story")||i.parent!=null).map(i=>i.number));
 const targets=pulls.filter(p=>p.state==="open"&&[...p.closingRefs,...p.refs].some(n=>mine.has(n))).slice(0,MAX_ENRICH);
 await Promise.all(targets.map(async p=>{
  const load=async(url:string)=>{try{return await get(url)}catch{return null}};
  const reviews=await load(`https://api.github.com/repos/${REPO}/pulls/${p.number}/reviews?per_page=100`);
  const comments=await load(`https://api.github.com/repos/${REPO}/issues/${p.number}/comments?per_page=100`);
  p.review=reviewStatus(reviews,comments,p.head);
  try{
   const d=await get(`https://api.github.com/repos/${REPO}/commits/${p.head}/check-runs?per_page=100`) as Raw;
   const runs=Array.isArray(d?.check_runs)?d.check_runs as Raw[]:null;
   if(runs){
    if(!runs.length)p.ci="none reported";
    else{const bad=runs.filter(r=>["failure","timed_out","cancelled","action_required"].includes(String(r.conclusion))).length;
     const running=runs.filter(r=>r.status!=="completed").length;
     p.ci=bad?`failing ${bad}/${runs.length}`:running?`running ${running}/${runs.length}`:`passing ${runs.length}/${runs.length}`;}
   }
  }catch{/* stays UNKNOWN */}
 }));
}

export type GetJson=(url:string)=>Promise<unknown>;
export async function fetchBoard(get:GetJson){
 const issues:Issue[]=[];const seen=new Set<number>();
 // All issues, not label-filtered: an unlabelled sub-issue still counts
 // toward the Done rule, matching the Done-rule Action contract.
 for(let page=1;;page++){
   const data=await get(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100&page=${page}`);
   if(!Array.isArray(data))throw new ContractError("GitHub contract: issues not array");
   for(const r of data as Raw[]){if(r.pull_request)continue;const i=parseIssue(r);if(!seen.has(i.number)){seen.add(i.number);issues.push(i)}}
   if(data.length<100)break;
 }
 // Pulls: all states, most recently updated first, bounded pages so the
 // unauthenticated rate budget survives the 10-minute poll.
 const pulls:Pull[]=[];const seenPulls=new Set<number>();
 for(let page=1;page<=MAX_PULL_PAGES;page++){
  const pullsRaw=await get(`https://api.github.com/repos/${REPO}/pulls?state=all&sort=updated&direction=desc&per_page=100&page=${page}`);
  if(!Array.isArray(pullsRaw))throw new ContractError("GitHub contract: pulls not array");
  for(const r of pullsRaw as Raw[]){const p=parsePull(r);if(!seenPulls.has(p.number)){seenPulls.add(p.number);pulls.push(p)}}
  if(pullsRaw.length<100)break;
 }
 await enrich(get,pulls,issues);
 return{issues,pulls,fetchedAt:new Date().toISOString()};
}
export interface Snapshot{issues:Issue[];pulls:Pull[];fetchedAt:string}
function validIssue(v:unknown):Issue{
 const i=v as Issue;
 if(!i||typeof i.number!=="number"||typeof i.title!=="string"||(i.state!=="open"&&i.state!=="closed")||!Array.isArray(i.labels)||!i.labels.every(x=>typeof x==="string")||!Array.isArray(i.assignees)||!i.assignees.every(x=>typeof x==="string")||(i.parent!=null&&typeof i.parent!=="number")||typeof i.htmlUrl!=="string"||typeof i.createdAt!=="string")throw new ContractError("snapshot issue shape drift");
 return{...i,body:"",parent:typeof i.parent==="number"?i.parent:null,milestone:typeof i.milestone==="string"?i.milestone:null,closedAt:typeof i.closedAt==="string"?i.closedAt:null,updatedAt:typeof i.updatedAt==="string"?i.updatedAt:i.createdAt};
}
function validPull(v:unknown):Pull{
 const p=v as Pull;
 if(!p||typeof p.draft!=="boolean"||typeof p.number!=="number"||typeof p.title!=="string"||typeof p.htmlUrl!=="string"||typeof p.head!=="string"||!Array.isArray(p.labels)||!p.labels.every(x=>typeof x==="string"))throw new ContractError("snapshot pull shape drift");
 // New Development fields: absent in old snapshots (defaults below, the old
 // snapshot only ever held open PRs); present-but-wrong-type is drift.
 const numArr=(x:unknown)=>x===undefined?[]:Array.isArray(x)&&x.every(n=>typeof n==="number")?x:null;
 const closingRefs=numArr(p.closingRefs),refs=numArr(p.refs);
 if(closingRefs===null||refs===null
  ||(p.state!==undefined&&p.state!=="open"&&p.state!=="closed")
  ||(p.merged!==undefined&&typeof p.merged!=="boolean")
  ||(p.branch!==undefined&&typeof p.branch!=="string")
  ||(p.updatedAt!==undefined&&typeof p.updatedAt!=="string")
  ||(p.review!==undefined&&typeof p.review!=="string")
  ||(p.ci!==undefined&&typeof p.ci!=="string"))throw new ContractError("snapshot pull shape drift");
 return{...p,state:p.state??"open",merged:p.merged??false,branch:p.branch??"UNKNOWN",updatedAt:p.updatedAt??"",closingRefs,refs,review:p.review??"UNKNOWN",ci:p.ci??"UNKNOWN"};
}
export function parseSnapshot(data:unknown):Snapshot{
 const d=data as Raw;if(!d||!Array.isArray(d.issues)||!Array.isArray(d.pulls)||typeof d.fetchedAt!=="string"||Number.isNaN(Date.parse(d.fetchedAt))||Date.parse(d.fetchedAt)>Date.now()+300000)throw new ContractError("snapshot shape");
 return{issues:d.issues.map(validIssue),pulls:(d.pulls as unknown[]).map(validPull),fetchedAt:d.fetchedAt};
}
