/**
 * /kanban — the build board view (Option A mockup, ported): the
 * board content only — the route wraps it in the shared PageShell
 * (round 2), so this file renders no header, footer, column or
 * main landmark of its own. Inside: the four gauges,
 * the lane segment with story and subtask counts, the
 * free-to-claim and Calm toggles, and the five columns of STORY
 * cards. A story expands into its subtasks; subtasks never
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
  seatLabelOf,
  seatLaneBoard,
  statusOnlyBoard,
  storyRollup,
  storySeatTags,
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
import { AzurePanel } from "./azure-panel";
import { DeskFacts, DeskFilters, DeskLiveProvider, DeskStrip, useBuildDesk } from "./kanban-dash";
import { acceptSeat, columnMatchesState, latestVerdictByPr, nudgeDraftColumns, type DeskFilter, type ReviewVerdict, type WorkflowRun } from "./kanban-desk";
import { humanTitle, selectVisibleExtras } from "./live-extras";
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
/* Subtask rows (rendered only inside an expanded story)               */
/* ------------------------------------------------------------------ */

function SubtaskRow({ sub, free }: { sub: Subtask; free: boolean }) {
  return (
    <li className={`kb-sub${free ? " kb-sub-free" : ""}`}>
      <div className="kb-sub-head">
        <span className="kb-sub-title">
          <span className="kb-num">{sub.num}</span> {sub.title}
        </span>
        <span className="kb-chip kb-chip-col" data-col={sub.col}>
          {sub.col}
        </span>
        {free ? <span className="kb-chip kb-chip-free">free</span> : null}
      </div>
      <div className="kb-sub-meta">
        <span className="kb-sub-owner">{sub.owner}</span>
        {sub.prompt ? <span className="kb-chip">Prompt {sub.prompt}</span> : null}
        {sub.gate ? <span className="kb-chip kb-chip-gate">Gate: {sub.gate}</span> : null}
        {sub.blockedBy ? (
          <span className="kb-chip kb-chip-blocked">Blocked: {sub.blockedBy}</span>
        ) : null}
        {sub.note ? <span className="kb-chip kb-chip-note">{sub.note}</span> : null}
        {seatKeyOf(sub.seat) ? (
          <span className="kb-chip kb-chip-seat" data-seat={seatKeyOf(sub.seat)}>
            {seatLabelOf(sub.seat)}
          </span>
        ) : null}
        {sub.ownsStatus === "unknown" ? (
          <span className="kb-chip kb-chip-unknown">
            files not mapped, check before you start
          </span>
        ) : null}
      </div>
      {sub.prs.length > 0 || sub.issues.length > 0 || sub.branches.length > 0 ? (
        <div className="kb-card-links">
          {sub.prs.map((pr) => (
            <a key={`pr-${pr.number}`} href={pr.href}>
              {pr.role === "closes" ? `finishes #${pr.number}` : `context #${pr.number}`}
            </a>
          ))}
          {sub.issues.map((issue) => (
            <a key={`issue-${issue.number}`} href={issue.href}>
              {`issue #${issue.number}`}
            </a>
          ))}
          {sub.branches.map((branch) =>
            branch.href ? (
              <a key={`branch-${branch.name}`} href={branch.href}>
                {branch.role === "work"
                  ? `branch ${branch.name}`
                  : `context branch ${branch.name}`}
              </a>
            ) : (
              <span key={`branch-${branch.name}`} className="kb-link-chip">
                {branch.role === "work"
                  ? `branch ${branch.name}`
                  : `context branch ${branch.name}`}
              </span>
            ),
          )}
        </div>
      ) : null}
      {sub.evidence ? <div className="kb-sub-evidence">{sub.evidence}</div> : null}
      {sub.owns.length > 0 ? (
        <details className="kb-sub-owns">
          <summary>Files it touches ({sub.owns.length})</summary>
          <ul>
            {sub.owns.map((path) => (
              <li key={path}>
                <code>{path}</code>
              </li>
            ))}
          </ul>
          {sub.ownsNote ? <p className="kb-sub-owns-note">{sub.ownsNote}</p> : null}
        </details>
      ) : sub.ownsNote ? (
        <p className="kb-sub-owns-note">{sub.ownsNote}</p>
      ) : sub.ownsStatus === "none" ? (
        <p className="kb-sub-owns-note">No files change.</p>
      ) : null}
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Story cards (the only top-level cards)                              */
/* ------------------------------------------------------------------ */

function StoryCard({
  story,
  laneLabel,
  rollup,
  subtasks,
  open,
  onToggle,
  freeIds,
  crossRef = false,
}: {
  story: Story;
  laneLabel: string;
  rollup: { col: Column; done: number; total: number };
  subtasks: Subtask[];
  open: boolean;
  onToggle: () => void;
  freeIds: ReadonlySet<string>;
  crossRef?: boolean;
}) {
  const listId = `kb-subs-${story.id}`;
  const seatTags = storySeatTags(subtasks);
  return (
    <article className="kb-card kb-story" data-lane={story.lane} data-story-id={story.id}>
      <div className="kb-story-top">
        <div className="kb-story-main">
          <div className="kb-card-lane">{laneLabel}</div>
          <div className="kb-card-title">
            <span className="kb-num">{story.num}</span> {story.title}
          </div>
          {seatTags.length > 0 ? (
            <div className="kb-seat-tags">
              {seatTags.map((tag) => (
                <span key={tag} className="kb-chip kb-chip-seat" data-seat-tag={tag}>
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          {story.why ? <div className="kb-story-why">{story.why}</div> : null}
          {story.phase || story.prompts.length > 0 ? (
            <div className="kb-story-meta">
              {story.phase ? `Phase ${story.phase}` : null}
              {story.phase && story.prompts.length > 0 ? " · " : null}
              {story.prompts.length > 0 ? `Prompts ${story.prompts.join(", ")}` : null}
            </div>
          ) : null}
          <div className="kb-story-progress">
            <span>
              {rollup.done}/{rollup.total} done
            </span>
            <span className="kb-bar" aria-hidden="true">
              <span
                className="kb-bar-fill"
                style={{
                  width: `${rollup.total > 0 ? (rollup.done / rollup.total) * 100 : 0}%`,
                }}
              />
            </span>
          </div>
        </div>
        <button
          type="button"
          className="kb-expand"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={`${open ? "Hide" : "Show"} subtasks for ${story.num} ${story.title}`}
          onClick={onToggle}
        >
          <span className={`kb-chevron${open ? " kb-chevron-open" : ""}`} aria-hidden="true">
            ▾
          </span>
        </button>
      </div>
      {open ? (
        <ul className="kb-subs" id={listId}>
          {subtasks.map((sub) =>
            crossRef && sub.seat ? (
              <li key={sub.id} className="kb-sub-ref">
                <span className="kb-num">{sub.num}</span> is in the {seatLabelOf(sub.seat)} lane
              </li>
            ) : (
              <SubtaskRow key={sub.id} sub={sub} free={freeIds.has(sub.id)} />
            ),
          )}
        </ul>
      ) : null}
    </article>
  );
}

function LiveCard({ item, laneLabel }: { item: DerivedCard; laneLabel: string }) {
  return (
    <article
      className="kb-card kb-story"
      data-lane={item.lane}
      data-story-id={item.id}
      data-num={item.num ?? undefined}
      data-col={item.col}
      data-seat={item.seat ? seatKeyOf(item.seat) : undefined}
      data-column-from={item.columnFrom}
      data-group={item.unnumbered ? "Unnumbered" : "numbered"}
    >
      <div className="kb-story-top">
        <div className="kb-story-main">
          <div className="kb-card-lane">{item.unnumbered ? "Unnumbered" : laneLabel}</div>
          <div className="kb-card-title">
            {item.num ? (
              <span className="kb-num">{item.num}</span>
            ) : (
              <span className="kb-num">Unnumbered</span>
            )}{" "}
            {humanTitle(item.title, item.prs[0]?.number)}
          </div>
          {item.seatTags.length > 0 ? (
            <div className="kb-seat-tags">
              {item.seatTags.map((tag) => (
                <span key={tag} className="kb-chip kb-chip-seat" data-seat-tag={tag}>
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          {item.note ? <span className="kb-chip kb-chip-note">{item.note}</span> : null}
          <Provenance from={item.columnFrom} />
          <DeskFacts
            num={item.num}
            col={item.col}
            columnFrom={item.columnFrom}
            seat={item.seat}
            note={item.note}
            prs={item.prs}
          />
          {item.prs.length > 0 ? (
            <div className="kb-card-links">
              {item.prs.map((pr) => (
                <a key={pr.number} className="kb-chip" href={pr.href}>
                  #{pr.number}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function BugCard({ bug, laneLabel }: { bug: BugCardData; laneLabel: string }) {
  return (
    <article
      className="kb-card kb-bug"
      data-bug-id={bug.issue.number}
      data-col={bug.col}
      data-lane={bug.lane}
    >
      <div className="kb-story-top">
        <div className="kb-story-main">
          <div className="kb-card-lane">{laneLabel}</div>
          <div className="kb-card-title">
            <span className="kb-num">#{bug.issue.number}</span> {bug.issue.title}
          </div>
          <div className="kb-card-links">
            <span className="kb-chip kb-chip-bug">Bug</span>
            <a className="kb-chip" href={bug.issue.htmlUrl}>
              Issue #{bug.issue.number}
            </a>
          </div>
          <DeskFacts
            num={null}
            col={bug.col}
            owner="unassigned"
            prs={bug.linkedPrs.map((number) => ({ number }))}
          />
        </div>
      </div>
    </article>
  );
}

function SeatSubtaskCard({ sub }: { sub: Subtask }) {
  return (
    <article
      className="kb-card kb-seat-card"
      data-num={sub.num}
      data-seat={seatKeyOf(sub.seat)}
      data-col={sub.col}
      data-lane={sub.lane}
      data-column-from={sub.columnFrom}
    >
      <div className="kb-card-title">
        <span className="kb-num">{sub.num}</span> {sub.title}
      </div>
      {sub.note ? <span className="kb-chip kb-chip-note">{sub.note}</span> : null}
      <Provenance from={sub.columnFrom} />
      <DeskFacts
        num={sub.num}
        col={sub.col}
        columnFrom={sub.columnFrom}
        seat={sub.seat}
        owner={sub.owner}
        note={sub.note}
        blockedBy={sub.blockedBy}
        prs={sub.prs}
      />
    </article>
  );
}

function Provenance({ from }: { from: "github" | "seat" | undefined }) {
  if (from === "seat") return <span className="kb-chip kb-chip-note">seat-reported</span>;
  return null;
}

function StatusOnlyCard({ card, laneLabel }: { card: StatusCard; laneLabel: string }) {
  return (
    <article
      className="kb-card kb-status"
      data-num={card.num}
      data-seat={seatKeyOf(card.seat)}
      data-col={card.col}
      data-lane={card.lane}
      data-status-card="true"
      data-column-from="seat"
    >
      <div className="kb-card-lane">{laneLabel}</div>
      <div className="kb-card-title">
        <span className="kb-num">{card.num}</span> {card.title}
      </div>
      <Provenance from="seat" />
      <DeskFacts
        num={card.num}
        col={card.col}
        columnFrom="seat"
        seat={card.seat}
        note={card.note}
        prs={[]}
      />
    </article>
  );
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
  const [stateFilter, setStateFilter] = useState<DeskFilter>("all");
  const [seatFilter, setSeatFilter] = useState("all");
  const [mode, setMode] = useState<"pending" | "live" | "offline">("pending");
  const [stamp, setStamp] = useState<Stamp>({ kind: "bundled" });
  const [lane, setLane] = useState<Lane | "all">("all");
  const [claimOnly, setClaimOnly] = useState(false);
  const [calm, setCalm] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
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

  const visibleStories = snapshot.stories.filter(
    (story) =>
      (lane === "all" || story.lane === lane) &&
      (!claimOnly || freeStoryIds.has(story.id)),
  );
  /* Live mode ignores free-to-claim: every ledger story renders,
   * with its subtask columns derived from GitHub. */
  const liveStories = snapshot.stories.filter(
    (story) => lane === "all" || story.lane === lane,
  );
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
  const { desk, deskLive, stateCounts } = useBuildDesk({
    live: mode === "live",
    subs: subtasks.filter((sub) => lane === "all" || sub.lane === lane),
    extras,
    lane,
    only: onlyCards,
    bugs: bugs.map((bug) => ({ id: `bug-${bug.issue.number}`, col: bug.col, lane: bug.lane })),
    seatFilter,
    stateFilter,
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
  /* In free-to-claim mode the matching stories render
   * auto-expanded; outside it, expansion is the reader's own.
   * Live mode never auto-expands: the button is hidden there. */
  const openStories: ReadonlySet<string> =
    claimOnly && mode !== "live" ? freeStoryIds : expanded;
  const toggleStory = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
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
        {mode === "live" ? (
          <>
            <DeskStrip
              model={desk}
              filtered={seatFilter !== "all" || stateFilter !== "all"}
              onReset={() => {
                setSeatFilter("all");
                setStateFilter("all");
              }}
            />
            <DeskFilters
              stateFilter={stateFilter}
              seatFilter={seatFilter}
              seats={swimlanes}
              counts={stateCounts}
              onState={setStateFilter}
              onSeat={setSeatFilter}
            />
          </>
        ) : null}
        <p className="kb-sub">
          The handover work, as plain-English stories with their subtasks — what is
          queued, blocked, being built, in review and done — for the people and agents
          building Meridian.
        </p>
        <Gauges gaugeInfo={snapshot.gaugeInfo} calm={calm} />
        <AzurePanel stories={snapshot.stories} subtasks={subtasks} />
        <div className="kb-controls">
          <div className="kb-seg" role="group" aria-label="Swimlane">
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
        <div
          className="kb-board"
          ref={boardRef}
          data-swimlanes="seats"
          aria-label="Build board seat lanes"
        >
          {mode === "pending" ? (
            <>
              <span className="kb-sr-only" role="status">
                Checking GitHub…
              </span>
              {snapshot.columns.map((col) => (
                <section key={col} className="kb-col" data-col={col} aria-hidden="true">
                  <h2>{col}</h2>
                  <div className="kb-skeleton-card" />
                  <div className="kb-skeleton-card kb-skeleton-card--short" />
                </section>
              ))}
            </>
          ) : (
            swimlanes.map((seatLane) => {
              if (!acceptSeat(seatLane.key, seatFilter)) return null;
              const isDefault = seatLane.key === "";
              let laneTotal = 0;
              const columns = snapshot.columns.map((col) => {
                const showCol = columnMatchesState(col, stateFilter);
                const colStories = (
                  showCol
                    ? mode === "live"
                      ? isDefault
                        ? liveStories
                        : []
                      : isDefault
                        ? visibleStories
                        : []
                    : []
                ).filter((story) => rollups.get(story.id)?.col === col);
                const colSubs =
                  mode === "live" && showCol
                    ? seatedSubs.filter(
                        (sub) => seatKeyOf(sub.seat) === seatLane.key && sub.col === col,
                      )
                    : [];
                const colExtras =
                  mode === "live" && showCol
                    ? extras.filter(
                        (item) =>
                          item.col === col &&
                          (lane === "all" || item.lane === lane) &&
                          (isDefault ? seatKeyOf(item.seat) === "" : seatKeyOf(item.seat) === seatLane.key),
                      )
                    : [];
                const extraNumbered = colExtras.filter((item) => !item.unnumbered);
                const extraUnnumbered = colExtras.filter((item) => item.unnumbered);
                const colBugs =
                  mode === "live" && isDefault && showCol
                    ? bugs.filter(
                        (bug) => bug.col === col && (lane === "all" || bug.lane === lane),
                      )
                    : [];
                const colStatus =
                  mode === "live" && showCol
                    ? onlyCards.filter(
                        (card) => seatKeyOf(card.seat) === seatLane.key && card.col === col,
                      )
                    : [];
                const total =
                  colStories.length +
                  colSubs.length +
                  colExtras.length +
                  colBugs.length +
                  colStatus.length;
                laneTotal += total;
                return (
                  <section
                    key={col}
                    className={`kb-col${total === 0 ? " kb-col-empty" : ""}${total === 0 && !isDefault ? " kb-col-quiet" : ""}`}
                    data-col={col}
                  >
                    <h3>
                      <span className="kb-col-name">
                        {seatLane.label} — {col}
                      </span>
                      <span className="kb-col-count"> · {total}</span>
                    </h3>
                    {colStories.map((story) => (
                      <StoryCard
                        key={story.id}
                        story={story}
                        laneLabel={laneLabel(story.lane)}
                        rollup={rollups.get(story.id) as { col: Column; done: number; total: number }}
                        subtasks={story.subtasks
                          .map((id) => subtasksById.get(id))
                          .filter((s): s is Subtask => Boolean(s))}
                        open={openStories.has(story.id)}
                        onToggle={() => toggleStory(story.id)}
                        freeIds={freeIds}
                        crossRef={mode === "live"}
                      />
                    ))}
                    {colSubs.map((sub) => (
                      <SeatSubtaskCard key={sub.id} sub={sub} />
                    ))}
                    {extraNumbered.map((item) => (
                      <LiveCard key={item.id} item={item} laneLabel={laneLabel(item.lane)} />
                    ))}
                    {extraUnnumbered.length > 0 ? <p className="kb-group">Unnumbered</p> : null}
                    {extraUnnumbered.map((item) => (
                      <LiveCard key={item.id} item={item} laneLabel={laneLabel(item.lane)} />
                    ))}
                    {colStatus.map((card) => (
                      <StatusOnlyCard key={card.num} card={card} laneLabel={laneLabel(card.lane)} />
                    ))}
                    {colBugs.map((bug) => (
                      <BugCard key={bug.issue.number} bug={bug} laneLabel={laneLabel(bug.lane)} />
                    ))}
                    {total === 0 && isDefault && stateFilter === "all" ? (
                      <div className="kb-empty">Nothing here yet</div>
                    ) : null}
                  </section>
                );
              });
              if (laneTotal === 0 && (stateFilter !== "all" || seatFilter !== "all")) return null;
              return (
                <section
                  key={seatLane.key || "default"}
                  className="kb-swimlane"
                  data-seat={seatLane.key || "default"}
                  aria-label={seatLane.label}
                >
                  <h2 className="kb-swimlane-label">
                    {seatLane.label}
                    <span> · {laneTotal}</span>
                  </h2>
                  <div className="kb-swimlane-scroll">
                    <div className="kb-swimlane-cols">{columns}</div>
                  </div>
                </section>
              );
            })
          )}
        </div>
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
