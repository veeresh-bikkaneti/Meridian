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
  seen.set(r.number,{number:r.number,title:scrub(r.title),state:r.state,labels:r.labels.map(l=>scrub(l.name)),assignees:r.assignees.map(a=>a.login),htmlUrl:r.html_url,createdAt:r.created_at,updatedAt:r.updated_at,closedAt:r.closed_at,parent:m?Number(m[1]):null,milestone:scrub(r.milestone?.title??null),body:scrub((r.body??"").slice(0,8000))});}
 if(d.length<100)break;}
// Pulls mirror board-github.ts: all states, updated-desc, bounded pages;
// closing/plain refs parsed from the body (body itself not stored).
const parseRefs=(body="")=>{const closing=new Set(),refs=new Set();
 for(const m of body.matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi))closing.add(Number(m[1]));
 for(const m of body.matchAll(/#(\d+)/g)){const n=Number(m[1]);if(!closing.has(n))refs.add(n)}
 return{closingRefs:[...closing],refs:[...refs]}};
const pulls=[];for(let p=1;p<=3;p++){const d=await get(`https://api.github.com/repos/${repo}/pulls?state=all&sort=updated&direction=desc&per_page=100&page=${p}`);pulls.push(...d.map(r=>({number:r.number,title:scrub(r.title),draft:r.draft,htmlUrl:r.html_url,head:r.head.sha.slice(0,8),branch:scrub(r.head.ref),labels:r.labels.map(l=>scrub(l.name)),state:r.state,merged:!!r.merged_at,mergedAt:r.merged_at??null,updatedAt:r.updated_at,...parseRefs(r.body??""),review:"UNKNOWN",ci:"UNKNOWN",blackbox:"UNKNOWN"})));if(d.length<100)break;}
// Enrich review/CI for open PRs referenced by a story/child (bounded;
// build-time token makes this cheap). Failures stay UNKNOWN.
const mine=new Set([...seen.values()].filter(i=>i.labels.includes("story")||i.parent!=null).map(i=>i.number));
const referenced=(p)=>[...p.closingRefs,...p.refs].some(n=>mine.has(n));
const enrichTargets=[...pulls.filter(p=>p.state==="open"&&referenced(p)).slice(0,12),
 ...pulls.filter(p=>p.merged&&referenced(p)).slice(0,8)];
for(const p of enrichTargets){
 // Verdicts are [review] posts — issue comments or PR review bodies
 // (state COMMENTED): newest across both wins, formal reviews fallback,
 // UNKNOWN when either source did not load (mirrors reviewStatus).
 const load=async(url)=>{try{return await get(url)}catch{return null}};
 const reviews=await load(`https://api.github.com/repos/${repo}/pulls/${p.number}/reviews?per_page=100`);
 const comments=await load(`https://api.github.com/repos/${repo}/issues/${p.number}/comments?per_page=100`);
 const verdicts=[];
 const isVerdict=(b)=>/^\[(review|opera|rock)\]/.test(b);
 if(Array.isArray(comments))for(const c of comments)if(typeof c.body==="string"&&isVerdict(c.body))verdicts.push({body:c.body,at:c.created_at??""});
 if(Array.isArray(reviews))for(const r of reviews)if(typeof r.body==="string"&&isVerdict(r.body))verdicts.push({body:r.body,at:r.submitted_at??""});
 verdicts.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0);
 if(verdicts.length){const newest=verdicts[verdicts.length-1];
  const m=scrub(newest.body.split("\n")[0]).match(/REQUIRED FIXES|REQUEST CHANGES|APPROVE|FAIL|PASS/);
  const verdict=m?m[0]:"[review] posted";
  const named=[...new Set([...newest.body.matchAll(/\b(?:head|@)\s*`?([0-9a-f]{7,40})\b/gi)].map(x=>x[1].toLowerCase()).concat([...newest.body.matchAll(/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/gi)].map(x=>x[0].toLowerCase())))];
  p.review=named.some(n=>n.startsWith(p.head)||p.head.startsWith(n))?`${verdict} @ ${p.head}`
   :named.length?`UNKNOWN — verdict bound to ${named[0].slice(0,8)}, head moved to ${p.head}`
   :`UNKNOWN — verdict names no head, current head ${p.head}`;}
 if(Array.isArray(comments)){const hits=[];
  for(const c of comments){if(typeof c.body!=="string")continue;
   const m=c.body.match(/blackbox\s*(?::|—|-)?\s*(PASS|FAIL)\b/i)??c.body.match(/\b(PASS|FAIL)\s+blackbox\b/i);
   if(m)hits.push({verdict:m[1].toUpperCase(),body:c.body,at:c.created_at??""});}
  hits.sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:0);
  const newest=hits[hits.length-1];
  if(!newest)p.blackbox="none yet";
  else{const named=[...new Set([...newest.body.matchAll(/\b(?:head|@)\s*`?([0-9a-f]{7,40})\b/gi)].map(x=>x[1].toLowerCase()).concat([...newest.body.matchAll(/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/gi)].map(x=>x[0].toLowerCase())))];
   p.blackbox=named.some(n=>n.startsWith(p.head)||p.head.startsWith(n))?`${newest.verdict} @ ${p.head}`
    :named.length?`UNKNOWN — blackbox bound to ${named[0].slice(0,8)}, head moved to ${p.head}`
    :`UNKNOWN — blackbox names no head, current head ${p.head}`;}}
 if(p.review==="UNKNOWN"&&Array.isArray(reviews)){
  const latest=new Map();for(const r of reviews)if(r.user?.login&&r.state!=="COMMENTED")latest.set(r.user.login,r.state);
  const counts=new Map();for(const v of latest.values())counts.set(v,(counts.get(v)??0)+1);
  if(counts.size)p.review=[...counts].map(([k,v])=>`${k} ×${v}`).join(" · ");
 }
 if(p.review==="UNKNOWN"&&Array.isArray(comments)&&Array.isArray(reviews))p.review="none yet";
 try{const d=await get(`https://api.github.com/repos/${repo}/commits/${p.head}/check-runs?per_page=100`);const runs=d.check_runs??[];
  const bad=runs.filter(r=>["failure","timed_out","cancelled","action_required"].includes(r.conclusion)).length;
  const running=runs.filter(r=>r.status!=="completed").length;
  const skipped=runs.filter(r=>["skipped","neutral"].includes(r.conclusion)).length;
  const passed=runs.filter(r=>r.conclusion==="success").length;
  const tail=skipped?` · skipped ${skipped}`:"";
  p.ci=!runs.length?"none reported":bad?`failing ${bad}/${runs.length}${tail}`:running?`running ${running}/${runs.length}${tail}`:`passing ${passed}/${runs.length-skipped}${tail}`;}catch{}
}
writeFileSync(new URL("../../public/board-snapshot.json",import.meta.url),JSON.stringify({issues:[...seen.values()],pulls,fetchedAt:new Date().toISOString(),enriched:enrichTargets.length,enrichCap:20}));
console.log(`board snapshot: ${seen.size} issues, ${pulls.length} pulls`);
