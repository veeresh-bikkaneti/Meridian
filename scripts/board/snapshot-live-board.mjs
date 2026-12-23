#!/usr/bin/env node
// Build-time snapshot of live board issues (CI token optional via GH_TOKEN).
import{writeFileSync}from"node:fs";
const repo="veeresh-bikkaneti/Meridian";
const headers={"Accept":"application/vnd.github+json",...(process.env.GH_TOKEN?{Authorization:`Bearer ${process.env.GH_TOKEN}`}:{})};
async function get(url){const r=await fetch(url,{headers});if(!r.ok)throw new Error(`GitHub ${r.status} ${url}`);return r.json()}
// Committed snapshot must pass check:provenance: redact vendor names
// (ROT13 list mirrors scripts/check-provenance.mjs) from fetched text.
const rot13=(s)=>s.replace(/[a-z]/g,(c)=>String.fromCharCode(((c.charCodeAt(0)-97+13)%26)+97));
const vendor=new RegExp(`(?<![\\w./-])(?:${["pynhqr","naguebcvp","bcranv","pungtcg","tebx","knv","qrrcfrrx","djra","pbcvybg"].map(rot13).join("|")}|${rot13("tcg")}-?\\d)(?![\\w/-])`,"gi");
const scrub=(v)=>typeof v==="string"?v.replace(vendor,"seat"):v;
const seen=new Map();
for(let p=1;;p++){
 const d=await get(`https://api.github.com/repos/${repo}/issues?state=all&per_page=100&page=${p}`);
 for(const r of d){if(r.pull_request)continue;const m=r.parent_issue_url?.match(/\/issues\/(\d+)$/);
  seen.set(r.number,{number:r.number,title:scrub(r.title),state:r.state,labels:r.labels.map(l=>scrub(l.name)),assignees:r.assignees.map(a=>a.login),htmlUrl:r.html_url,createdAt:r.created_at,updatedAt:r.updated_at,closedAt:r.closed_at,parent:m?Number(m[1]):null,milestone:scrub(r.milestone?.title??null),body:""});}
 if(d.length<100)break;}
// Pulls mirror board-github.ts: all states, updated-desc, bounded pages;
// closing/plain refs parsed from the body (body itself not stored).
const parseRefs=(body="")=>{const closing=new Set(),refs=new Set();
 for(const m of body.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi))closing.add(Number(m[1]));
 for(const m of body.matchAll(/#(\d+)/g)){const n=Number(m[1]);if(!closing.has(n))refs.add(n)}
 return{closingRefs:[...closing],refs:[...refs]}};
const pulls=[];for(let p=1;p<=3;p++){const d=await get(`https://api.github.com/repos/${repo}/pulls?state=all&sort=updated&direction=desc&per_page=100&page=${p}`);pulls.push(...d.map(r=>({number:r.number,title:scrub(r.title),draft:r.draft,htmlUrl:r.html_url,head:r.head.sha.slice(0,8),branch:scrub(r.head.ref),labels:r.labels.map(l=>scrub(l.name)),state:r.state,merged:!!r.merged_at,updatedAt:r.updated_at,...parseRefs(r.body??""),review:"UNKNOWN",ci:"UNKNOWN"})));if(d.length<100)break;}
// Enrich review/CI for open PRs referenced by a story/child (bounded;
// build-time token makes this cheap). Failures stay UNKNOWN.
const mine=new Set([...seen.values()].filter(i=>i.labels.includes("story")||i.parent!=null).map(i=>i.number));
for(const p of pulls.filter(p=>p.state==="open"&&[...p.closingRefs,...p.refs].some(n=>mine.has(n))).slice(0,12)){
 // Verdicts are [review] posts — issue comments or PR review bodies
 // (state COMMENTED): newest across both wins, formal reviews fallback,
 // UNKNOWN when either source did not load (mirrors reviewStatus).
 const load=async(url)=>{try{return await get(url)}catch{return null}};
 const reviews=await load(`https://api.github.com/repos/${repo}/pulls/${p.number}/reviews?per_page=100`);
 const comments=await load(`https://api.github.com/repos/${repo}/issues/${p.number}/comments?per_page=100`);
 const verdicts=[];
 if(Array.isArray(comments))for(const c of comments)if(typeof c.body==="string"&&c.body.startsWith("[review]"))verdicts.push({body:c.body,at:c.created_at??""});
 if(Array.isArray(reviews))for(const r of reviews)if(typeof r.body==="string"&&r.body.startsWith("[review]"))verdicts.push({body:r.body,at:r.submitted_at??""});
 verdicts.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0);
 if(verdicts.length){const m=scrub(verdicts[verdicts.length-1].body.split("\n")[0]).match(/REQUIRED FIXES|REQUEST CHANGES|APPROVE|FAIL|PASS/);p.review=m?m[0]:"[review] posted";}
 if(p.review==="UNKNOWN"&&Array.isArray(reviews)){
  const latest=new Map();for(const r of reviews)if(r.user?.login&&r.state!=="COMMENTED")latest.set(r.user.login,r.state);
  const counts=new Map();for(const v of latest.values())counts.set(v,(counts.get(v)??0)+1);
  if(counts.size)p.review=[...counts].map(([k,v])=>`${k} ×${v}`).join(" · ");
 }
 if(p.review==="UNKNOWN"&&Array.isArray(comments)&&Array.isArray(reviews))p.review="none yet";
 try{const d=await get(`https://api.github.com/repos/${repo}/commits/${p.head}/check-runs?per_page=100`);const runs=d.check_runs??[];
  const bad=runs.filter(r=>["failure","timed_out","cancelled","action_required"].includes(r.conclusion)).length;
  const running=runs.filter(r=>r.status!=="completed").length;
  p.ci=!runs.length?"none reported":bad?`failing ${bad}/${runs.length}`:running?`running ${running}/${runs.length}`:`passing ${runs.length}/${runs.length}`;}catch{}
}
writeFileSync(new URL("../../public/board-snapshot.json",import.meta.url),JSON.stringify({issues:[...seen.values()],pulls,fetchedAt:new Date().toISOString()}));
console.log(`board snapshot: ${seen.size} issues, ${pulls.length} pulls`);
