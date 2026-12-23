import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  STATES, WIP, DOD, buildStories, wipOver, taskColumn, testOutcome,
  agentOf, developmentFor, pullStateLabel, seatRoster, seatMark, claimPool,
  type Story, type DevEntry, type ClaimItem,
} from "./board-rules";
import { fetchBoard, parseSnapshot, RateLimitError, type Snapshot } from "./board-github";
import { dashboard } from "./board-charts";
import { getRaw } from "@/platform/transport/browser-transport";
import "./board.css";

async function getJson(url: string) {
  const r = await getRaw(url);
  if (r.status === 429 || (r.status === 403 && JSON.stringify(r.json ?? "").toLowerCase().includes("rate limit")))
    throw new RateLimitError("GitHub hourly limit");
  if (r.status < 200 || r.status >= 300) throw new Error(`GitHub ${r.status}`);
  return r.json;
}
const TABS = ["Board", "Claim queue", "Taskboard", "Dashboard", "Rules"] as const;

function Avatar({ seat, size = 26 }: { seat: string; size?: number }) {
  const m = seatMark(seat);
  return (
    <span className="lb-av" title={seat} aria-hidden="true"
      style={{ background: m.color, width: size, height: size, fontSize: size * 0.52 }}>{m.glyph}</span>
  );
}
function Who({ seat }: { seat: string }) {
  return <span className="lb-who"><Avatar seat={seat} size={20} /><b>{seat}</b></span>;
}

function StoryCard({ s, dev }: { s: Story; dev: DevEntry[] }) {
  const kids = [...s.tasks, ...s.tests];
  const done = kids.filter((k) => k.state === "closed").length;
  const passed = s.tests.filter((t) => testOutcome(t) === "passed").length;
  const failed = s.tests.filter((t) => testOutcome(t) === "failed").length;
  return (
    <article className="lb-story" data-testid="story-card">
      <h3><span className="lb-id">#{s.issue.number}</span> {s.issue.title}</h3>
      <p className="lb-meta">{s.epic ? `Epic: ${s.epic.title} (#${s.epic.number})` : "Epic: UNKNOWN"} · {s.lane}</p>
      {s.flagged && <p className="lb-flag">⚠ {kids.length ? "Closed with open tasks" : "Closed with no tasks"} — shown Resolved</p>}
      {s.blocked && <p className="lb-flag">⚠ Blocked</p>}
      {s.expedite && <p className="lb-flag">P0 expedite</p>}
      <div className="lb-bar" role="progressbar" aria-label="Tasks done"
        aria-valuenow={kids.length ? Math.round((done / kids.length) * 100) : 0} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${kids.length ? (done / kids.length) * 100 : 0}%` }} />
      </div>
      <ul className="lb-kids">
        {s.tasks.map((t) => (
          <li key={t.number} className={t.state === "closed" ? "lb-d" : ""}>
            {t.state === "closed" ? "✓" : t.labels.includes("doing") ? "▸" : "○"} {t.title} <Who seat={agentOf(t)} />
          </li>
        ))}
      </ul>
      {s.tests.length > 0 && <p className="lb-meta">Tests {passed}/{s.tests.length} passed{failed ? ` · ${failed} failed` : ""}</p>}
      <div className="lb-dev"><b>Development</b>
        {dev.length ? (
          <ul>{dev.slice(0, 6).map(({ pull, closing, via }) => (
            <li key={pull.number}>
              <a href={pull.htmlUrl}>PR #{pull.number}</a> {pullStateLabel(pull)} · {closing ? "closes" : "references"} {via.map((n) => `#${n}`).join(" ")}
              <br /><span className="lb-owner">{pull.branch} @ {pull.head} · review: {pull.review} · CI: {pull.ci}</span>
            </li>))}
            {dev.length > 6 && <li>+{dev.length - 6} more linked PRs</li>}
          </ul>
        ) : <p className="lb-meta">No linked PR found in fetched PRs (UNKNOWN beyond the fetch bound).</p>}
      </div>
      <div className="lb-meta"><span>{kids.length - done ? `${kids.length - done} open` : "all done"}</span>
        <Who seat={s.agent} /><a href={s.issue.htmlUrl}>Open #{s.issue.number}</a></div>
    </article>
  );
}

export function LiveBoard() {
  const [tab, setTab] = useState(0);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [mode, setMode] = useState<"loading" | "live" | "snapshot" | "unknown">("loading");
  const [seat, setSeat] = useState("");
  const [agentFilter, setAgentFilter] = useState("All");
  const [epicFilter, setEpicFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [claimed, setClaimed] = useState<Record<number, string>>({});
  const [log, setLog] = useState<string[]>([]);
  const [now, setNow] = useState(Date.now());
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    let dead = false; let busy = false;
    const load = async () => {
      if (busy) return; busy = true;
      try {
        try {
          const d = await fetchBoard(getJson);
          if (!dead) { setSnap(d); setMode("live"); setNote(""); }
        } catch (e) {
          try {
            const d = parseSnapshot(await getJson(`${(import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/"}board-snapshot.json`));
            if (!dead) {
              setSnap(d); setMode("snapshot");
              setNote(e instanceof RateLimitError
                ? `GitHub's hourly limit was reached; showing the build snapshot from ${d.fetchedAt}`
                : `Live fetch failed; showing the build snapshot from ${d.fetchedAt}`);
            }
          } catch {
            if (!dead) { setMode("unknown"); setNote("UNKNOWN — live fetch and snapshot both failed. Counts are UNKNOWN, not zero."); }
          }
        }
      } finally { busy = false; }
    };
    load();
    const id = setInterval(load, 600000);
    const tick = setInterval(() => setNow(Date.now()), 60000);
    return () => { dead = true; clearInterval(id); clearInterval(tick); };
  }, []);

  const allStories = useMemo(() => (snap ? buildStories(snap.issues) : []), [snap]);
  const seats = useMemo(() => (snap ? seatRoster(snap.issues) : []), [snap]);
  const pool = useMemo(() => claimPool(allStories), [allStories]);
  const epics = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of allStories) {
      const k = s.epic ? `#${s.epic.number} ${s.epic.title}` : "UNKNOWN";
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m].sort((a, b) => a[0].localeCompare(b[0]));
  }, [allStories]);
  const stories = useMemo(() => allStories.filter((s) =>
    (agentFilter === "All" || s.agent === agentFilter || [...s.tasks, ...s.tests].some((t) => agentOf(t) === agentFilter)) &&
    (epicFilter === "All" || (s.epic ? `#${s.epic.number} ${s.epic.title}` : "UNKNOWN") === epicFilter) &&
    (!query || `${s.issue.number} ${s.issue.title}`.toLowerCase().includes(query.toLowerCase()))),
  [allStories, agentFilter, epicFilter, query]);
  const devOf = useMemo(() => {
    const m = new Map<number, DevEntry[]>();
    if (snap) for (const s of allStories) m.set(s.issue.number, developmentFor(s, snap.pulls));
    return m;
  }, [allStories, snap]);
  const dash = useMemo(() => dashboard(allStories), [allStories]);
  const known = mode === "live" || mode === "snapshot";
  const ageMin = snap ? Math.round((now - Date.parse(snap.fetchedAt)) / 60000) : null;
  const openPulls = snap ? snap.pulls.filter((p) => p.state === "open").length : null;

  const onKey = (e: React.KeyboardEvent) => {
    let n: number | null = null;
    if (e.key === "ArrowRight") n = (tab + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (tab + TABS.length - 1) % TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    if (n != null) { e.preventDefault(); setTab(n); tabRefs.current[n]?.focus(); }
  };
  const claim = (item: ClaimItem) => {
    if (!seat) { setNote("Pick your seat first, then claim."); return; }
    setClaimed((c) => ({ ...c, [item.task.number]: seat }));
    setLog((l) => [`${seat} claimed #${item.task.number} (this page) — label it doing + agent: ${seat} on GitHub to persist`, ...l]);
  };
  const release = (item: ClaimItem) => {
    setClaimed((c) => { const n = { ...c }; delete n[item.task.number]; return n; });
    setLog((l) => [`released #${item.task.number} (this page)`, ...l]);
  };
  const claimCard = (item: ClaimItem, state: "avail" | "doing" | "blocked") => (
    <article key={item.task.number} className="lb-qcard" data-testid="claim-card">
      <p className="lb-meta">#{item.task.number} · {item.kind} · under #{item.story.issue.number} {item.story.issue.title}
        {item.story.epic ? ` · ${item.story.epic.title}` : " · Epic UNKNOWN"}</p>
      <h3>{item.task.title}</h3>
      <p className="lb-meta">Assigned: <Who seat={agentOf(item.task)} /></p>
      {claimed[item.task.number]
        ? <><p className="lb-ok">Claimed by {claimed[item.task.number]} on this page — persist on GitHub.</p>
            <button type="button" className="lb-btn" onClick={() => release(item)}>Release</button></>
        : state === "avail"
          ? <button type="button" className="lb-btn lb-primary" disabled={!seat} onClick={() => claim(item)}>
              {seat ? `Claim as ${seat}` : "Pick a seat to claim"}</button>
          : <p className="lb-flag">{state === "doing" ? "Already doing — not claimable" : "Blocked — not claimable"}</p>}
      {" "}<a href={item.task.htmlUrl}>Open on GitHub</a>
    </article>
  );

  return (
    <div className="lb">
      <div className="lb-head">
        <h1>Stories board</h1>
        <p className="lb-sub">Epic grandfather → Story child card → Task/test sub-card. Seats are agent roles that
          self-claim available tasks; a seat is assignee + filter only, never a swimlane.</p>
        <div className="lb-tablist" role="tablist" aria-label="Board views" onKeyDown={onKey}>
          {TABS.map((t, i) => (
            <button key={t} className="lb-tab" role="tab" id={`lb-tab-${i}`} aria-controls={`lb-panel-${i}`}
              aria-selected={tab === i} tabIndex={tab === i ? 0 : -1}
              ref={(el) => { tabRefs.current[i] = el; }} onClick={() => setTab(i)}>{t}</button>
          ))}
        </div>
      </div>

      <section className="lb-strip" aria-label="Observability">
        <span>{mode === "live" ? `● Live · fetched ${snap?.fetchedAt.slice(11, 16)} UTC`
          : mode === "snapshot" ? `◐ Snapshot ${ageMin}m old` : mode === "unknown" ? "⚠ UNKNOWN" : "… loading"}</span>
        <span>{known ? `${dash.closed}/${dash.total} stories delivered · ${dash.remaining} remaining` : "UNKNOWN delivered/remaining"}</span>
        <span>Claim pool {known ? pool.avail.length : "UNKNOWN"} available · {known ? pool.doing.length : "UNKNOWN"} doing · {known ? pool.blocked.length : "UNKNOWN"} blocked</span>
        <span>Open PRs {openPulls ?? "UNKNOWN"}</span>
      </section>
      {note && <p className="lb-note lb-warn" role="status">{note}</p>}
      {mode === "snapshot" && ageMin != null && ageMin > 10 &&
        <p className="lb-note lb-warn">⚠ Stale — snapshot is {ageMin} minutes old, live data unavailable.</p>}

      <section className="lb-seatbar" aria-label="Pick your seat">
        <h2>1 · Pick your seat</h2>
        <p>Seats self-assign by claiming an available task. Claiming here is a page preview;
          the durable claim is the <code>doing</code> + <code>agent: &lt;seat&gt;</code> labels on GitHub.</p>
        <div className="lb-seats">
          {seats.map((s) => (
            <button key={s} type="button" className={`lb-seat${seat === s ? " lb-on" : ""}`}
              aria-pressed={seat === s} onClick={() => setSeat(seat === s ? "" : s)}>
              <Avatar seat={s} size={34} /><span><b>{s}</b><small>agent seat</small></span>
            </button>
          ))}
        </div>
      </section>

      <div className="lb-filter" role="group" aria-label="Filter by seat">
        {["All", ...seats].map((a) => (
          <button key={a} type="button" className="lb-chip" aria-pressed={agentFilter === a}
            onClick={() => setAgentFilter(a)}>
            {a !== "All" && <Avatar seat={a} size={18} />}{a === "All" ? "All seats" : a}
          </button>
        ))}
      </div>
      <div className="lb-filter" role="group" aria-label="Filter by epic">
        {[["All", allStories.length] as [string, number], ...epics].map(([k, n]) => (
          <button key={k} type="button" className="lb-chip" aria-pressed={epicFilter === k}
            onClick={() => setEpicFilter(k)}>{k === "All" ? "All epics" : k} ({known ? n : "UNKNOWN"})</button>
        ))}
        <label className="lb-search">Search <input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="# or title" /></label>
      </div>

      <section role="tabpanel" id="lb-panel-0" aria-labelledby="lb-tab-0" hidden={tab !== 0}>
        {!known
          ? <p className="lb-warn" role="alert">{mode === "loading"
              ? "Loading — counts UNKNOWN until live or snapshot data arrives."
              : "UNKNOWN — live fetch and snapshot both failed; board unavailable, not empty."}</p>
          : <div className="lb-scroll"><div className="lb-board">
              {STATES.map((state) => {
                const col = stories.filter((s) => s.state === state);
                const groups = new Map<string, Story[]>();
                for (const s of col) {
                  const k = s.epic ? `◆ #${s.epic.number} ${s.epic.title}` : "◆ Epic UNKNOWN";
                  groups.set(k, [...(groups.get(k) ?? []), s]);
                }
                return (
                  <div key={state} className="lb-col">
                    <div className="lb-colhead"><span>{state}</span>
                      <span className={wipOver(state, col.length) ? "lb-over" : "lb-wip"}>
                        {col.length}{WIP[state] != null ? ` / WIP ${WIP[state]}` : ""}</span></div>
                    <p className="lb-dod">{DOD[state]}</p>
                    {[...groups].map(([k, list]) => (
                      <div key={k}><h3 className="lb-epichead">{k} <small>{list.length} stor{list.length === 1 ? "y" : "ies"}</small></h3>
                        {list.map((s) => <StoryCard key={s.issue.number} s={s} dev={devOf.get(s.issue.number) ?? []} />)}
                      </div>
                    ))}
                    {!col.length && <p className="lb-empty">No stories</p>}
                  </div>
                );
              })}
            </div></div>}
      </section>

      <section role="tabpanel" id="lb-panel-1" aria-labelledby="lb-tab-1" hidden={tab !== 1}>
        <h2 className="lb-sec">Available to claim ({known ? pool.avail.length : "UNKNOWN"})</h2>
        <div className="lb-queue">{pool.avail.map((i) => claimCard(i, "avail"))}</div>
        <h2 className="lb-sec">Doing — already claimed ({known ? pool.doing.length : "UNKNOWN"})</h2>
        <div className="lb-queue">{pool.doing.map((i) => claimCard(i, "doing"))}</div>
        <h2 className="lb-sec">Blocked — not claimable ({known ? pool.blocked.length : "UNKNOWN"})</h2>
        <div className="lb-queue">{pool.blocked.map((i) => claimCard(i, "blocked"))}</div>
        {log.length > 0 && <div className="lb-log"><h3>Claim log (this page only)</h3>
          <ul>{log.map((l, i) => <li key={i}>{l}</li>)}</ul></div>}
      </section>

      <section role="tabpanel" id="lb-panel-2" aria-labelledby="lb-tab-2" hidden={tab !== 2}>
        <div className="lb-scroll"><div className="lb-tb">
          <div className="lb-h">Story</div><div className="lb-h">To do</div><div className="lb-h">Doing</div><div className="lb-h">Done</div>
          {stories.map((s) => (
            <Fragment key={s.issue.number}>
              <div className="lb-storycell">#{s.issue.number} {s.issue.title}<br /><Who seat={s.agent} /></div>
              {["To do", "Doing", "Done"].map((c) => (
                <div key={`${s.issue.number}-${c}`} className="lb-cell">
                  {[...s.tasks, ...s.tests].filter((t) => taskColumn(t) === c).map((t) => (
                    <p key={t.number} className="lb-sub">#{t.number} {t.title} <Who seat={agentOf(t)} /></p>
                  ))}
                </div>
              ))}
            </Fragment>
          ))}
        </div></div>
      </section>

      <section role="tabpanel" id="lb-panel-3" aria-labelledby="lb-tab-3" hidden={tab !== 3}>
        <div className="lb-widgets">
          <section className="lb-widget"><h3>Burndown — honest baseline</h3>
            <p className="lb-big">{known ? dash.remaining : "UNKNOWN"}</p>
            <p className="lb-note">stories remaining of {known ? dash.total : "UNKNOWN"} · tasks {known ? `${dash.done}/${dash.tasks}` : "UNKNOWN"} done.
              Series is derived from real created/closed timestamps (14 days); migration-era closures are in the
              timestamps, so read the level, not a clean trend.</p>
            <svg viewBox="0 0 280 80" className="lb-chart" role="img" aria-label="Open tasks, last 14 days">
              {(() => {
                const max = Math.max(1, ...dash.burn.map((b) => b.open));
                const pts = dash.burn.map((b, i) => `${(i / 13) * 270 + 5},${75 - (b.open / max) * 65}`).join(" ");
                return <polyline points={pts} fill="none" strokeWidth="2.5" />;
              })()}
            </svg>
            <p className="lb-note">{dash.burn[0]?.day} → {dash.burn[13]?.day} · open tasks now {known ? dash.burn[13]?.open : "UNKNOWN"}</p>
          </section>
          <section className="lb-widget"><h3>Velocity</h3>
            <p className="lb-big">UNKNOWN</p>
            <p className="lb-note">No closed sprint baseline yet — velocity is not fabricated from migration history.
              Lead time median {dash.leadMedian != null ? `${dash.leadMedian.toFixed(1)}d` : "UNKNOWN"} ·
              p85 {dash.leadP85 != null ? `${dash.leadP85.toFixed(1)}d` : "UNKNOWN"} (closed stories only).</p>
          </section>
          <section className="lb-widget"><h3>Stories by epic</h3>
            <ul>{epics.map(([k, n]) => <li key={k}>{k}: {known ? n : "UNKNOWN"}</li>)}</ul>
          </section>
          <section className="lb-widget"><h3>Seat load (filter aid — not a lane)</h3>
            <ul>{seats.map((s) => <li key={s}><Who seat={s} /> {known
              ? allStories.filter((x) => x.state !== "Closed" && [...x.tasks, ...x.tests].some((t) => t.state === "open" && t.labels.includes("doing") && agentOf(t) === s)).length
              : "UNKNOWN"} doing</li>)}</ul>
          </section>
        </div>
      </section>

      <section role="tabpanel" id="lb-panel-4" aria-labelledby="lb-tab-4" hidden={tab !== 4}>
        <div className="lb-widgets">
          <section className="lb-widget"><h3>Seat law</h3>
            <p className="lb-note">Seats are agent roles, not human developers. A seat self-assigns by claiming an
              available task. Seat = assignee + filter only — never a swimlane, never the organizer.
              Organization is Epic → Story → Task/test; columns are story state.</p></section>
          <section className="lb-widget"><h3>Card movement</h3>
            <p className="lb-note">Each card has its own status; a task can close on its own. The story card does
              not move to Closed until the story is complete — story closed early with open tasks is held in
              Resolved with ⚠. PRs close tasks, never the story directly.</p></section>
          <section className="lb-widget"><h3>Development &amp; data honesty</h3>
            <p className="lb-note">Development shows PRs referencing the story or its children, with branch, head,
              review and CI where fetched — UNKNOWN where not, never guessed. Epic comes only from the parent
              epic issue. Live from GitHub Issues, refreshed every 10 minutes; snapshot fallback is labelled stale.</p></section>
        </div>
      </section>
    </div>
  );
}
