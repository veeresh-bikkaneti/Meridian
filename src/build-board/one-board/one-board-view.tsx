import { useEffect, useMemo, useState } from "react";
import curated from "./curated.json";
import { counts, freshness, percentDelivered, rankedBacklog, whatsNext, type BoardData, type Story } from "./model";
import { getRaw } from "@/platform/transport/browser-transport";
import "./one-board.css";

const DATA = curated as unknown as BoardData;
type Mode = "po" | "technical";

/**
 * One board (owner 2026-12-29): PO mode default — donut % delivered,
 * denominator sentence, counts, Works today, end goal, What's next.
 * Technical mode: ranked unassigned backlog, agent filter, card detail.
 * Snapshot (curated preload) is primary; live layer overlays open PRs
 * from one pulls-list poll every 5 min while visible.
 */
export function OneBoard() {
  const [mode, setMode] = useState<Mode>(() =>
    typeof location !== "undefined" && location.search.includes("mode=technical") ? "technical" : "po");
  const [filter, setFilter] = useState<string>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [liveAt, setLiveAt] = useState<string | null>(null);
  const [liveFailed, setLiveFailed] = useState(false);
  const [openPrs, setOpenPrs] = useState<number | null>(null);

  useEffect(() => {
    let stop = false;
    const poll = async () => {
      if (document.hidden) return;
      try {
        const r = await getRaw("https://api.github.com/repos/veeresh-bikkaneti/Meridian/pulls?state=open&per_page=50");
        if (r.status < 200 || r.status >= 300) throw new Error(String(r.status));
        const prs = (await r.json) as unknown[];
        if (!stop) { setOpenPrs(prs.length); setLiveAt(new Date().toISOString()); setLiveFailed(false); }
      } catch { if (!stop) setLiveFailed(true); }
    };
    void poll();
    const t = setInterval(poll, 5 * 60 * 1000);
    return () => { stop = true; clearInterval(t); };
  }, []);

  const c = counts(DATA.stories);
  const pct = percentDelivered(DATA);
  const fresh = freshness([
    { name: "curated data", asOf: DATA.asOf },
    { name: "live pull requests", asOf: liveFailed ? null : liveAt },
  ]);
  const owners = useMemo(() => [...new Set(DATA.stories.map((s) => s.owner).filter(Boolean))] as string[], []);
  const visible = DATA.stories.filter((s) => filter === "all" || s.owner === filter || (filter === "unassigned" && !s.owner));
  const circumference = 2 * Math.PI * 54;

  const card = (s: Story, i: number) => (
    <li key={s.id} className="ob-card" style={{ animationDelay: `${Math.min(i, 12) * 60}ms` }}>
      <button type="button" className="ob-card-btn" aria-expanded={openId === s.id}
        onClick={() => setOpenId(openId === s.id ? null : s.id)}>
        <strong>{s.plainTitle}</strong>
        <span className="ob-meta">{s.num ?? s.id} · {s.column} · {s.tasksDone}/{s.tasksTotal} tasks · {s.owner ?? "unassigned backlog"}</span>
      </button>
      {openId === s.id && (
        <div className="ob-detail">
          <p>{s.why}</p>
          <p>Scope: {s.scope}{s.scopeVerified ? "" : " (UNVERIFIED — owner sign-off owed)"} · Rank #{s.rank}</p>
          <p>Pull request: {s.pr ? `#${s.pr}` : "none linked"} · Head: {s.head ?? "—"} · Checks: {s.checks ?? "—"}</p>
          <p>Merged → deployed → live: {s.liveTrace}</p>
          {s.column === "Blocked" && <p>Blocked: {s.blockedReason ?? "reason UNVERIFIED"} · since {s.blockedSince ?? "UNVERIFIED"} · owner {s.owner ?? "unassigned"}</p>}
          <p>Claim: {s.claim ? `${s.claim.seat} until ${s.claim.eta}` : "unclaimed — claim by setting owner, linking a pull request, moving to In progress"}</p>
        </div>
      )}
    </li>
  );

  return (
    <section className="ob" aria-label="Project management board">
      <div className="ob-head">
        <div>
          <h1>Project management board</h1>
          <p className="ob-fresh" role="status">
            Data as of {fresh.oldest ?? "unknown"}
            {fresh.failed.length > 0 ? ` · live layer unavailable: ${fresh.failed.join(", ")} — showing preloaded snapshot` : " · live from the repository"}
            {openPrs !== null ? ` · ${openPrs} open pull requests` : ""}
          </p>
        </div>
        <div role="group" aria-label="Board mode">
          <button type="button" aria-pressed={mode === "po"} onClick={() => setMode("po")}>Product owner</button>
          <button type="button" aria-pressed={mode === "technical"} onClick={() => setMode("technical")}>Technical</button>
        </div>
      </div>

      {mode === "po" ? (
        <>
          <div className="ob-hero">
            <svg className="ob-donut" viewBox="0 0 128 128" role="img"
              aria-label={`${pct.pct}% delivered: ${pct.done} of ${pct.denominator} stories live and verified`}>
              <circle cx="64" cy="64" r="54" className="ob-ring-bg" />
              <circle cx="64" cy="64" r="54" className="ob-ring" transform="rotate(-90 64 64)"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - pct.pct / 100)} />
              <text x="64" y="62" textAnchor="middle" className="ob-pct">{pct.pct}%</text>
              <text x="64" y="82" textAnchor="middle" className="ob-pct-sub">delivered</text>
            </svg>
            <div>
              <p><strong>{pct.pct}% of the way to release.</strong> {pct.done} of {pct.denominator} planned
                stories are live and verified (baseline frozen {DATA.baseline.frozenAt}; counting
                after-launch work too, {pct.withParked}%). Built-but-not-live counts as Must ship, never Done.</p>
              <ul className="ob-counts">
                <li>✓ Done <strong>{c.done}</strong></li>
                <li>▲ Must ship <strong>{c.mustShip}</strong></li>
                <li>◆ Nice polish <strong>{c.nicePolish}</strong></li>
                <li>● After launch <strong>{c.afterLaunch}</strong></li>
                <li><button type="button" onClick={() => { setMode("technical"); setFilter("all"); }}>
                  ⛔ {c.blocked} blocked — see technical</button></li>
              </ul>
              <table className="sr-only"><caption>Delivery counts</caption>
                <tbody><tr><th>Done</th><td>{c.done}</td><th>Must ship</th><td>{c.mustShip}</td>
                <th>Nice polish</th><td>{c.nicePolish}</td><th>After launch</th><td>{c.afterLaunch}</td></tr></tbody>
              </table>
            </div>
          </div>
          <h2>Works today</h2>
          {DATA.worksToday.length === 0
            ? <p>UNVERIFIED — no live-visible evidence recorded yet; nothing is claimed here without proof.</p>
            : <ul>{DATA.worksToday.map((w) => <li key={w.label}>{w.label} <span className="ob-meta">verified {w.evidenceAt}</span></li>)}</ul>}
          <h2>What&apos;s next</h2>
          <ol className="ob-cards">{whatsNext(DATA.stories).map(card)}</ol>
          <details><summary>End goal — ready for learners when:</summary>
            <ul>{DATA.endGoal.map((g) => <li key={g}>{g}</li>)}</ul>
            <p className="ob-meta">{DATA.baseline.note}</p>
          </details>
        </>
      ) : (
        <>
          <label>Agent filter{" "}
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All stories</option>
              <option value="unassigned">Unassigned backlog</option>
              {owners.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
          <h2>Ranked backlog (unassigned is correct)</h2>
          <ol className="ob-cards">{rankedBacklog(visible).map(card)}</ol>
          <h2>All work</h2>
          <ul className="ob-cards">{visible.map(card)}</ul>
        </>
      )}
    </section>
  );
}
