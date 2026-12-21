
import type{Issue}from"./board-rules";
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
export interface Pull{number:number;title:string;draft:boolean;htmlUrl:string;head:string;labels:string[]}
export function parsePull(r:Raw):Pull{const h=r.head as Raw;return{number:r.number as number,title:str(r,"title"),draft:r.draft===true,htmlUrl:str(r,"html_url"),head:str(h,"sha").slice(0,8),labels:Array.isArray(r.labels)?(r.labels as Raw[]).map(l=>str(l,"name")):[]}}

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
 const pulls:Pull[]=[];
 for(let page=1;;page++){
  const pullsRaw=await get(`https://api.github.com/repos/${REPO}/pulls?state=open&per_page=100&page=${page}`);
  if(!Array.isArray(pullsRaw))throw new ContractError("GitHub contract: pulls not array");
  pulls.push(...(pullsRaw as Raw[]).map(parsePull));
  if(pullsRaw.length<100)break;
 }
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
 return p;
}
export function parseSnapshot(data:unknown):Snapshot{
 const d=data as Raw;if(!d||!Array.isArray(d.issues)||!Array.isArray(d.pulls)||typeof d.fetchedAt!=="string"||Number.isNaN(Date.parse(d.fetchedAt))||Date.parse(d.fetchedAt)>Date.now()+300000)throw new ContractError("snapshot shape");
 return{issues:d.issues.map(validIssue),pulls:(d.pulls as unknown[]).map(validPull),fetchedAt:d.fetchedAt};
}
