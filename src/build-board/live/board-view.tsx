import { useEffect, useMemo, useRef, useState } from "react";
import {
  STATES, WIP, DOD, buildStories, wipOver, taskColumn, testOutcome,
  agentOf, developmentFor, pullStateLabel, seatRoster, seatMark, claimPool,
  epicGroups, rollup, annotation, storyMatches, visibleKids, nextRadioIndex,
  acceptance, blockedInfo, blockedKids, wipBreaches, driftCheck, ageLabel, traceFor,
  SWIMLANES, swimlaneOf,
  type Story, type DevEntry, type ClaimItem, type Issue,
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
const TABS = ["Backlog", "Story board", "Taskboard", "Claim queue", "Dashboard", "Rules"] as const;
const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "UNKNOWN");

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
function Tags({ issue }: { issue: Issue }) {
  if (!issue.labels.length) return null;
  return <span className="lb-tags">{issue.labels.map((l) => <span key={l} className="lb-tag">{l}</span>)}</span>;
}
function Meta({ issue }: { issue: Issue }) {
  return (
    <p className="lb-meta">
      <span>created {day(issue.createdAt)}</span><span>updated {day(issue.updatedAt)}</span>
      {issue.closedAt && <span>closed {day(issue.closedAt)}</span>}
      <span>milestone {issue.milestone ?? "UNKNOWN"}</span>
      <span>assignee {issue.assignees.length ? issue.assignees.join(", ") : "UNKNOWN"}</span>
    </p>
  );
}
// Development stays one collapsed line until opened, so a story with
// many linked PRs does not explode the card height.
function Development({ dev }: { dev: DevEntry[] }) {
  if (!dev.length)
    return <p className="lb-meta">Development: no linked PR found in fetched PRs (UNKNOWN beyond the fetch bound).</p>;
  const first = dev[0].pull;
  return (
    <details className="lb-dev">
      <summary>Development · {dev.length} PR{dev.length === 1 ? "" : "s"} · latest #{first.number} {pullStateLabel(first)} · review: {first.review} · CI: {first.ci} · <Blackbox value={first.blackbox} /></summary>
      <ul>{dev.slice(0, 10).map(({ pull, closing, via }) => (
        <li key={pull.number}>
          <a href={pull.htmlUrl}>PR #{pull.number}</a> {pull.title} — {pullStateLabel(pull)} · {closing ? "closes" : "references"} {via.map((n) => `#${n}`).join(" ")}
          <br /><span className="lb-owner">{pull.branch} @ {pull.head} · review: {pull.review} · CI: {pull.ci} · updated {day(pull.updatedAt)}{pull.mergedAt ? ` · merged ${day(pull.mergedAt)}` : ""}</span> <Blackbox value={pull.blackbox} />
        </li>))}
        {dev.length > 10 && <li>+{dev.length - 10} more linked PRs</li>}
      </ul>
    </details>
  );
}
function Annotation({ s }: { s: Story }) {
  const a = annotation(s);
  return (
    <span className="lb-anno">
      <span>☑ tasks {a.tasksDone}/{a.tasksTotal} done · {a.tasksDoing} doing</span>
      <span>tests {a.testsPassed} passed{a.testsFailed ? ` · ${a.testsFailed} failed` : ""}{a.testsNotRun ? ` · ${a.testsNotRun} not run` : ""} / {a.testsTotal}</span>
    </span>
  );
}
function Blackbox({ value }: { value: string }) {
  const cls = value.startsWith("PASS") ? "lb-bb-pass" : value.startsWith("FAIL") ? "lb-bb-fail" : "lb-bb-unknown";
  return <span className={`lb-bb ${cls}`}>blackbox: {value}</span>;
}
function Acceptance({ s }: { s: Story }) {
  const ac = acceptance(s.issue.body);
  if (!ac) return <p className="lb-meta">Acceptance criteria: UNKNOWN — issue body not in this data source.</p>;
  if (!ac.total) return <p className="lb-meta">Acceptance criteria: none listed in issue body (no checkbox lines).</p>;
  return (
    <details className="lb-dev">
      <summary>Acceptance criteria · {ac.done}/{ac.total} checked</summary>
      <ul>{ac.items.map((i, n) => <li key={n}>{i.done ? "☑" : "☐"} {i.text}</li>)}</ul>
    </details>
  );
}
function BlockedDetail({ issue }: { issue: Issue }) {
  const b = blockedInfo(issue);
  return <p className="lb-flag">⚠ Blocked — reason: {b.reason} · unblock owner: {b.owner} ·
    blocked since: {b.since} · last updated {b.updatedAgeDays}d ago</p>;
}
function Trace({ dev }: { dev: DevEntry[] }) {
  const t = traceFor(dev);
  return <p className="lb-meta">Trace: {t.mergedCount
    ? `${t.mergedCount} merged PR${t.mergedCount === 1 ? "" : "s"}${t.latestMergedAt ? `, latest merged ${day(t.latestMergedAt)}` : ""}`
    : "no merged PR linked"} · deployed: {t.deployed} · live-visible: {t.liveVisible}</p>;
}
function TaskCard({ t, story, dev }: { t: Issue; story: Story; dev: DevEntry[] }) {
  const state = taskColumn(t);
  const isTest = t.labels.includes("test");
  const prEntry = dev.find((d) => d.via.includes(t.number));
  const pr = prEntry?.pull;
  return (
    <article className={`lb-task lb-task-${state.replace(" ", "").toLowerCase()}`} data-testid="task-card">
      <div className="lb-taskhead">
        <span className={`lb-type ${isTest ? "lb-type-test" : "lb-type-task"}`}>{isTest ? "Test" : "Task"}</span>
        <span className={`lb-pill lb-pill-${state.replace(" ", "").toLowerCase()}`}>{state}</span>
        {isTest && <span className="lb-pill lb-pill-outcome">{testOutcome(t)}</span>}
        {t.labels.includes("blocked") && <span className="lb-flag">⚠ Blocked</span>}
      </div>
      <h4><span className="lb-id">#{t.number}</span> <a href={t.htmlUrl}>{t.title}</a></h4>
      <p className="lb-meta"><span>under #{story.issue.number} {story.issue.title}</span><Who seat={agentOf(t)} /></p>
      {t.labels.includes("blocked") && t.state === "open" && <BlockedDetail issue={t} />}
      <Meta issue={t} />
      <Tags issue={t} />
      <p className="lb-meta">{pr
        ? <span>PR <a href={pr.htmlUrl}>#{pr.number}</a> {pullStateLabel(pr)} @ {pr.head} · {prEntry?.closing ? "closes" : "references"} #{t.number} · review: {pr.review} · CI: {pr.ci} <Blackbox value={pr.blackbox} /></span>
        : <span>PR: UNKNOWN — none linked in fetched PRs</span>}</p>
    </article>
  );
}
function StoryFlags({ s }: { s: Story }) {
  const kids = [...s.tasks, ...s.tests];
  return (<>
    {s.flagged && <p className="lb-flag">⚠ Invalid close — {kids.length ? "closed with open tasks" : "closed with no tasks"}; flagged, not Resolved</p>}
    {s.issue.labels.includes("blocked") && s.state !== "Closed" && <BlockedDetail issue={s.issue} />}
    {blockedKids(s).map((k) => <p key={k.number} className="lb-flag">⚠ Blocked child #{k.number} {k.title}</p>)}
    {s.expedite && <p className="lb-flag">P0 expedite</p>}
  </>);
}
function StoryCard({ s, dev, rank }: { s: Story; dev: DevEntry[]; rank?: number }) {
  return (
    <article className="lb-story" data-testid="story-card">
      <div className="lb-taskhead">
        <span className="lb-type lb-type-story">Story</span>
        <span className={`lb-pill lb-pill-${s.state.toLowerCase()}`}>{s.state}</span>
        {rank != null && <span className="lb-rank">rank #{rank}{s.expedite ? " · P0" : ""}</span>}
        <Who seat={s.agent} />
      </div>
      <h3><span className="lb-id">#{s.issue.number}</span> {s.issue.title}</h3>
      <p className="lb-meta">{s.epic ? `Epic: ${s.epic.title} (#${s.epic.number})` : "Epic: UNKNOWN"} · lane {s.lane}</p>
      <StoryFlags s={s} />
      <p className="lb-meta"><Annotation s={s} /></p>
      <Meta issue={s.issue} />
      <Tags issue={s.issue} />
      <Acceptance s={s} />
      <Trace dev={dev} />
      <Development dev={dev} />
      <p className="lb-meta"><a href={s.issue.htmlUrl}>Open #{s.issue.number}</a></p>
    </article>
  );
}

export interface SharedBoard {
  snap: Snapshot | null;
  mode: "loading" | "live" | "snapshot" | "unknown";
  note: string;
}

/**
 * Tech view. Read-only. When the one-board shell at /board supplies
 * shared data, this view renders from that single fetch (Product and
 * Tech totals cannot diverge, no extra GitHub calls); standalone it
 * fetches the same way itself.
 */
export function LiveBoard({ shared }: { shared?: SharedBoard } = {}) {
  const [tab, setTab] = useState(0);
  const [ownSnap, setSnap] = useState<Snapshot | null>(null);
  const [ownMode, setMode] = useState<"loading" | "live" | "snapshot" | "unknown">("loading");
  const snap = shared ? shared.snap : ownSnap;
  const mode = shared ? shared.mode : ownMode;
  const [seat, setSeat] = useState("All");
  const [laneFilter, setLaneFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [showAllDone, setShowAllDone] = useState(false);
  const [epicFilter, setEpicFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [claimed, setClaimed] = useState<Record<number, string>>({});
  const [log, setLog] = useState<string[]>([]);
  const [now, setNow] = useState(Date.now());
  // Backlog starts collapsed, like a backlog: epics only, expand one
  // level at a time or per epic/story.
  const [openEpics, setOpenEpics] = useState<Set<string>>(() =>
    shared?.snap ? new Set(epicGroups(buildStories(shared.snap.issues)).map((g) => g.key)) : new Set());
  const [openStories, setOpenStories] = useState<Set<number>>(new Set());
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const seatRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (shared) return;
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
  const seatOptions = useMemo(() => ["All", ...seats], [seats]);
  const pool = useMemo(() => claimPool(allStories), [allStories]);
  const epics = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of allStories) {
      const k = s.epic ? `#${s.epic.number} ${s.epic.title}` : "UNKNOWN";
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m].sort((a, b) => a[0].localeCompare(b[0]));
  }, [allStories]);
  // Seat/search filtering keeps parents: a matching task keeps its
  // story (and therefore its epic) visible.
  const stories = useMemo(() => allStories.filter((s) =>
    storyMatches(s, seat, query) &&
    (laneFilter === "All" || s.lane === laneFilter) &&
    (priorityFilter === "All" || (priorityFilter === "P0" ? s.expedite : !s.expedite)) &&
    (epicFilter === "All" || (s.epic ? `#${s.epic.number} ${s.epic.title}` : "UNKNOWN") === epicFilter)),
  [allStories, seat, epicFilter, query, laneFilter, priorityFilter]);
  const groups = useMemo(() => epicGroups(stories), [stories]);
  const devOf = useMemo(() => {
    const m = new Map<number, DevEntry[]>();
    if (snap) for (const s of allStories) m.set(s.issue.number, developmentFor(s, snap.pulls));
    return m;
  }, [allStories, snap]);
  const dash = useMemo(() => dashboard(allStories), [allStories]);
  const known = mode === "live" || mode === "snapshot";
  const ageMin = snap ? Math.round((now - Date.parse(snap.fetchedAt)) / 60000) : null;
  const openPulls = snap ? snap.pulls.filter((p) => p.state === "open").length : null;
  const claimSeat = seat === "All" ? "" : seat;
  // Rank is the backlog order (P0 first, then issue number) over ALL
  // stories, so filtering never renumbers the backlog.
  const rankOf = useMemo(() => new Map(allStories.map((s, i) => [s.issue.number, i + 1])), [allStories]);
  const breaches = useMemo(() => wipBreaches(allStories), [allStories]);
  const drift = useMemo(() => (snap ? driftCheck(snap.issues, snap.pulls) : []), [snap]);

  const onTabKey = (e: React.KeyboardEvent) => {
    let n: number | null = null;
    if (e.key === "ArrowRight") n = (tab + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (tab + TABS.length - 1) % TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    if (n != null) { e.preventDefault(); setTab(n); tabRefs.current[n]?.focus(); }
  };
  const onSeatKey = (e: React.KeyboardEvent) => {
    const cur = seatOptions.indexOf(seat);
    const n = nextRadioIndex(cur < 0 ? 0 : cur, e.key, seatOptions.length);
    if (n != null) {
      e.preventDefault();
      setSeat(seatOptions[n]);
      seatRefs.current[n]?.focus();
    }
  };
  const seededOpen = useRef(false);
  useEffect(() => {
    if (!seededOpen.current && groups.length) {
      seededOpen.current = true;
      setOpenEpics(new Set(groups.map((g) => g.key)));
    }
  }, [groups]);
  const expandTo = (level: number) => {
    setOpenEpics(level >= 1 ? new Set(groups.map((g) => g.key)) : new Set());
    setOpenStories(level >= 2 ? new Set(stories.map((s) => s.issue.number)) : new Set());
  };
  const toggleEpic = (key: string) => setOpenEpics((prev) => {
    const n = new Set(prev);
    if (n.has(key)) n.delete(key); else n.add(key);
    return n;
  });
  const toggleStory = (num: number) => setOpenStories((prev) => {
    const n = new Set(prev);
    if (n.has(num)) n.delete(num); else n.add(num);
    return n;
  });
  const claim = (item: ClaimItem) => {
    if (!claimSeat) { setNote("Pick your seat in the toolbar first, then claim."); return; }
    setClaimed((c) => ({ ...c, [item.task.number]: claimSeat }));
    setLog((l) => [`${claimSeat} claimed #${item.task.number} (preview on this page only) — durable claim is the doing + agent: ${claimSeat} labels on GitHub`, ...l]);
  };
  const release = (item: ClaimItem) => {
    setClaimed((c) => { const n = { ...c }; delete n[item.task.number]; return n; });
    setLog((l) => [`released preview claim on #${item.task.number} (this page only)`, ...l]);
  };
  const claimCard = (item: ClaimItem, state: "avail" | "doing" | "blocked") => (
    <article key={item.task.number} className="lb-qcard" data-testid="claim-card">
      <p className="lb-meta">#{item.task.number} · {item.kind} · under #{item.story.issue.number} {item.story.issue.title}
        {item.story.epic ? ` · ${item.story.epic.title}` : " · Epic UNKNOWN"}</p>
      <h3>{item.task.title}</h3>
      <p className="lb-meta">Assigned: <Who seat={agentOf(item.task)} /></p>
      {state === "blocked" && <BlockedDetail issue={item.task} />}
      <Meta issue={item.task} />
      <Tags issue={item.task} />
      {claimed[item.task.number]
        ? <><p className="lb-ok">Preview-claimed by {claimed[item.task.number]} on this page only — not durable until labelled doing + agent: {claimed[item.task.number]} on GitHub.</p>
            <button type="button" className="lb-btn" onClick={() => release(item)}>Release preview</button></>
        : state === "avail"
          ? <button type="button" className="lb-btn lb-primary" disabled={!claimSeat} onClick={() => claim(item)}>
              {claimSeat ? `Preview claim as ${claimSeat}` : "Pick a seat to claim"}</button>
          : <p className="lb-flag">{state === "doing" ? "Already doing — not claimable" : "Blocked — not claimable"}</p>}
      {" "}<a href={item.task.htmlUrl}>Open on GitHub</a>
    </article>
  );
  const unknownPanel = (
    <p className="lb-warn" role="alert">{mode === "loading"
      ? "Loading — counts UNKNOWN until live or snapshot data arrives."
      : "UNKNOWN — live fetch and snapshot both failed; board unavailable, not empty."}</p>
  );

  return (
    <div className="lb">
      <div className="lb-head">
        <h1>Stories board</h1>
        <div className="lb-tabrow">
          <div className="lb-tablist" role="tablist" aria-label="Board views" onKeyDown={onTabKey}>
            {TABS.map((t, i) => (
              <button key={t} className="lb-tab" role="tab" id={`lb-tab-${i}`} aria-controls={`lb-panel-${i}`}
                aria-selected={tab === i} tabIndex={tab === i ? 0 : -1}
                ref={(el) => { tabRefs.current[i] = el; }} onClick={() => setTab(i)}>{t}</button>
            ))}
          </div>
          <label className="lb-search">Search <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="# or title" /></label>
        </div>
        <details className="lb-how"><summary>How this board works</summary>
          <p className="lb-sub">Epic grandfather → Story child card → Task/test sub-card. Seats are agent roles that
            self-claim available tasks; a seat is assignee + filter only, never a swimlane. Stories start
            expanded so tickets are visible; collapse any epic.</p></details>
      </div>

      <section className="lb-strip" aria-label="Board summary">
        <span>{mode === "live" ? `● Live · fetched ${snap?.fetchedAt.slice(11, 16)} UTC`
          : mode === "snapshot" ? `◐ Saved list · ${ageMin}m old` : mode === "unknown" ? "⚠ UNKNOWN" : "… loading"}</span>
        <span>{known ? `${dash.closed} of ${dash.total} counted stories delivered · ${dash.remaining} stories still open` : "UNKNOWN delivered/remaining"}</span>
        <span>{known ? `Finished ${dash.byState.Closed ?? 0} · Being built ${dash.byState.Active ?? 0} · Being checked ${(dash.byState.Resolved ?? 0) + (dash.byState.QA ?? 0)} · Not started ${dash.byState.New ?? 0} stories` : ""}</span>
        <details className="lb-details"><summary>Details</summary>
          <p>Claim pool {known ? pool.avail.length : "UNKNOWN"} tasks available · {known ? pool.doing.length : "UNKNOWN"} tasks doing · {known ? pool.blocked.length : "UNKNOWN"} tasks blocked ·
            Open PRs {openPulls ?? "UNKNOWN"} · {known && snap
              ? `query proof: ${snap.issues.length} issues · ${snap.pulls.length} PRs · enriched ${snap.enriched ?? "UNKNOWN"}${snap.enrichCap ? `/${snap.enrichCap} cap` : ""} · fetched ${snap.fetchedAt}`
              : "query proof: UNKNOWN"}</p>
        </details>
      </section>
      {(shared?.note || note || known) && (
        <div className="lb-banner" role="status">
          {(shared?.note || note) && <p>{shared?.note}{shared?.note && note ? " · " : ""}{note}</p>}
          {mode === "snapshot" && snap && ageMin != null && ageMin > 10 &&
            <p>⚠ Stale — saved list is {ageLabel(snap.fetchedAt, now)} old (fetched {snap.fetchedAt});
              work merged or closed after that is invisible here. Live data unavailable.</p>}
          <p>Envirothon FW-11 is counted: story #982 with tasks #983–#989 is in the delivery total above. Not counted yet: TD-25 has no <code>story</code> issue, so it stays outside the total until Veeresh decides create-or-retire. Showing {stories.length} of {allStories.length} stories.</p>
          {known && breaches.length > 0 &&
            <p>⚠ WIP breach (unfiltered totals):{" "}
              {breaches.map((b) => `${b.state} ${b.count}/${b.limit} stories (+${b.over} over)`).join(" · ")}.
              Flag only: WIP enforcement policy is an owner decision.</p>}
          {known && drift.length > 0 &&
            <p>⚠ Drift inside this data ({drift.length} items):{" "}
              {drift.slice(0, 8).map((d) => `PR #${d.pull} ${d.kind} #${d.issue}`).join(" · ")}
              {drift.length > 8 ? ` · +${drift.length - 8} more` : ""}</p>}
        </div>
      )}

      <section className="lb-toolbar" aria-label="Board toolbar">
        <div className="lb-toolrow">
          <span className="lb-toollabel">Seat</span>
          <div className="lb-seats" role="radiogroup" aria-label="Filter by seat" onKeyDown={onSeatKey}>
            {seatOptions.map((s, i) => (
              <button key={s} type="button" role="radio" aria-checked={seat === s}
                tabIndex={seat === s ? 0 : -1}
                ref={(el) => { seatRefs.current[i] = el; }}
                className={`lb-seat${seat === s ? " lb-on" : ""}`} onClick={() => setSeat(s)}>
                {s !== "All" && <Avatar seat={s} size={24} />}<span><b>{s === "All" ? "All seats" : s}</b></span>
              </button>
            ))}
          </div>
        </div>
        <details className="lb-filters"><summary>More filters — epic, kind, priority</summary>
        <div className="lb-toolrow" role="group" aria-label="Filter by epic">
          <span className="lb-toollabel">Epic</span>
          {[["All", allStories.length] as [string, number], ...epics].map(([k, n]) => (
            <button key={k} type="button" className="lb-chip" aria-pressed={epicFilter === k}
              onClick={() => setEpicFilter(k)}>{k === "All" ? "All epics" : k} ({known ? `${n} stories` : "UNKNOWN"})</button>
          ))}
        </div>
        <div className="lb-toolrow">
          <label>Kind{" "}
            <select value={laneFilter} onChange={(e) => setLaneFilter(e.target.value)}>
              <option value="All">All kinds</option>
              {["Game", "Journal", "Platform", "Debt", "Docs", "UNKNOWN"].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label>Priority{" "}
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="All">All priorities</option>
              <option value="P0">P0 expedite</option>
              <option value="standard">Standard</option>
            </select>
          </label>
          <span className="lb-note">Showing {stories.length} of {allStories.length} stories</span>
        </div>
        <p className="lb-note">One seat control: it filters the board (parents stay visible) and names who claims
          in the claim queue. Durable claim = <code>doing</code> + <code>agent: &lt;seat&gt;</code> labels on
          GitHub; claiming on this page is a preview only and evaporates on reload.</p>
        </details>
      </section>

      <section role="tabpanel" id="lb-panel-0" aria-labelledby="lb-tab-0" hidden={tab !== 0}>
        {!known ? unknownPanel : (<>
          <div className="lb-toolrow" role="group" aria-label="Expand backlog">
            <span className="lb-toollabel">Expand to</span>
            <button type="button" className="lb-chip" onClick={() => expandTo(0)}>Epics</button>
            <button type="button" className="lb-chip" onClick={() => expandTo(1)}>Stories</button>
            <button type="button" className="lb-chip" onClick={() => expandTo(2)}>Tasks</button>
            <button type="button" className="lb-chip" onClick={() => expandTo(0)}>Collapse all</button>
          </div>
          {groups.map((g) => {
            const r = rollup(g.stories);
            const open = openEpics.has(g.key);
            return (
              <div key={g.key} className="lb-epic" data-testid="epic-group">
                <button type="button" className="lb-epichead-btn" aria-expanded={open}
                  onClick={() => toggleEpic(g.key)}>
                  <span className="lb-chev" aria-hidden="true">{open ? "▾" : "▸"}</span>
                  <span className="lb-type lb-type-epic">Epic</span>
                  <span className="lb-epictitle">{g.epic ? `#${g.epic.number} ${g.epic.title}` : "Epic UNKNOWN"}</span>
                  <span className="lb-roll">{r.storiesClosed}/{r.stories} stories finished
                    {STATES.filter((st) => r.byState[st] > 0).map((st) => ` · ${st} ${r.byState[st]} stories`).join("")}</span>
                  <span className="lb-barwrap">
                    <span className="lb-bar lb-bar-inline" role="progressbar" aria-label="Epic tasks done"
                      aria-valuenow={r.tasks ? Math.round((r.tasksDone / r.tasks) * 100) : 0} aria-valuemin={0} aria-valuemax={100}>
                      <i style={{ width: `${r.tasks ? (r.tasksDone / r.tasks) * 100 : 0}%` }} />
                    </span>
                    <span className="lb-roll">tasks {r.tasksDone}/{r.tasks} ({r.tasks ? Math.round((r.tasksDone / r.tasks) * 100) : 0}%)</span>
                  </span>
                </button>
                {open && (
                  <div className="lb-epicstories">
                    {g.stories.map((s) => {
                      const sOpen = openStories.has(s.issue.number);
                      const kids = visibleKids(s, seat, query);
                      const dev = devOf.get(s.issue.number) ?? [];
                      return (
                        <div key={s.issue.number} className="lb-storyrow" data-testid="story-row">
                          <button type="button" className="lb-storyhead-btn" aria-expanded={sOpen}
                            onClick={() => toggleStory(s.issue.number)}>
                            <span className="lb-chev" aria-hidden="true">{sOpen ? "▾" : "▸"}</span>
                            <span className="lb-type lb-type-story">Story</span>
                            <span className="lb-rank">#{rankOf.get(s.issue.number)}{s.expedite ? " P0" : ""}</span>
                            <span className="lb-storytitle">#{s.issue.number} {s.issue.title}</span>
                            {blockedKids(s).length > 0 && <span className="lb-flag">⚠ {blockedKids(s).length} blocked</span>}
                            <Annotation s={s} />
                            <Who seat={s.agent} />
                            <span className={`lb-pill lb-pill-${s.state.toLowerCase()}`}>{s.state}</span>
                            {s.flagged && <span className="lb-flag">⚠ invalid close</span>}
                          </button>
                          {sOpen && (
                            <div className="lb-storybody">
                              <p className="lb-meta"><span>lane {s.lane}</span><span>state {s.state}</span></p>
                              <StoryFlags s={s} />
                              <Meta issue={s.issue} />
                              <Tags issue={s.issue} />
                              <Acceptance s={s} />
                              <Trace dev={dev} />
                              <Development dev={dev} />
                              <p className="lb-meta"><a href={s.issue.htmlUrl}>Open #{s.issue.number} on GitHub</a></p>
                              <div className="lb-taskgrid">
                                {kids.map((t) => <TaskCard key={t.number} t={t} story={s} dev={dev} />)}
                                {!kids.length && <p className="lb-empty">No tasks match — story kept visible as parent.</p>}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {!groups.length && <p className="lb-empty">No stories match the current filter.</p>}
        </>)}
      </section>

      <section role="tabpanel" id="lb-panel-1" aria-labelledby="lb-tab-1" hidden={tab !== 1}>
        {!known ? unknownPanel : (
          <div className="lb-scroll">
            {SWIMLANES.map((lane) => (
              <div key={lane.key} className="lb-swimlane" data-swimlane={lane.key}>
                <h3 className="lb-swimhead">{lane.label}</h3>
                <div className="lb-board">
                  {STATES.map((state) => {
                    const col = stories.filter((s) => s.state === state && swimlaneOf(s) === lane.key);
                    const total = allStories.filter((s) => s.state === state).length;
                    return (
                      <div key={state} className="lb-col">
                        <div className="lb-colhead"><span>{state}</span>
                          <span className={wipOver(state, total) ? "lb-over" : "lb-wip"}>
                            {col.length}/{total}{WIP[state] != null ? ` · WIP ${WIP[state]}` : ""}</span></div>
                        <p className="lb-dod">{DOD[state]}</p>
                        {(state === "Closed" && !showAllDone ? col.slice(0, 10) : col).map((s) => <StoryCard key={s.issue.number} s={s} dev={devOf.get(s.issue.number) ?? []} rank={rankOf.get(s.issue.number)} />)}
                        {state === "Closed" && col.length > 10 && (
                          <button type="button" className="lb-chip" aria-expanded={showAllDone}
                            onClick={() => setShowAllDone(!showAllDone)}>
                            {showAllDone ? "Show fewer" : `Show all ${col.length} done`}
                          </button>)}
                        {!col.length && <p className="lb-empty">No stories</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section role="tabpanel" id="lb-panel-2" aria-labelledby="lb-tab-2" hidden={tab !== 2}>
        {!known ? unknownPanel : (
          <div className="lb-scroll"><div className="lb-taskboard">
            {["To do", "Doing", "Done"].map((col) => {
              const items = stories.flatMap((s) =>
                visibleKids(s, seat, query)
                  .filter((t) => taskColumn(t) === col)
                  .map((t) => ({ t, s })));
              return (
                <div key={col} className="lb-col">
                  <div className="lb-colhead"><span>{col}</span><span className="lb-wip">{items.length}</span></div>
                  {items.map(({ t, s }) => (
                    <TaskCard key={t.number} t={t} story={s} dev={devOf.get(s.issue.number) ?? []} />
                  ))}
                  {!items.length && <p className="lb-empty">No tasks</p>}
                </div>
              );
            })}
          </div></div>
        )}
      </section>

      <section role="tabpanel" id="lb-panel-3" aria-labelledby="lb-tab-3" hidden={tab !== 3}>
        <p className="lb-note">Durable claim definition: a task is claimed when it carries the <code>doing</code> and
          <code> agent: &lt;seat&gt;</code> labels on GitHub. This page has no write-back — preview claims below
          evaporate on reload and do not reserve work. {claimSeat
            ? <>Claiming as <b>{claimSeat}</b> (toolbar seat).</>
            : <>Pick a seat in the toolbar to preview a claim.</>}</p>
        <h2 className="lb-sec">Available to claim ({known ? pool.avail.length : "UNKNOWN"})</h2>
        <div className="lb-queue">{pool.avail.map((i) => claimCard(i, "avail"))}</div>
        <h2 className="lb-sec">Doing — already claimed ({known ? pool.doing.length : "UNKNOWN"})</h2>
        <div className="lb-queue">{pool.doing.map((i) => claimCard(i, "doing"))}</div>
        <h2 className="lb-sec">Blocked — not claimable ({known ? pool.blocked.length : "UNKNOWN"})</h2>
        <div className="lb-queue">{pool.blocked.map((i) => claimCard(i, "blocked"))}</div>
        {log.length > 0 && <div className="lb-log"><h3>Claim log (preview, this page only)</h3>
          <ul>{log.map((l, i) => <li key={i}>{l}</li>)}</ul></div>}
      </section>

      <section role="tabpanel" id="lb-panel-4" aria-labelledby="lb-tab-4" hidden={tab !== 4}>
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
          <section className="lb-widget"><h3>Cumulative flow — stories</h3>
            <svg viewBox="0 0 280 80" className="lb-chart" role="img" aria-label="Cumulative flow, stories open and done, last 14 days">
              {(() => {
                const max = Math.max(1, ...dash.cfd.map((b) => b.open + b.done));
                const line = (pick: (b: { open: number; done: number }) => number) =>
                  dash.cfd.map((b, i) => `${(i / 13) * 270 + 5},${75 - (pick(b) / max) * 65}`).join(" ");
                return (<>
                  <polyline points={line((b) => b.open + b.done)} fill="none" strokeWidth="2.5" />
                  <polyline points={line((b) => b.done)} fill="none" strokeWidth="2.5" strokeDasharray="5 4" />
                </>);
              })()}
            </svg>
            <p className="lb-note">Solid: stories created · dashed: stories done (valid closes only). Derived from
              created/closed timestamps — no persisted state history exists, so in-flight states are UNKNOWN.</p>
          </section>
          <section className="lb-widget"><h3>Flow baseline (14 days)</h3>
            <ul>
              <li>WIP by state: {known ? STATES.map((st) => `${st} ${dash.byState[st]}`).join(" · ") : "UNKNOWN"}</li>
              <li>Throughput: {known ? `${dash.throughput.stories} stories · ${dash.throughput.tasks} tasks closed` : "UNKNOWN"}</li>
              <li>Blocked open: {known ? dash.blockedOpen : "UNKNOWN"}</li>
              <li>Sprint: UNKNOWN — no sprint boundary in this data; sprint policy is an owner decision.</li>
            </ul></section>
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

      <section role="tabpanel" id="lb-panel-5" aria-labelledby="lb-tab-5" hidden={tab !== 5}>
        <div className="lb-widgets">
          <section className="lb-widget"><h3>Seat law</h3>
            <p className="lb-note">Seats are agent roles, not human developers. A seat self-assigns by claiming an
              available task. Seat = assignee + filter only — never a swimlane, never the organizer.
              Organization is Epic → Story → Task/test; columns are story state.</p></section>
          <section className="lb-widget"><h3>State semantics</h3>
            <p className="lb-note">Active means a task is doing right now — nothing else. Resolved means every
              task is closed and the story awaits QA pickup. QA means a test is doing, or every test
              passed and acceptance is pending; the story stays open until accepted and closed.
              A story closed early is Closed with an invalid flag, never Resolved or QA. Tasks are To do / Doing / Done.
              Columns are workflow states with a WIP limit per column; swimlanes are service class — Expedite, then Standard.</p></section>
          <section className="lb-widget"><h3>Claim</h3>
            <p className="lb-note">Durable claim = <code>doing</code> + <code>agent: &lt;seat&gt;</code> labels on
              GitHub. This page cannot write back, so in-page claims are previews that evaporate on reload.</p></section>
          <section className="lb-widget"><h3>Owner decisions — not invented here</h3>
            <ul>
              <li>WIP enforcement: limits flag breaches; what happens over the limit is undecided.</li>
              <li>Sprint boundary and velocity baseline: no sprint in this data.</li>
              <li>Drag-and-drop and claim persistence: no write-back exists; claims stay preview.</li>
              <li>Feature level between Epic and Story: hierarchy stays Epic → Story → Task until ruled.</li>
            </ul></section>
          <section className="lb-widget"><h3>Development &amp; data honesty</h3>
            <p className="lb-note">Development shows PRs referencing the story or its children, with title, branch,
              head, review and CI where fetched — UNKNOWN where not, never guessed. A review verdict only counts
              for the exact head it names; a verdict bound to an older head reads UNKNOWN. Epic comes only from
              the parent epic issue. Live from GitHub Issues, refreshed every 10 minutes; snapshot fallback is
              labelled stale.</p></section>
        </div>
      </section>
    </div>
  );
}
