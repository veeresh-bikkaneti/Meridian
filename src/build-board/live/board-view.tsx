
import{useEffect,useMemo,useRef,useState}from"react";
import{LANES,STATES,WIP,DOD,buildStories,wipOver,taskColumn,testOutcome,type Story}from"./board-rules";
import{fetchBoard,parseSnapshot,RateLimitError,type Snapshot}from"./board-github";
import{dashboard}from"./board-charts";
import{getRaw}from"@/platform/transport/browser-transport";
import"./board.css";
async function getJson(url:string){const r=await getRaw(url);if(r.status===403||r.status===429)throw new RateLimitError("GitHub hourly limit");if(r.status<200||r.status>=300)throw new Error(`GitHub ${r.status}`);return r.json}
const TABS=["Board","Taskboard","Story dashboard","Rules"]as const;
function Card({s}:{s:Story}){
 const kids=[...s.tasks,...s.tests],done=kids.filter(k=>k.state==="closed").length;
 const passed=s.tests.filter(t=>testOutcome(t)==="passed").length,failed=s.tests.filter(t=>testOutcome(t)==="failed").length;
 return<article className="lb-story" data-testid="story-card">
  <h3><span className="lb-id">#{s.issue.number}</span> {s.issue.title}</h3>
  {s.flagged&&<p className="lb-flag">⚠ Closed with open tasks — shown Resolved</p>}
  {s.blocked&&<p className="lb-flag">⚠ Blocked</p>}
  <div className="lb-bar" role="progressbar" aria-valuenow={kids.length?Math.round(done/kids.length*100):0} aria-valuemin={0} aria-valuemax={100}><i style={{width:`${kids.length?done/kids.length*100:0}%`}}/></div>
  <ul>{s.tasks.map(t=><li key={t.number} className={t.state==="closed"?"lb-d":""}>{t.state==="closed"?"✓":t.labels.includes("doing")?"▸":"○"} {t.title}</li>)}</ul>
  {s.tests.length>0&&<p className="lb-meta">Tests {passed}/{s.tests.length} passed{failed?` · ${failed} failed`:""}</p>}
  <div className="lb-meta"><span>{kids.length-done?`${kids.length-done} open`:"all done"}</span><span>{s.agent}</span><a href={s.issue.htmlUrl}>Open #{s.issue.number}</a></div>
 </article>;
}
export function LiveBoard(){
 const[tab,setTab]=useState(0);const[snap,setSnap]=useState<Snapshot|null>(null);
 const[mode,setMode]=useState<"loading"|"live"|"snapshot">("loading");const[note,setNote]=useState("");
 const[flags,setFlags]=useState<Record<string,boolean>|null>(null);
 const tabRefs=useRef<(HTMLButtonElement|null)[]>([]);
 useEffect(()=>{let dead=false;
  const load=async()=>{
   try{const d=await fetchBoard(getJson);if(!dead){setSnap(d);setMode("live");setNote("")}}
   catch(e){try{const d=parseSnapshot(await getJson("/board-snapshot.json"));
     if(!dead){setSnap(d);setMode("snapshot");setNote(e instanceof RateLimitError?`GitHub's hourly limit was reached; showing the build snapshot from ${d.fetchedAt}`:`Live fetch failed; showing the build snapshot from ${d.fetchedAt}`)}}
    catch{if(!dead)setNote("UNKNOWN — live fetch and snapshot both failed")}}
  };
  load();const id=setInterval(load,600000);
  getJson("/flags.json").then(d=>{if(!dead)setFlags((d as {flags:Record<string,boolean>}).flags)}).catch(()=>{});
  return()=>{dead=true;clearInterval(id)};
 },[]);
 const stories=useMemo(()=>snap?buildStories(snap.issues):[],[snap]);
 const dash=useMemo(()=>dashboard(stories),[stories]);
 const blocked=stories.filter(s=>s.blocked),unassigned=stories.filter(s=>s.agent==="Unassigned"&&s.state!=="Closed");
 const ageMin=snap?Math.round((Date.now()-Date.parse(snap.fetchedAt))/60000):null;
 const sprint=stories.map(s=>s.issue.milestone).find(Boolean);
 const onKey=(e:React.KeyboardEvent)=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const n=(tab+(e.key==="ArrowRight"?1:3))%4;setTab(n);tabRefs.current[n]?.focus()}};
 return<div className="lb">
  <div className="lb-head"><h1>Meridian board</h1>
  <p className="lb-sub">Stories move across the board. Tasks move on the taskboard. A story reaches Closed only when every task under it is done.</p>
  <div className="lb-tablist" role="tablist" aria-label="Board views" onKeyDown={onKey}>{TABS.map((t,i)=>
   <button key={t} className="lb-tab" role="tab" id={`lb-tab-${i}`} aria-controls={`lb-panel-${i}`} aria-selected={tab===i} tabIndex={tab===i?0:-1}
    ref={el=>{tabRefs.current[i]=el}} onClick={()=>setTab(i)}>{t}</button>)}</div></div>
  <section className="lb-strip" aria-label="Observability">
   <span>{mode==="live"?`● Live · fetched ${snap?.fetchedAt.slice(11,16)} UTC`:mode==="snapshot"?`◐ Snapshot ${ageMin}m old`:"… loading"}</span>
   <span>P0 {stories.filter(s=>s.expedite&&s.state!=="Closed").length}</span>
   <span>Blocked {blocked.length}{blocked.length?` (${[...new Set(blocked.map(s=>s.agent))].join(", ")})`:""}</span>
   <span>Unassigned {unassigned.length}</span>
   <span>Open PRs {snap?snap.pulls.length:"UNKNOWN"}</span>
   <span>Flags {flags?`pair ${flags.detectivePair?"on":"dark"} · kanban ${flags.buildKanban?"on":"off"}`:"UNKNOWN"}</span>
   <span>{dash.closed}/{dash.total} delivered · {dash.remaining} remaining</span>
  </section>
  {note&&<p className="lb-note lb-warn" role="status">{note}</p>}
  {mode==="snapshot"&&ageMin!=null&&ageMin>10&&<p className="lb-note lb-warn">⚠ Stale — snapshot is {ageMin} minutes old, live data unavailable.</p>}
  <section role="tabpanel" id="lb-panel-0" aria-labelledby="lb-tab-0" hidden={tab!==0}>
   <p className="lb-note">Live from GitHub Issues. Move work on GitHub; this page follows within 10 minutes.</p>
   <div className="lb-scroll"><div className="lb-board">
    <div className="lb-colh"/><>{STATES.map(st=>{const n=stories.filter(s=>s.state===st).length;const lim=WIP[st];
     return<div key={st} className="lb-colh">{st} <span className="lb-dod" title={DOD[st]} aria-label={`Definition of Done: ${DOD[st]}`}>ⓘ</span>
     <small className={wipOver(st,n)?"lb-over":""}>{st==="New"?"Proposed":st==="Active"?"In progress":st==="Closed"?"Completed":"Resolved"} · {lim?`${n}/${lim}`:n}</small></div>})}</>
    {stories.some(s=>s.expedite&&s.state!=="Closed")&&<>
     <div className="lb-lane">Expedite</div>
     {STATES.map(st=><div key={st} className="lb-cell">{stories.filter(s=>s.expedite&&s.state===st).map(s=><Card key={s.issue.number} s={s}/>)}</div>)}
    </>}
    {LANES.map(lane=><div key={lane} style={{display:"contents"}}>
     <div className="lb-lane">{lane}<small>{stories.filter(s=>s.lane===lane&&s.state!=="Closed").length} open</small></div>
     {STATES.map(st=><div key={st} className="lb-cell">{stories.filter(s=>!s.expedite&&s.lane===lane&&s.state===st).map(s=><Card key={s.issue.number} s={s}/>)}</div>)}
    </div>)}
    {stories.some(s=>s.lane==="UNKNOWN")&&<div style={{display:"contents"}}><div className="lb-lane lb-flag">UNKNOWN lane</div>
     {STATES.map(st=><div key={st} className="lb-cell">{stories.filter(s=>s.lane==="UNKNOWN"&&s.state===st).map(s=><Card key={s.issue.number} s={s}/>)}</div>)}</div>}
   </div></div>
  </section>
  <section role="tabpanel" id="lb-panel-1" aria-labelledby="lb-tab-1" hidden={tab!==1}>
   <p className="lb-note">{sprint?`Sprint: ${sprint}`:"No sprint milestone set — showing all open stories."}</p>
   <div className="lb-scroll"><div className="lb-tb">
    <div className="lb-colh">Story</div>{["To do","Doing","Done"].map(c=><div key={c} className="lb-colh">{c}</div>)}
    {stories.filter(s=>s.state!=="Closed").map(s=><div key={s.issue.number} style={{display:"contents"}}>
     <div className="lb-cell"><span className="lb-id">#{s.issue.number}</span> {s.issue.title}<small className="lb-meta"> {s.state} · {s.agent}</small></div>
     {["To do","Doing","Done"].map(c=><div key={c} className="lb-cell">{s.tasks.filter(t=>taskColumn(t)===c).map(t=>
      <div key={t.number} className="lb-task">{t.title}<div className="lb-meta"><a href={t.htmlUrl}>Open #{t.number}</a></div></div>)}</div>)}
    </div>)}
   </div></div>
  </section>
  <section role="tabpanel" id="lb-panel-2" aria-labelledby="lb-tab-2" hidden={tab!==2}>
   <div className="lb-kpis">
    {[["Stories",dash.total],["Delivered",dash.closed],["Remaining",dash.remaining],["Tasks done",`${dash.done}/${dash.tasks}`],
      ["Lead median",dash.leadMedian==null?"UNKNOWN":`${dash.leadMedian.toFixed(1)}d`],["Lead p85",dash.leadP85==null?"UNKNOWN":`${dash.leadP85.toFixed(1)}d`],
      ["Blocked",blocked.length],["Open PRs",snap?snap.pulls.length:"UNKNOWN"]].map(([k,v])=>
     <div key={k} className="lb-kpi"><b>{v}</b><span>{k}</span></div>)}
   </div>
   <h2>Progress by story</h2>
   {stories.map(s=>{const k=[...s.tasks,...s.tests],d=k.filter(x=>x.state==="closed").length;return<div key={s.issue.number} className="lb-row">
    <span>#{s.issue.number} {s.issue.title}</span><span className="lb-bar"><i style={{width:`${k.length?d/k.length*100:0}%`}}/></span><span>{d}/{k.length}</span></div>})}
   <h2>Cumulative flow (14d, from issue timestamps)</h2>
   <div className="lb-cfd" role="img" aria-label="Cumulative flow stacked bars">{dash.cfd.map(d=>{const max=Math.max(1,...dash.cfd.map(x=>x.open+x.done));
    return<div key={d.day} title={`${d.day} open ${d.open} done ${d.done}`}><s style={{height:`${d.done/max*100}%`,background:"var(--lb-teal)"}}/><s style={{height:`${d.open/max*100}%`,background:"var(--lb-rule)"}}/></div>})}</div>
   <p className="lb-meta">■ done ■ open</p>
   <h2>Task burndown (open tasks, 14d)</h2>
   <svg viewBox="0 0 280 80" className="lb-svg" role="img" aria-label="Burndown line">{(()=>{const max=Math.max(1,...dash.burn.map(b=>b.open));
    const pts=dash.burn.map((b,i)=>`${i*20},${75-b.open/max*70}`).join(" ");
    return<><polyline points={`0,5 260,75`} strokeDasharray="4" fill="none" stroke="var(--lb-mut)"/><polyline points={pts} fill="none" stroke="var(--lb-teal)" strokeWidth="2"/></>})()}</svg>
   <h2>Open pull requests</h2>
   <table className="lb-table"><thead><tr><th>PR</th><th>Head</th><th>Draft</th><th>Labels</th></tr></thead>
   <tbody>{snap?.pulls.map(p=><tr key={p.number}><td><a href={p.htmlUrl}>#{p.number}</a> {p.title}</td><td>{p.head}</td><td>{p.draft?"draft":"ready"}</td><td>{p.labels.join(", ")}</td></tr>)}</tbody></table>
  </section>
  <section role="tabpanel" id="lb-panel-3" aria-labelledby="lb-tab-3" hidden={tab!==3}>
   <h2>How the board behaves</h2><div className="lb-rules">
   <p><b>Only stories move on the board.</b> Tasks show on a story card as a checklist; tasks move on the taskboard.</p>
   <p><b>Columns are states.</b> New, Active, Resolved, Closed — Proposed, In progress, Resolved, Completed.</p>
   <p><b>Closed needs every task done.</b> A story closed early shows Resolved with a red flag, and automation reopens it.</p>
   <p><b>Soft WIP limits.</b> Active 4, Resolved 3; exceeding turns the count red, never blocks. No limit on first/last columns.</p>
   <p><b>Swimlanes are areas.</b> Game, Journal, Platform, Debt, Docs. Expedite row appears only with P0.</p>
   <p><b>Live data.</b> Each story is a GitHub issue, each task/test a sub-issue. The page reads GitHub on open and every 10 minutes.</p>
   <p><b>Unknown is loud.</b> Missing lane/agent/flags show UNKNOWN, never inherited green. Stale snapshot banners after 10 minutes.</p>
   </div><p className="lb-note">Sources: Microsoft Learn Kanban board, swimlanes, WIP limits, task checklists (adaptation, not Azure Boards).</p>
  </section>
 </div>;
}
