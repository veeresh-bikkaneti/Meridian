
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
 for(const label of["story","task","test"]){
  for(let page=1;;page++){
   const data=await get(`https://api.github.com/repos/${REPO}/issues?labels=${encodeURIComponent(label)}&state=all&per_page=100&page=${page}`);
   if(!Array.isArray(data))throw new ContractError("GitHub contract: issues not array");
   for(const r of data as Raw[]){if(r.pull_request)continue;const i=parseIssue(r);if(!seen.has(i.number)){seen.add(i.number);issues.push(i)}}
   if(data.length<100)break;
  }
 }
 const pullsRaw=await get(`https://api.github.com/repos/${REPO}/pulls?state=open&per_page=100`);
 if(!Array.isArray(pullsRaw))throw new ContractError("GitHub contract: pulls not array");
 return{issues,pulls:(pullsRaw as Raw[]).map(parsePull),fetchedAt:new Date().toISOString()};
}
export interface Snapshot{issues:Issue[];pulls:Pull[];fetchedAt:string}
export function parseSnapshot(data:unknown):Snapshot{
 const d=data as Raw;if(!Array.isArray(d.issues)||typeof d.fetchedAt!=="string")throw new ContractError("snapshot shape");
 return{issues:d.issues as Issue[],pulls:Array.isArray(d.pulls)?d.pulls as Pull[]:[],fetchedAt:d.fetchedAt};
}
