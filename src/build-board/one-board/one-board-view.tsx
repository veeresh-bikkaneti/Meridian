import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildStories, type Story } from "../live/board-rules";
import { fetchBoard, parseSnapshot, RateLimitError, type Snapshot } from "../live/board-github";
import { LiveBoard, type SharedBoard } from "../live/board-view";
import { delivery, plainTitleFor, type Delivery, type PlainOverlay } from "./delivery";
import overlayJson from "./plain-overlay.json";
import { getRaw } from "@/platform/transport/browser-transport";
import "./one-board.css";

const OVERLAY = overlayJson as PlainOverlay;

async function getJson(url: string) {
  const r = await getRaw(url);
  if (r.status === 429 || (r.status === 403 && JSON.stringify(r.json ?? "").toLowerCase().includes("rate limit")))
    throw new RateLimitError("hourly limit");
  if (r.status < 200 || r.status >= 300) throw new Error(`fetch ${r.status}`);
  return r.json;
}

interface OneBoardData extends SharedBoard {
  stories: Story[];
  counts: Delivery | null;
}

export const Ctx = createContext<OneBoardData>({
  snap: null, mode: "loading", note: "", stories: [], counts: null,
});

/**
 * One fetch for both views (approved plan as amended): the existing
 * live board feed, shared — Product and Tech compute from the same
 * stories so their totals cannot disagree, and the public page makes
 * no extra calls beyond that feed. Snapshot is a labelled fallback,
 * never summed with live; both failing means counts are unknown,
 * never zero.
 */
export function OneBoardProvider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [mode, setMode] = useState<SharedBoard["mode"]>("loading");
  const [note, setNote] = useState("");

  useEffect(() => {
    let dead = false;
    let busy = false;
    const load = async () => {
      if (busy) return;
      busy = true;
      try {
        try {
          const d = await fetchBoard(getJson);
          if (!dead) { setSnap(d); setMode("live"); setNote(""); }
        } catch (e) {
          try {
            const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/";
            const d = parseSnapshot(await getJson(`${base}board-snapshot.json`));
            if (!dead) {
              setSnap(d); setMode("snapshot");
              setNote(e instanceof RateLimitError
                ? `Hourly limit reached; showing the saved list from ${d.fetchedAt}`
                : `Live fetch failed; showing the saved list from ${d.fetchedAt}`);
            }
          } catch {
            if (!dead) { setMode("unknown"); setNote("Counts are unknown right now, not zero."); }
          }
        }
      } finally { busy = false; }
    };
    void load();
    const id = setInterval(load, 600000);
    return () => { dead = true; clearInterval(id); };
  }, []);

  const value = useMemo<OneBoardData>(() => {
    const stories = snap ? buildStories(snap.issues) : [];
    return { snap, mode, note, stories, counts: snap ? delivery(stories, snap.pulls) : null };
  }, [snap, mode, note]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function OneBoardSwitch({ mode, onPick }: {
  mode: "product" | "tech";
  onPick: (m: "product" | "tech") => void;
}) {
  return (
    <div className="ob-switch" role="group" aria-label="Board view">
      <button type="button" aria-pressed={mode === "product"} onClick={() => onPick("product")}>Product</button>
      <button type="button" aria-pressed={mode === "tech"} onClick={() => onPick("tech")}>Tech</button>
    </div>
  );
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "date not checked yet");
const plain = (s: Story) => plainTitleFor(s, OVERLAY);
const ageDays = (iso: string) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 864e5));

/** Product sections above What's Coming: progress, works, milestones, next. */
export function ProductTop() {
  const { mode, note, snap, counts } = useContext(Ctx);
  if (!counts) {
    return (
      <section className="ob" aria-label="How the project is going">
        <h2>How the project is going</h2>
        <p role="status">{mode === "loading"
          ? "Loading how the project is going…"
          : "We could not check the latest list just now — the counts are not known yet, never guessed."}</p>
      </section>
    );
  }
  const c = counts;
  const circumference = 2 * Math.PI * 54;
  const checking = c.partition.resolved + c.partition.qa;
  const tiles: [string, number, string][] = [
    ["Finished", c.delivered, "ob-seg-done"], ["Being built", c.inProgress.length, "ob-seg-build"],
    ["Being checked", checking, "ob-seg-check"], ["Not started", c.partition.fresh, "ob-seg-new"],
  ];
  const seg = (n: number) => `${c.total ? (n / c.total) * 100 : 0}%`;
  return (
    <section className="ob" aria-label="How the project is going">
      <h2>How the project is going</h2>
      <div className="ob-hero">
        {c.percent !== null ? (
          <svg className="ob-donut" viewBox="0 0 128 128" role="img"
            aria-label={`${c.percent}% delivered: ${c.delivered} of ${c.total} planned pieces of work finished`}>
            <circle cx="64" cy="64" r="54" className="ob-ring-bg" />
            <circle cx="64" cy="64" r="54" className="ob-ring" transform="rotate(-90 64 64)"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - c.percent / 100)} />
            <text x="64" y="62" textAnchor="middle" className="ob-pct">{c.percent}%</text>
            <text x="64" y="82" textAnchor="middle" className="ob-pct-sub">delivered</text>
          </svg>
        ) : null}
        <div className="ob-hero-main">
          <p className="ob-hero-line"><strong>{c.delivered} of {c.total} counted stories delivered</strong>
            <span>{c.remaining} stories still open</span>
            {mode === "snapshot" && snap ? (
              <span className="ob-fresh ob-fresh-stale" role="note">Saved list · {day(snap.fetchedAt)} · live check pending</span>
            ) : note ? <span className="ob-fresh" role="note">{note}</span>
            : <span className="ob-fresh" role="note">Live list{snap ? ` · ${day(snap.fetchedAt)}` : ""}</span>}
          </p>
          <p className="ob-excluded">The Envirothon station work is counted in this
            total. Not in this count yet: one cleanup piece has no counted story
            yet, so this percent does not cover it.</p>
          <div className="ob-goal">
            <strong>Ready for learners when:</strong>
            <ul>
              <li>Every subject is playable in each age band</li>
              <li>Shared-device reset works, so the next player starts fresh</li>
              <li>The accessibility pass is done</li>
              <li>Lesson media is complete</li>
            </ul>
          </div>
          <ul className="ob-tiles">
            {tiles.map(([label, n, dot]) => (
              <li key={label}><strong>{n}</strong>
                <span><i className={`ob-dot ${dot}`} aria-hidden="true" />{label} · stories</span></li>
            ))}
          </ul>
          <div className="ob-segbar" role="img"
            aria-label={`Finished ${c.delivered}, being built ${c.inProgress.length}, being checked ${checking}, not started ${c.partition.fresh}, of ${c.total}`}>
            <i className="ob-seg-done" style={{ width: seg(c.delivered) }} />
            <i className="ob-seg-build" style={{ width: seg(c.inProgress.length) }} />
            <i className="ob-seg-check" style={{ width: seg(checking) }} />
            <i className="ob-seg-new" style={{ width: seg(c.partition.fresh) }} />
          </div>
          <p className="ob-legend">Bar, left to right: Finished {c.delivered} · Being built{" "}
            {c.inProgress.length} · Being checked {checking} · Not started {c.partition.fresh} stories.</p>
          {c.blocked > 0 ? (
            <details className="ob-stuckbox">
              <summary>{c.blocked} {c.blocked === 1 ? "story is" : "stories are"} stuck — see which and how long</summary>
              <ul className="ob-stucklist">
                {c.stuckStories.map((st) => (
                  <li key={st.issue.number}><strong>{plain(st)}</strong>
                    <span>last updated {ageDays(st.issue.updatedAt)}d ago · 1 story,
                      counted inside the groups above, not added twice</span></li>
                ))}
              </ul>
            </details>
          ) : null}
          <details className="ob-how">
            <summary>How this is counted</summary>
            <p>Every planned piece of work on the list counts, finished or not — when new
              work is added, the total grows and the percent can go down. Smaller steps
              inside the work: {c.tasksDone} of {c.tasksTotal} done.
              {c.builtNotLive > 0
                ? ` ${c.builtNotLive} built but not yet accepted, inside the still-open total.`
                : ""}</p>
          </details>
        </div>
      </div>

      <h3 className="ob-sec">Works today <span>{c.worksToday.length}</span></h3>
      {c.worksToday.length === 0
        ? <p>Nothing is claimed here without proof — no finished work is on the list yet.</p>
        : (
          <ul className="ob-rows">
            {c.worksToday.map((s) => (
              <li key={s.issue.number}>
                <strong>{plain(s)}</strong>
                <span className="ob-meta">finished {day(s.issue.closedAt)}</span>
              </li>
            ))}
          </ul>
        )}


      <h3 className="ob-sec">Milestones reached <span>{c.worksToday.length}</span></h3>
      {c.worksToday.length === 0
        ? <p>No milestones reached yet — the first finished piece will appear here with its date.</p>
        : (
          <ol className="ob-rows">
            {[...c.worksToday]
              .sort((a, b) => (b.issue.closedAt ?? "").localeCompare(a.issue.closedAt ?? ""))
              .map((s) => (
                <li key={s.issue.number}>
                  <span className="ob-meta">{day(s.issue.closedAt)}</span>
                  <strong>{plain(s)}</strong>
                </li>
              ))}
          </ol>
        )}

      <h3 className="ob-sec">What&rsquo;s next <span>{c.whatsNextProduct.length}</span></h3>
      {c.whatsNextProduct.length === 0
        ? <p>Nothing is waiting to start right now.</p>
        : (
          <ol className="ob-rows ob-next">
            {c.whatsNextProduct.map((s) => (
              <li key={s.issue.number}><span><strong>{plain(s)}</strong>
                <span className="ob-meta">starts after the{" "}
                  {c.inProgress.length} stories being built now</span></span></li>
            ))}
          </ol>
        )}
      <p className="ob-meta">The full list of what&rsquo;s coming is below, with every stop on the journey.</p>
    </section>
  );
}

/** Product sections below What's Coming: release destination + still open. */
export function ProductBottom() {
  const { counts } = useContext(Ctx);
  if (!counts) return null;
  const c = counts;
  const rows: [string, number][] = [
    ["Finished", c.delivered],
    ["Not started yet", c.partition.fresh],
    ["Being built now", c.partition.active],
    ["Built, being checked", c.partition.resolved + c.partition.qa],
    ["Finished early, needs fixing", c.partition.closedEarly],
  ];
  return (
    <section className="ob" aria-label="What is still open">
      <h3 className="ob-sec">Where this is headed</h3>
      <p>The destination is a free learning game ready for learners in every
        age band, with lesson media complete and the accessibility pass done.
        {c.remaining} of {c.total} counted stories still stand between here
        and that destination.</p>
      <h3 className="ob-sec">What is still open</h3>
      <p>{c.remaining} of {c.total} counted stories still open. The parts below add up to the whole list:</p>
      <table className="ob-table">
        <caption>Work by where it stands</caption>
        <tbody>
          {rows.map(([label, n]) => (
            <tr key={label}><th scope="row">{label}</th><td>{n}</td>
              <td><span className="ob-bar ob-bar-inline" aria-hidden="true">
                <i style={{ width: `${c.total ? (n / c.total) * 100 : 0}%` }} /></span></td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** Tech view: the existing live board, read-only, same shared data. */
export function TechView() {
  const { snap, mode, note } = useContext(Ctx);
  return (
    <section aria-label="Tech board">
      <LiveBoard shared={{ snap, mode, note }} />
    </section>
  );
}

/**
 * Shell for /board: one provider, Product sections around the
 * existing What's Coming content (children, full trail/map/form),
 * or the Tech view instead of it. The Product/Tech switch shows to
 * everyone while the buildKanban kill switch is on; flag off, the
 * caller forces Product and hides the switch.
 */
export function OneBoardShell({ mode, showSwitch, onPick, children }: {
  mode: "product" | "tech";
  showSwitch: boolean;
  onPick: (m: "product" | "tech") => void;
  children: ReactNode;
}) {
  return (
    <OneBoardProvider>
      {showSwitch ? <OneBoardSwitch mode={mode} onPick={onPick} /> : null}
      {mode === "tech" ? <TechView /> : (
        <>
          <ProductTop />
          {children}
          <ProductBottom />
        </>
      )}
    </OneBoardProvider>
  );
}
