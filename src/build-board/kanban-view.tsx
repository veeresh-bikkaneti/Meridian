/**
 * /kanban — the build board view (Option A mockup, ported): the
 * board content only — the route wraps it in the shared PageShell
 * (round 2), so this file renders no header, footer, column or
 * main landmark of its own. Inside: the four gauges,
 * the lane segment with story and subtask counts, the
 * free-to-claim and Calm toggles, and the one project
 * management board of STORY cards (New/Active/Resolved/
 * Closed, Blocked as a tag). A story expands into its subtasks; subtasks never
 * render as top-level cards.
 *
 * Data flow:
 *  1. Ask GitHub for pulls, branches and open bug issues
 *     (refreshKanbanLive). Success renders the ledger stories
 *     with columns derived live from GitHub, plus extra cards
 *     for GitHub-only items, and the stamp
 *     "Live · fetched HH:MM". The lane counts are a census over
 *     the ledger, the PR number map and the live window
 *     (TD-08.5), so an item that fell out of the 500-PR window
 *     still counts.
 *  2. Failure (offline, 403, 429, malformed) renders the
 *     snapshot — the per-deploy public file when it validates,
 *     otherwise the bundled kanban.json — under a visible
 *     "Offline snapshot from <asOf>" banner.
 *  3. The board polls GitHub every 5 minutes while it is
 *     visible (paused while hidden), plus a re-check on
 *     focus/visibility once the 5-minute cache expires. A
 *     failed poll after a live success keeps the last good
 *     live state with a stale stamp; a rate-limited answer
 *     pauses polling for 60 minutes.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  applyOverlay,
  applyStatusToDerived,
  boardCensus,
  deriveBoardItems,
  deriveBugCards,
  freeToClaim,
  loadSnapshot,
  newestStatusByNum,
  seatKeyOf,
  seatLaneBoard,
  statusOnlyBoard,
  storyRollup,
  type BugCard as BugCardData,
  type Column,
  type DerivedCard,
  type Lane,
  type PullInfo,
  type Snapshot,
  type StatusCard,
  type StatusReport,
  type Story,
  type Subtask,
  unledgeredCards,
} from "./kanban-data";
import {
  loadPublicSnapshot,
  refreshKanbanLive,
  startKanbanPolling,
  type KanbanRefresh,
} from "./kanban-live";
import { Gauges } from "./gauges";
import { ProjectPanel } from "./project-panel";
import { DeskLiveProvider, DeskStrip, useBuildDesk } from "./kanban-dash";
import { latestVerdictByPr, nudgeDraftColumns, type ReviewVerdict, type WorkflowRun } from "./kanban-desk";
import { selectVisibleExtras } from "./live-extras";
import { beginMotion, endMotion, motionSettled } from "./motion-budget";
import snapshotJson from "./kanban.json";
import "./kanban.css";

const BUNDLED: Snapshot = loadSnapshot(snapshotJson);

type Stamp =
  | { kind: "bundled" }
  | { kind: "public"; builtAt?: string; asOf: string }
  | { kind: "live"; at: number; stale?: boolean };

function stampText(stamp: Stamp, bundledAsOf: string): string {
  switch (stamp.kind) {
    case "bundled":
      return `snapshot from ${bundledAsOf}`;
    case "public": {
      if (!stamp.builtAt) return `snapshot · built ${stamp.asOf}`;
      const built = new Date(stamp.builtAt);
      return Number.isNaN(built.getTime())
        ? `snapshot · built ${stamp.builtAt}`
        : `snapshot · built ${built.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}`;
    }
    case "live": {
      const d = new Date(stamp.at);
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `Live · fetched ${hh}:${mm}${stamp.stale ? " (last check failed)" : ""}`;
    }
  }
}

/* ------------------------------------------------------------------ */
/* The view                                                            */
/* ------------------------------------------------------------------ */

export function KanbanView() {
  const [snapshot, setSnapshot] = useState<Snapshot>(BUNDLED);
  const [subtasks, setSubtasks] = useState<Subtask[]>(BUNDLED.subtasks);
  const [items, setItems] = useState<DerivedCard[]>([]);
  const [bugs, setBugs] = useState<BugCardData[]>([]);
  const [bugsUnavailable, setBugsUnavailable] = useState(false);
  const [statusesUnavailable, setStatusesUnavailable] = useState(false);
  const [statusReports, setStatusReports] = useState<StatusReport[]>([]);
  const [pulls, setPulls] = useState<ReadonlyMap<number, PullInfo>>(new Map());
  const [verdicts, setVerdicts] = useState<ReviewVerdict[]>([]);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [runsUnavailable, setRunsUnavailable] = useState(false);
  const [mode, setMode] = useState<"pending" | "live" | "offline">("pending");
  const [stamp, setStamp] = useState<Stamp>({ kind: "bundled" });
  const [lane, setLane] = useState<Lane | "all">("all");
  const [claimOnly, setClaimOnly] = useState(false);
  const [calm, setCalm] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  /* The effect below closes over the first render. Later refreshes
   * must still lane cards against the snapshot on screen (the
   * public file, once it has loaded). */
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  /* Story positions captured just before the overlay swap,
   * consumed by the layout effect below to FLIP the moved ones. */
  const firstRects = useRef<Map<string, DOMRect> | null>(null);
  /* Each story's column as last rendered, so the FLIP pass can
   * tell a real column change from a same-column re-render. */
  const prevCols = useRef<Map<string, Column>>(new Map());
  const calmRef = useRef(calm);
  calmRef.current = calm;

  /* GitHub first. The snapshot renders only when that check fails.
   * The board polls every 5 minutes while it is visible (paused
   * while hidden), plus a re-check on focus/visibility once the
   * cache expires. A failed poll after a live success keeps the
   * last good live state with a stale stamp. */
  useEffect(() => {
    let active = true;
    let hadLive = false;
    const apply = async (
      event: "mount" | "focus" | "visible" | "tick",
    ): Promise<KanbanRefresh> => {
      const pubPromise = event === "mount" ? loadPublicSnapshot() : Promise.resolve(null);
      const resultPromise = refreshKanbanLive({ event });
      const pub = await pubPromise;
      const result = await resultPromise;
      if (!active) return { action: "skip" };
      const board = pub ?? snapshotRef.current;
      if (pub) {
        setSnapshot(pub);
        setSubtasks(pub.subtasks);
      }
      if (result.action === "skip") return result;
      if (result.action === "fallback") {
        if (hadLive) {
          setStamp((prev) =>
            prev.kind === "live" ? { ...prev, stale: true } : prev,
          );
        } else {
          setSubtasks(board.subtasks);
          setStatusReports([]);
          setStatusesUnavailable(false);
          setPulls(new Map());
          setVerdicts([]);
          setRuns([]);
          setRunsUnavailable(false);
          setMode("offline");
        }
        return result;
      }
      const rects = new Map<string, DOMRect>();
      boardRef.current
        ?.querySelectorAll<HTMLElement>("[data-story-id]")
        .forEach((el) => rects.set(el.dataset.storyId as string, el.getBoundingClientRect()));
      firstRects.current = rects;
      const statusMap = newestStatusByNum(result.state.statuses);
      const verdictMap = latestVerdictByPr(result.state.verdicts ?? []);
      setSubtasks(
        nudgeDraftColumns(
          applyOverlay(board.subtasks, result.state.pulls, result.state.branches, statusMap),
          result.state.pulls,
          verdictMap,
        ),
      );
      setItems(
        nudgeDraftColumns(
          applyStatusToDerived(
            deriveBoardItems(result.state.pulls, result.state.branches, board),
            result.state.pulls,
            statusMap,
          ),
          result.state.pulls,
          verdictMap,
        ),
      );
      setBugs(deriveBugCards(result.state.issues, result.state.pulls));
      setBugsUnavailable(result.state.issuesUnavailable);
      setStatusesUnavailable(result.state.statusesUnavailable);
      setStatusReports(result.state.statuses);
      setPulls(result.state.pulls);
      setVerdicts(result.state.verdicts ?? []);
      setRuns(result.state.runs ?? []);
      setRunsUnavailable(result.state.runsUnavailable ?? false);
      setStamp({ kind: "live", at: result.state.fetchedAt });
      setMode("live");
      hadLive = true;
      return result;
    };
    void apply("mount");
    const onFocus = () => void apply("focus");
    const onVisible = () => {
      if (document.visibilityState === "visible") void apply("visible");
    };
    const stopPolling = startKanbanPolling({
      apply: () => apply("tick"),
      isHidden: () => document.visibilityState === "hidden",
    });
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      stopPolling();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  /* FLIP (the mock's kanban.js move, budgeted): after a swap
   * renders, each story whose column actually changed is played
   * back from its old spot over 650 ms with the mock's easing —
   * but only within the motion budget (motion-budget.ts: at most
   * 1 moving card on phones, 2 on desktop; the rest rest at
   * their end pose), and never under Calm or reduced motion. */
  useLayoutEffect(() => {
    const byId = new Map(subtasks.map((s) => [s.id, s]));
    const cols = new Map(
      snapshot.stories.map((story) => [story.id, storyRollup(story, byId).col]),
    );
    const first = firstRects.current;
    firstRects.current = null;
    if (first && !motionSettled(calmRef.current)) {
      boardRef.current
        ?.querySelectorAll<HTMLElement>("[data-story-id]")
        .forEach((el) => {
          const id = el.dataset.storyId as string;
          if (prevCols.current.get(id) === cols.get(id)) return;
          const from = first.get(id);
          if (!from) return;
          const last = el.getBoundingClientRect();
          const dx = from.left - last.left;
          const dy = from.top - last.top;
          if (!dx && !dy) return;
          if (!beginMotion(el)) return;
          const anim = el.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
            { duration: 650, easing: "cubic-bezier(.16,.8,.26,1)" },
          );
          anim.onfinish = () => endMotion(el);
          anim.oncancel = () => endMotion(el);
        });
    }
    prevCols.current = cols;
  }, [subtasks, snapshot]);

  const subtasksById = useMemo(() => new Map(subtasks.map((s) => [s.id, s])), [subtasks]);
  const rollups = useMemo(() => {
    const out = new Map<string, { col: Column; done: number; total: number }>();
    for (const story of snapshot.stories) out.set(story.id, storyRollup(story, subtasksById));
    return out;
  }, [snapshot, subtasksById]);

  const freeSubs = useMemo(
    () => freeToClaim(subtasks, snapshot.hotFiles),
    [subtasks, snapshot],
  );
  const freeIds = useMemo(() => new Set(freeSubs.map((s) => s.id)), [freeSubs]);
  const freeStoryIds = useMemo(
    () => new Set(freeSubs.map((s) => s.story)),
    [freeSubs],
  );

  const laneLabel = (id: Lane) => snapshot.lanes.find((l) => l.id === id)?.label ?? id;
  /* Live counts come from the census (TD-08.5): the union of
   * the ledger, the PR number map and the live window, with
   * stories and tasks counted separately — never the window
   * length, which capped both at the number of derived cards. */
  /* GitHub-only cards the board shows, and the hidden counts the
   * muted line under the columns reports (BOARD-1). The census
   * reads the shown cards so header counts match the columns. */
  const { shown: extras, hidden: hiddenExtras } = useMemo(
    () => selectVisibleExtras(unledgeredCards(items, subtasks)),
    [items, subtasks],
  );
  const census = useMemo(() => boardCensus(snapshot, extras), [snapshot, extras]);
  const laneCountsFor = (key: Lane | "all") => {
    if (mode === "live") {
      const c = census[key];
      return { stories: c.stories, tasks: c.tasks };
    }
    return {
      stories:
        key === "all"
          ? snapshot.stories.length
          : snapshot.stories.filter((s) => s.lane === key).length,
      tasks: key === "all" ? subtasks.length : subtasks.filter((s) => s.lane === key).length,
    };
  };

  const statusMap = useMemo(() => newestStatusByNum(statusReports), [statusReports]);
  const seatedSubs = useMemo(
    () =>
      subtasks.filter(
        (sub) => seatKeyOf(sub.seat) !== "" && (lane === "all" || sub.lane === lane),
      ),
    [subtasks, lane],
  );
  const onlyBoard = useMemo(
    () => statusOnlyBoard(statusMap, subtasks, items, snapshot),
    [statusMap, subtasks, items, snapshot],
  );
  const onlyCards = useMemo(
    () => onlyBoard.cards.filter((card) => lane === "all" || card.lane === lane),
    [onlyBoard, lane],
  );
  const seatedExtras = useMemo(
    () =>
      extras.filter(
        (item) => Boolean(item.seat) && (lane === "all" || item.lane === lane),
      ),
    [extras, lane],
  );
  const laneBoard = useMemo(() => {
    if (mode !== "live") return { lanes: [{ key: "", label: "Default" }], hidden: [] };
    return seatLaneBoard([
      ...seatedSubs.map((sub) => sub.seat ?? ""),
      ...seatedExtras.map((item) => item.seat ?? ""),
      ...onlyCards.map((card) => card.seat),
    ]);
  }, [mode, seatedSubs, seatedExtras, onlyCards]);
  const swimlanes = laneBoard.lanes;
  const hiddenSeatLabels = useMemo(
    () => laneBoard.hidden.map((seat) => seat.label),
    [laneBoard],
  );
  let storyDone = 0;
  let storyTotal = 0;
  for (const roll of rollups.values()) {
    storyDone += roll.done;
    storyTotal += roll.total;
  }
  const { desk, deskLive } = useBuildDesk({
    live: mode === "live",
    subs: subtasks.filter((sub) => lane === "all" || sub.lane === lane),
    extras,
    lane,
    only: onlyCards,
    bugs: bugs.map((bug) => ({ id: `bug-${bug.issue.number}`, col: bug.col, lane: bug.lane })),
    seatFilter: "all",
    stateFilter: "all",
    pulls,
    verdicts,
    runs,
    statuses: statusMap,
    now: stamp.kind === "live" ? stamp.at : 0,
    storyDone,
    storyTotal,
    runsUnavailable,
    statusOnlyHidden: onlyBoard.hidden,
    hiddenSeats: hiddenSeatLabels,
  });
  const LANE_FILTERS: { key: Lane | "all"; label: string }[] = [
    { key: "all", label: "All" },
    ...snapshot.lanes.map((l) => ({ key: l.id as Lane | "all", label: l.label })),
  ];

  return (
    <div className={`build-board${calm ? " kb-calm" : ""}`}>
      <div className="kb-main">
        <h1>Build board</h1>
        <span className={`kb-stamp${mode === "offline" ? " kb-offline" : ""}`} role="status">
          {mode === "offline"
            ? `Offline snapshot from ${snapshot.asOf}`
            : mode === "pending"
              ? "Checking GitHub…"
              : stampText(stamp, snapshot.asOf)}
        </span>
        <DeskLiveProvider value={deskLive}>
        {mode === "live" ? <DeskStrip model={desk} filtered={false} onReset={() => {}} /> : null}
        <p className="kb-sub">
          The handover work, as plain-English stories with their subtasks — what is
          new, active, resolved and closed, with blocked as a tag — for the people and agents
          building Meridian.
        </p>
        <Gauges gaugeInfo={snapshot.gaugeInfo} calm={calm} />
        <div className="kb-controls">
          <div className="kb-seg" role="group" aria-label="Work lane">
            {LANE_FILTERS.map((filter) => {
              const counts = laneCountsFor(filter.key);
              return (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={lane === filter.key}
                  onClick={() => setLane(filter.key)}
                >
                  {filter.label} · {counts.stories} stories, {counts.tasks} tasks
                </button>
              );
            })}
          </div>
          <div className="kb-toggles">
            {mode !== "live" ? (
              <button
                type="button"
                className="kb-claim"
                aria-pressed={claimOnly}
                onClick={() => setClaimOnly((on) => !on)}
              >
                Free to claim {freeSubs.length}
              </button>
            ) : null}
            <button
              type="button"
              className="kb-calm-toggle"
              aria-pressed={calm}
              onClick={() => setCalm((on) => !on)}
            >
              Calm
            </button>
          </div>
        </div>
        <div ref={boardRef}>
        {mode === "pending" ? (
          <section aria-label="Loading stories" aria-busy="true">
            <div className="kb-skeleton-card" aria-hidden="true" />
            <div className="kb-skeleton-card kb-skeleton-card--short" aria-hidden="true" />
            <div className="kb-skeleton-card" aria-hidden="true" />
          </section>
        ) : (
        <ProjectPanel
          stories={snapshot.stories}
          subtasks={subtasks}
          lane={lane}
          claimOnly={claimOnly}
          freeIds={freeIds}
          freeStoryIds={freeStoryIds}
          extras={extras}
          bugs={bugs}
          statusCards={onlyCards}
          live={mode === "live"}
        />
        )}
        </div>
        {mode === "live" ? (
          <p className="kb-count-note">
            Counts include the checked-in ledger plus the last 500 updated PRs
            {census.all.unnumbered > 0 ? ` · ${census.all.unnumbered} unnumbered` : ""}
            {bugsUnavailable
              ? " · bug list unavailable"
              : bugs.length > 0
                ? ` · ${bugs.length} open bug${bugs.length === 1 ? "" : "s"}`
                : ""}
            {statusesUnavailable ? " · seat reports unavailable" : ""}
          </p>
        ) : null}
        </DeskLiveProvider>
        {mode === "live" &&
        hiddenExtras.branchOnly + hiddenExtras.closedUnmerged + hiddenExtras.olderDone > 0 ? (
          <p className="kb-count-note kb-hidden-note">
            Hidden to keep the board readable: {hiddenExtras.olderDone} older finished pull
            request{hiddenExtras.olderDone === 1 ? "" : "s"}, {hiddenExtras.branchOnly}{" "}
            branch{hiddenExtras.branchOnly === 1 ? "" : "es"} without a pull request and{" "}
            {hiddenExtras.closedUnmerged} closed without merging.{" "}
            <a href="https://github.com/veeresh-bikkaneti/Meridian/pulls">
              See every pull request on GitHub
            </a>
          </p>
        ) : null}
      </div>
    </div>
  );
}
