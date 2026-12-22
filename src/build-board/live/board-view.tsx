
import{useEffect,useMemo,useRef,useState}from"react";
import{LANES,STATES,WIP,DOD,buildStories,wipOver,taskColumn,testOutcome,agentOf,developmentFor,pullStateLabel,type Story,type DevEntry}from"./board-rules";
import{fetchBoard,parseSnapshot,RateLimitError,type Snapshot}from"./board-github";
import{dashboard}from"./board-charts";
import{getRaw}from"@/platform/transport/browser-transport";
import"./board.css";
async function getJson(url:string){const r=await getRaw(url);if(r.status===429||(r.status===403&&JSON.stringify(r.json??"").toLowerCase().includes("rate limit")))throw new RateLimitError("GitHub hourly limit");if(r.status<200||r.status>=300)throw new Error(`GitHub ${r.status}`);return r.json}
const TABS=["Board","Taskboard","Story dashboard","Rules"]as const;
function Card({s,dev}:{s:Story;dev:DevEntry[]}){
 const kids=[...s.tasks,...s.tests],done=kids.filter(k=>k.state==="closed").length;
 const passed=s.tests.filter(t=>testOutcome(t)==="passed").length,failed=s.tests.filter(t=>testOutcome(t)==="failed").length;
 return<article className="lb-story" data-testid="story-card">
  <h3><span className="lb-id">#{s.issue.number}</span> {s.issue.title}</h3>
  <p className="lb-meta"><span>{s.epic?`Epic: ${s.epic.title} (#${s.epic.number})`:"Epic: UNKNOWN"}</span></p>
  {s.flagged&&<p className="lb-flag">⚠ {kids.length?"Closed with open tasks":"Closed with no tasks"} — shown Resolved</p>}
  {s.blocked&&<p className="lb-flag">⚠ Blocked</p>}
  <div className="lb-bar" role="progressbar" aria-valuenow={kids.length?Math.round(done/kids.length*100):0} aria-valuemin={0} aria-valuemax={100}><i style={{width:`${kids.length?done/kids.length*100:0}%`}}/></div>
  <ul>{s.tasks.map(t=><li key={t.number} className={t.state==="closed"?"lb-d":""}>{t.state==="closed"?"✓":t.labels.includes("doing")?"▸":"○"} {t.title} <span className="lb-owner">({agentOf(t)})</span></li>)}</ul>
  {s.tests.length>0&&<p className="lb-meta">Tests {passed}/{s.tests.length} passed{failed?` · ${failed} failed`:""}</p>}
  <div className="lb-dev"><b>Development</b>
  {dev.length?<ul>{dev.slice(0,6).map(({pull,closing,via})=><li key={pull.number}>
    <a href={pull.htmlUrl}>PR #{pull.number}</a> {pullStateLabel(pull)} · {closing?"closes":"references"} {via.map(n=>`#${n}`).join(" ")}
    <br/><span className="lb-owner">{pull.branch} @ {pull.head} · review: {pull.review} · CI: {pull.ci}</span></li>)}
    {dev.length>6&&<li>+{dev.length-6} more linked PRs</li>}</ul>
  :<p className="lb-meta">No linked PR found in fetched PRs (UNKNOWN beyond the fetch bound).</p>}</div>
  <div className="lb-meta"><span>{kids.length-done?`${kids.length-done} open`:"all done"}</span><span>{s.agent}</span><a href={s.issue.htmlUrl}>Open #{s.issue.number}</a></div>
 </article>;
}
export function LiveBoard(){
 const[tab,setTab]=useState(0);const[snap,setSnap]=useState<Snapshot|null>(null);
 const[mode,setMode]=useState<"loading"|"live"|"snapshot"|"unknown">("loading");const[agentFilter,setAgentFilter]=useState("All");const[epicFilter,setEpicFilter]=useState("All");const[note,setNote]=useState("");
 const[flags,setFlags]=useState<Record<string,boolean>|null>(null);const[now,setNow]=useState(Date.now());
 const tabRefs=useRef<(HTMLButtonElement|null)[]>([]);
 useEffect(()=>{let dead=false;let busy=false;
  const load=async()=>{if(busy)return;busy=true;try{
   try{const d=await fetchBoard(getJson);if(!dead){setSnap(d);setMode("live");setNote("")}}
   catch(e){try{const d=parseSnapshot(await getJson("/board-snapshot.json"));
     if(!dead){setSnap(d);setMode("snapshot");setNote(e instanceof RateLimitError?`GitHub's hourly limit was reached; showing the build snapshot from ${d.fetchedAt}`:`Live fetch failed; showing the build snapshot from ${d.fetchedAt}`)}}
    catch{if(!dead){setMode("unknown");setNote("UNKNOWN — live fetch and snapshot both failed. Counts are UNKNOWN, not zero.")}}}
   }finally{busy=false}
  };
  load();const id=setInterval(load,600000);const tick=setInterval(()=>setNow(Date.now()),60000);
  getJson("/flags.json").then(d=>{const f=(d as {flags?:unknown}).flags;if(!dead&&f&&typeof f==="object"&&Object.values(f).every(v=>typeof v==="boolean"))setFlags(f as Record<string,boolean>)}).catch(()=>{});
  return()=>{dead=true;clearInterval(id);clearInterval(tick)};
 },[]);
 const allStories=useMemo(()=>snap?buildStories(snap.issues):[],[snap]);
 const agents=useMemo(()=>["All",...new Set(allStories.flatMap(s=>[s.agent,...s.tasks.map(agentOf),...s.tests.map(agentOf)]))].sort((a,b)=>a==="All"?-1:b==="All"?1:a.localeCompare(b)),[allStories]);
 const epics=useMemo(()=>{const m=new Map<string,number>();for(const s of allStories){const k=s.epic?`#${s.epic.number} ${s.epic.title}`:"UNKNOWN";m.set(k,(m.get(k)??0)+1)}return[...m].sort((a,b)=>a[0].localeCompare(b[0]))},[allStories]);
 const stories=useMemo(()=>allStories.filter(s=>(agentFilter==="All"||s.agent===agentFilter||[...s.tasks,...s.tests].some(t=>agentOf(t)===agentFilter))&&(epicFilter==="All"||(s.epic?`#${s.epic.number} ${s.epic.title}`:"UNKNOWN")===epicFilter)),[allStories,agentFilter,epicFilter]);
 const devOf=useMemo(()=>{const m=new Map<number,DevEntry[]>();if(snap)for(const s of allStories)m.set(s.issue.number,developmentFor(s,snap.pulls));return m},[allStories,snap]);
 const openPulls=snap?snap.pulls.filter(p=>p.state==="open").length:null;
 const dash=useMemo(()=>dashboard(allStories),[allStories]);
 const blocked=allStories.filter(s=>s.blocked),unassigned=allStories.filter(s=>s.agent==="UNKNOWN"&&s.state!=="Closed");
 const ageMin=snap?Math.round((now-Date.parse(snap.fetchedAt))/60000):null;const known=mode==="live"||mode==="snapshot";
 const sprint=(()=>{const c=new Map<string,number>();for(const s of allStories)if(s.state!=="Closed"&&s.issue.milestone)c.set(s.issue.milestone,(c.get(s.issue.milestone)??0)+1);return[...c].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]?.[0]})();
 const onKey=(e:React.KeyboardEvent)=>{let n:number|null=null;if(e.key==="ArrowRight")n=(tab+1)%4;else if(e.key==="ArrowLeft")n=(tab+3)%4;else if(e.key==="Home")n=0;else if(e.key==="End")n=3;if(n!=null){e.preventDefault();setTab(n);tabRefs.current[n]?.focus()}};
 return<div className="lb">
  <div className="lb-head"><h1>Meridian project management board</h1>
  <p className="lb-sub">Stories move across the board. Tasks move on the taskboard. A story reaches Closed only when every task under it is done.</p>
  <div className="lb-tablist" role="tablist" aria-label="Board views" onKeyDown={onKey}>{TABS.map((t,i)=>
   <button key={t} className="lb-tab" role="tab" id={`lb-tab-${i}`} aria-controls={`lb-panel-${i}`} aria-selected={tab===i} tabIndex={tab===i?0:-1}
    ref={el=>{tabRefs.current[i]=el}} onClick={()=>setTab(i)}>{t}</button>)}</div></div>
  <section className="lb-strip" aria-label="Observability">
   <span>{mode==="live"?`● Live · fetched ${snap?.fetchedAt.slice(11,16)} UTC`:mode==="snapshot"?`◐ Snapshot ${ageMin}m old`:mode==="unknown"?"⚠ UNKNOWN":"… loading"}</span>
   <span>P0 {known?allStories.filter(s=>s.expedite&&s.state!=="Closed").length:"UNKNOWN"}</span>
   <span>Blocked {known?blocked.length:"UNKNOWN"}{known&&blocked.length?` (${[...new Set(blocked.map(s=>s.agent))].join(", ")})`:""}</span>
   <span>Unassigned {known?unassigned.length:"UNKNOWN"}</span>
   <span>Open PRs {openPulls??"UNKNOWN"}</span>
   <span>Flags {flags?`pair ${flags.detectivePair?"on":"dark"} · kanban ${flags.buildKanban?"on":"off"}`:"UNKNOWN"}</span>
   <span>{known?`${dash.closed}/${dash.total} delivered · ${dash.remaining} remaining`:"UNKNOWN delivered/remaining"}</span>
  </section>
  {note&&<p className="lb-note lb-warn" role="status">{note}</p>}
  {mode==="snapshot"&&ageMin!=null&&ageMin>10&&<p className="lb-note lb-warn">⚠ Stale — snapshot is {ageMin} minutes old, live data unavailable.</p>}
  <div className="lb-filter" role="group" aria-label="Filter by agent">{agents.map(a=><button key={a} type="button" className="lb-chip" aria-pressed={agentFilter===a} onClick={()=>setAgentFilter(a)}>{a==="UNKNOWN"?"UNKNOWN (unassigned)":a} ({known?(a==="All"?allStories.length:allStories.filter(s=>s.agent===a||[...s.tasks,...s.tests].some(t=>agentOf(t)===a)).length):"UNKNOWN"})</button>)}{agentFilter!=="All"&&<button type="button" className="lb-chip" onClick={()=>setAgentFilter("All")}>Clear</button>}</div>
  <div className="lb-filter" role="group" aria-label="Filter by epic">{[["All",allStories.length] as [string,number],...epics].map(([k,n])=><button key={k} type="button" className="lb-chip" aria-pressed={epicFilter===k} onClick={()=>setEpicFilter(k)}>{k==="All"?"All epics":k} ({known?n:"UNKNOWN"})</button>)}</div>
  {agentFilter!=="All"&&<p className="lb-note">Filtered by agent: {agentFilter} — Board/Taskboard show {stories.length} of {allStories.length} stories; strip, WIP and dashboard totals stay global.</p>}
  <section role="tabpanel" id="lb-panel-0" aria-labelledby="lb-tab-0" hidden={tab!==0}>
   <p className="lb-note">Live from GitHub Issues. Move work on GitHub; this page follows within 10 minutes.</p>
   {!known?<p className="lb-warn" role="alert">{mode==="loading"?"Loading — counts UNKNOWN until live or snapshot data arrives.":"UNKNOWN — live fetch and snapshot both failed; board unavailable, not empty."}</p>:<div className="lb-scroll"><div className="lb-board">
    <div className="lb-colh"/><>{STATES.map(st=>{const n=allStories.filter(s=>s.state===st).length;const lim=WIP[st];
     return<div key={st} className="lb-colh">{st} <button type="button" className="lb-dod" title={DOD[st]} aria-label={`Definition of Done for ${st}: ${DOD[st]}`}>ⓘ</button>
     <small className={wipOver(st,n)?"lb-over":""}>{st==="New"?"Proposed":st==="Active"?"In progress":st==="Closed"?"Completed":"Resolved"} · {lim?`${n}/${lim}`:n}</small></div>})}</>
    {stories.some(s=>s.expedite)&&<>
     <div className="lb-lane">Expedite</div>
     {STATES.map(st=><div key={st} className="lb-cell">{stories.filter(s=>s.expedite&&s.state===st).map(s=><Card key={s.issue.number} s={s} dev={devOf.get(s.issue.number)??[]}/>)}</div>)}
    </>}
    {LANES.map(lane=><div key={lane} style={{display:"contents"}}>
     <div className="lb-lane">{lane}<small>{stories.filter(s=>s.lane===lane&&s.state!=="Closed").length} open</small></div>
     {STATES.map(st=><div key={st} className="lb-cell">{stories.filter(s=>!s.expedite&&s.lane===lane&&s.state===st).map(s=><Card key={s.issue.number} s={s} dev={devOf.get(s.issue.number)??[]}/>)}</div>)}
    </div>)}
    {stories.some(s=>s.lane==="UNKNOWN")&&<div style={{display:"contents"}}><div className="lb-lane lb-flag">UNKNOWN lane</div>
     {STATES.map(st=><div key={st} className="lb-cell">{stories.filter(s=>!s.expedite&&s.lane==="UNKNOWN"&&s.state===st).map(s=><Card key={s.issue.number} s={s} dev={devOf.get(s.issue.number)??[]}/>)}</div>)}</div>}
   </div></div>}
  </section>
  <section role="tabpanel" id="lb-panel-1" aria-labelledby="lb-tab-1" hidden={tab!==1}>
   <p className="lb-note">{!known?"UNKNOWN — taskboard unavailable, not empty.":sprint?`Sprint: ${sprint} — ${allStories.filter(s=>s.state!=="Closed"&&s.issue.milestone!==sprint).length} open stories outside sprint excluded.`:"No sprint milestone set — showing all open stories."}</p>
   {known&&<div className="lb-scroll"><div className="lb-tb">
    <div className="lb-colh">Story</div>{["To do","Doing","Done"].map(c=><div key={c} className="lb-colh">{c}</div>)}
    {stories.filter(s=>s.state!=="Closed"&&(!sprint||s.issue.milestone===sprint)).map(s=><div key={s.issue.number} style={{display:"contents"}}>
     <div className="lb-cell"><span className="lb-id">#{s.issue.number}</span> {s.issue.title}<small className="lb-meta"> {s.state} · {s.agent}</small></div>
     {["To do","Doing","Done"].map(c=><div key={c} className="lb-cell">{[...s.tasks,...s.tests].filter(t=>taskColumn(t)===c).map(t=>
      <div key={t.number} className="lb-task">{t.title}<div className="lb-meta"><span>{agentOf(t)}{s.tests.includes(t)?" · test":""}</span><a href={t.htmlUrl}>Open #{t.number}</a></div></div>)}</div>)}
    </div>)}
   </div></div>}
  </section>
  <section role="tabpanel" id="lb-panel-2" aria-labelledby="lb-tab-2" hidden={tab!==2}>
   {!known&&<p className="lb-warn" role="alert">{mode==="loading"?"Loading — dashboard UNKNOWN until data arrives.":"UNKNOWN — live fetch and snapshot both failed; dashboard counts unavailable, not zero."}</p>}
   <div className="lb-kpis">
    {[["Stories",!known?"UNKNOWN":dash.total],["Delivered",!known?"UNKNOWN":dash.closed],["Remaining",!known?"UNKNOWN":dash.remaining],["Tasks done",!known?"UNKNOWN":`${dash.done}/${dash.tasks}`],
      ["Lead median",dash.leadMedian==null?"UNKNOWN":`${dash.leadMedian.toFixed(1)}d`],["Lead p85",dash.leadP85==null?"UNKNOWN":`${dash.leadP85.toFixed(1)}d`],
      ["Blocked",!known?"UNKNOWN":blocked.length],["Open PRs",openPulls??"UNKNOWN"]].map(([k,v])=>
     <div key={k} className="lb-kpi"><b>{v}</b><span>{k}</span></div>)}
   </div>
   <h2>Progress by epic</h2>
   {known&&epics.map(([k,n])=>{const ss=allStories.filter(s=>(s.epic?`#${s.epic.number} ${s.epic.title}`:"UNKNOWN")===k);const d=ss.filter(s=>s.state==="Closed").length;
    return<div key={k} className="lb-row"><span>{k}</span><span className="lb-bar"><i style={{width:`${n?d/n*100:0}%`}}/></span><span>{d}/{n}</span></div>})}
   <h2>Progress by story</h2>
   {known&&allStories.map(s=>{const k=[...s.tasks,...s.tests],d=k.filter(x=>x.state==="closed").length;return<div key={s.issue.number} className="lb-row">
    <span>#{s.issue.number} {s.issue.title}</span><span className="lb-bar"><i style={{width:`${k.length?d/k.length*100:0}%`}}/></span><span>{d}/{k.length}</span></div>})}
   <h2>Cumulative flow (14d, from issue timestamps)</h2>
   {known&&<><div className="lb-cfd" role="img" aria-label="Cumulative flow stacked bars">{dash.cfd.map(d=>{const max=Math.max(1,...dash.cfd.map(x=>x.open+x.done));
    return<div key={d.day} title={`${d.day} open ${d.open} done ${d.done}`}><s style={{height:`${d.done/max*100}%`,background:"var(--lb-teal)"}}/><s style={{height:`${d.open/max*100}%`,background:"var(--lb-rule)"}}/></div>})}</div>
   <p className="lb-meta">■ done ■ open</p>
   <h2>Task burndown (open tasks, 14d)</h2>
   <svg viewBox="0 0 280 80" className="lb-svg" role="img" aria-label="Burndown line">{(()=>{const max=Math.max(1,...dash.burn.map(b=>b.open));
    const pts=dash.burn.map((b,i)=>`${i*20},${75-b.open/max*70}`).join(" ");
    return<><polyline points={`0,5 260,75`} strokeDasharray="4" fill="none" stroke="var(--lb-mut)"/><polyline points={pts} fill="none" stroke="var(--lb-teal)" strokeWidth="2"/></>})()}</svg>
   <h2>Pull requests (most recently updated, bounded fetch)</h2>
   <p className="lb-note">Review/CI fetched only for open PRs linked from a story card (bounded); UNKNOWN means not fetched, never a guess.</p>
   <table className="lb-table"><thead><tr><th>PR</th><th>State</th><th>Branch @ head</th><th>Review</th><th>CI</th><th>Labels</th></tr></thead>
   <tbody>{snap?.pulls.slice(0,30).map(p=><tr key={p.number}><td><a href={p.htmlUrl}>#{p.number}</a> {p.title}</td><td>{pullStateLabel(p)}</td><td>{p.branch} @ {p.head}</td><td>{p.review}</td><td>{p.ci}</td><td>{p.labels.join(", ")}</td></tr>)}</tbody></table>
   {snap&&snap.pulls.length>30&&<p className="lb-note">Showing 30 of {snap.pulls.length} fetched PRs.</p>}</>}
  </section>
  <section role="tabpanel" id="lb-panel-3" aria-labelledby="lb-tab-3" hidden={tab!==3}>
   <h2>How the board behaves</h2><div className="lb-rules">
   <p><b>Only stories move on the board.</b> Tasks show on a story card as a checklist; tasks move on the taskboard.</p>
   <p><b>Columns are states.</b> New, Active, Resolved, Closed — Proposed, In progress, Resolved, Completed.</p>
   <p><b>Closed needs every task done.</b> A story closed early shows Resolved with a red flag, and automation reopens it.</p>
   <p><b>Soft WIP limits.</b> Active 4, Resolved 3; exceeding turns the count red, never blocks. No limit on first/last columns.</p>
   <p><b>Swimlanes are areas.</b> Game, Journal, Platform, Debt, Docs. Expedite row appears only with P0.</p>
   <p><b>Epics.</b> A story's epic is its parent issue with the epic label, shown on the card and filterable above. No parent epic means Epic: UNKNOWN — never guessed from the story title.</p>
   <p><b>Development.</b> Each card lists PRs whose body closes or references the story or its tasks, with branch, head, state, review and CI. Review/CI are fetched only for a bounded set of linked open PRs; UNKNOWN means not fetched. PRs close tasks only; a story is Resolved on merge plus passing tests and Closed on acceptance.</p>
   <p><b>Live data.</b> Each story is a GitHub issue, each task/test a sub-issue. The page reads GitHub on open and every 10 minutes.</p>
   <p><b>Unknown is loud.</b> Missing lane/agent/flags show UNKNOWN, never inherited green. Stale snapshot banners after 10 minutes.</p>
   </div><p className="lb-note">Sources: Microsoft Learn Kanban board, swimlanes, WIP limits, task checklists (board adaptation; sources linked in project docs).</p>
  </section>
 </div>;
}
