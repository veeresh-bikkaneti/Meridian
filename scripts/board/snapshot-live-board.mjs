#!/usr/bin/env node
// Build-time snapshot of live board issues (CI token optional via GH_TOKEN).
import{writeFileSync}from"node:fs";
const repo="veeresh-bikkaneti/Meridian";
const headers={"Accept":"application/vnd.github+json",...(process.env.GH_TOKEN?{Authorization:`Bearer ${process.env.GH_TOKEN}`}:{})};
async function get(url){const r=await fetch(url,{headers});if(!r.ok)throw new Error(`GitHub ${r.status} ${url}`);return r.json()}
const seen=new Map();
for(const label of["story","task","test"])for(let p=1;;p++){
 const d=await get(`https://api.github.com/repos/${repo}/issues?labels=${encodeURIComponent(label)}&state=all&per_page=100&page=${p}`);
 for(const r of d){if(r.pull_request)continue;const m=r.parent_issue_url?.match(/\/issues\/(\d+)$/);
  seen.set(r.number,{number:r.number,title:r.title,state:r.state,labels:r.labels.map(l=>l.name),assignees:r.assignees.map(a=>a.login),htmlUrl:r.html_url,createdAt:r.created_at,updatedAt:r.updated_at,closedAt:r.closed_at,parent:m?Number(m[1]):null,milestone:r.milestone?.title??null,body:""});}
 if(d.length<100)break;}
const pulls=[];for(let p=1;;p++){const d=await get(`https://api.github.com/repos/${repo}/pulls?state=open&per_page=100&page=${p}`);pulls.push(...d.map(r=>({number:r.number,title:r.title,draft:r.draft,htmlUrl:r.html_url,head:r.head.sha.slice(0,8),labels:r.labels.map(l=>l.name)})));if(d.length<100)break;}
writeFileSync(new URL("../../public/board-snapshot.json",import.meta.url),JSON.stringify({issues:[...seen.values()],pulls,fetchedAt:new Date().toISOString()}));
console.log(`board snapshot: ${seen.size} issues, ${pulls.length} pulls`);
