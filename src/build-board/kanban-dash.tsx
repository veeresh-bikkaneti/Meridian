/**
 * Desk widgets and the facts line on a card. Read-only.
 * Counts are text, not colour alone.
 */
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Column, PullInfo, StatusReport } from "./kanban-data";
import { normNum } from "./kanban-data";
import {
  assembleDeskCards,
  buildDesk,
  cardFace,
  countStates,
  latestVerdictByPr,
  scopeHiddenSeats,
  visibleCards,
  type CardFace,
  type DeskFilter,
  type DeskModel,
  type FaceInput,
  type ReviewVerdict,
  type WorkflowRun,
} from "./kanban-desk";

export interface DeskLive {
  pulls: ReadonlyMap<number, PullInfo>;
  verdicts: ReadonlyMap<number, ReviewVerdict>;
  runs: readonly WorkflowRun[];
  statuses: ReadonlyMap<string, StatusReport>;
  now: number;
}

const EMPTY_LIVE: DeskLive = {
  pulls: new Map(),
  verdicts: new Map(),
  runs: [],
  statuses: new Map(),
  now: 0,
};
const DeskLiveContext = createContext<DeskLive>(EMPTY_LIVE);

export function DeskLiveProvider({ value, children }: { value: DeskLive; children: ReactNode }) {
  return <DeskLiveContext.Provider value={value}>{children}</DeskLiveContext.Provider>;
}

export function DeskFacts(input: FaceInput) {
  const live = useContext(DeskLiveContext);
  const reporter = input.num
    ? (live.statuses.get(normNum(input.num))?.author ?? input.reporter ?? null)
    : (input.reporter ?? null);
  return <CardFacts face={cardFace({ ...input, reporter }, live)} />;
}

function CardFacts({ face }: { face: CardFace }) {
  return (
    <div className="kb-facts">
      <span className="kb-chip">owner: {face.owner}</span>
      {face.reporter ? <span className="kb-chip kb-chip-note">reported by {face.reporter}</span> : null}
      {face.reviewer ? <span className="kb-chip">reviewer: {face.reviewer}</span> : null}
      {face.draft ? <span className="kb-chip">draft</span> : null}
      <span className="kb-chip" data-ci={face.ci}>
        CI {face.ci}
      </span>
      {face.updatedLabel ? <span className="kb-chip">updated {face.updatedLabel}</span> : null}
      {face.stale ? <span className="kb-chip kb-chip-note">stale</span> : null}
      {face.blocker ? <p className="kb-blocker">{face.blocker}</p> : null}
    </div>
  );
}

const STATE_BUTTONS: { key: DeskFilter; label: string }[] = [
  { key: "all", label: "All states" },
  { key: "building", label: "Building" },
  { key: "reviewing", label: "Reviewing" },
  { key: "blocked", label: "Blocked" },
  { key: "done", label: "Done" },
];

export function DeskFilters({
  stateFilter,
  seatFilter,
  seats,
  counts,
  onState,
  onSeat,
}: {
  stateFilter: DeskFilter;
  seatFilter: string;
  seats: { key: string; label: string }[];
  counts: Record<DeskFilter, number>;
  onState: (next: DeskFilter) => void;
  onSeat: (next: string) => void;
}) {
  return (
    <div className="kb-desk-filters">
      <div className="kb-seg" role="group" aria-label="State">
        {STATE_BUTTONS.map((button) => (
          <button
            key={button.key}
            type="button"
            aria-pressed={stateFilter === button.key}
            onClick={() => onState(button.key)}
          >
            {button.label} · {counts[button.key]}
          </button>
        ))}
      </div>
      <div className="kb-seg" role="group" aria-label="Agent">
        <button type="button" aria-pressed={seatFilter === "all"} onClick={() => onSeat("all")}>
          All agents
        </button>
        {seats.map((seat) => (
          <button
            key={seat.key || "default"}
            type="button"
            aria-pressed={seatFilter === seat.key}
            onClick={() => onSeat(seat.key)}
          >
            {seat.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function healthText(model: DeskModel): string {
  if (model.health === "unavailable") return "Workflow status unavailable.";
  if (model.health === "red" && model.alert) {
    return `Main CI red: ${model.alert.workflow} at ${model.alert.sha}.`;
  }
  if (model.health === "green") return "Main CI green.";
  if (model.health === "running") return "Main CI running.";
  return "Main CI unknown.";
}

function moreLine(extra: number) {
  if (extra <= 0) return null;
  return (
    <li>
      +{extra} more
    </li>
  );
}

export function DeskStrip({
  model,
  filtered = false,
  onReset,
}: {
  model: DeskModel;
  filtered?: boolean;
  onReset?: () => void;
}) {
  const owed = model.reviewerOwed.length + model.reviewerOwedMore;
  const blocked = model.blocked.length + model.blockedMore;
  const stale = model.stale.length + model.staleMore;
  return (
    <div className="kb-desk">
      <section className="kb-summary" aria-label="Board health">
        <p className="kb-health" data-health={model.health}>
          {healthText(model)}
          {model.alert?.url ? (
            <>
              {" "}
              <a href={model.alert.url}>Open the run</a>
            </>
          ) : null}
        </p>
        {model.alert ? (
          <p>
            {model.alert.updatedSince.length === 0
              ? "No open pull has been updated since that failure."
              : `Updated since that failure: ${model.alert.updatedSince.map((row) => `#${row.number}`).join(", ")}.`}
            {model.alert.updatedSinceMore > 0 ? ` +${model.alert.updatedSinceMore} more.` : ""}
          </p>
        ) : null}
        {model.seats.length === 0 ? (
          <p>
            {filtered ? "No cards match this filter." : "No cards on the board."}
            {filtered && onReset ? (
              <>
                {" "}
                <button type="button" onClick={onReset}>
                  Reset filters
                </button>
              </>
            ) : null}
          </p>
        ) : (
          <ul className="kb-summary-seats">
            {model.seats.map((seat) => (
              <li key={seat.seat}>
                {seat.seat}: building {seat.building}, reviewing {seat.reviewing}, blocked {seat.blocked}
                {seat.seat === "Default" && model.unseatedBlocked > 0
                  ? ` (${model.unseatedBlocked} not seated)`
                  : ""}
                , done {seat.done}, queued {seat.queued}
              </li>
            ))}
          </ul>
        )}
        {model.unseatedBlocked > 0 ? (
          <p>
            {model.unseatedBlocked} blocked subtask{model.unseatedBlocked === 1 ? "" : "s"} not
            seated on the board — inside stories in the Default lane; expand a story to see the
            blocker.
          </p>
        ) : null}
        {model.statusOnlyHidden > 0 ? (
          <p>+{model.statusOnlyHidden} status-only hidden by the board cap.</p>
        ) : null}
        {model.hiddenSeats.length > 0 ? (
          <p>
            +{model.hiddenSeats.length} seat{model.hiddenSeats.length === 1 ? "" : "s"} hidden by
            the lane cap: {model.hiddenSeats.join(", ")}. Their cards are counted above but have
            no lane below.
          </p>
        ) : null}
        <p>
          Reviewer owed {owed}. Verdicts {model.verdicts.length + model.verdictsMore}
          {model.verdicts[0]
            ? `, latest ${model.verdicts[0].kind} on #${model.verdicts[0].pr} by ${model.verdicts[0].reporter} (${model.verdicts[0].seat})${model.verdicts[0].current ? " · on this head" : " · not current"}`
            : ""}
          . Blocked pulls {blocked}; cards in the Blocked column {model.stateCounts.blocked}. Done today{" "}
          {model.doneToday}. Done this week {model.doneWeek}. Stale {stale}. Story subtasks (whole board){" "}
          {model.storyDone}/{model.storyTotal} done.
        </p>
        <p className="kb-scope">
          Seat counts count work items — subtasks and cards, not story containers. Lists match the pulls on those work items. Main CI and the story rollup are the whole repo.
        </p>
      </section>
      {model.runsUnavailable ? <p className="kb-count-note">Workflow status unavailable.</p> : null}
      <details className="kb-desk-more">
        <summary>Widget details</summary>
        <div className="kb-desk-row">
          <section className="kb-widget" aria-label="Reviewer owed">
            <h2>Reviewer owed</h2>
            {owed === 0 ? <p>No open pull on screen is waiting on a reviewer.</p> : null}
            <ul>
              {model.reviewerOwed.map((row) => (
                <li key={row.number}>
                  <a href={`https://github.com/veeresh-bikkaneti/Meridian/pull/${row.number}`}>#{row.number}</a>{" "}
                  {row.title}
                </li>
              ))}
              {moreLine(model.reviewerOwedMore)}
            </ul>
          </section>
          <section className="kb-widget" aria-label="Verdicts">
            <h2>Verdicts</h2>
            {model.verdicts.length === 0 ? <p>No review verdict on the cards on screen.</p> : null}
            <ul>
              {model.verdicts.map((row) => (
                <li key={row.pr}>
                  #{row.pr} {row.kind} by {row.reporter} ({row.seat}) on {row.head}
                  {row.current ? " · on this head" : " · not current"}
                </li>
              ))}
              {moreLine(model.verdictsMore)}
            </ul>
          </section>
          <section className="kb-widget" aria-label="Blocked pulls">
            <h2>Blocked pulls</h2>
            {blocked === 0 ? <p>No open pull on screen is conflicting, behind, or CI-red.</p> : null}
            <ul>
              {model.blocked.map((row) => (
                <li key={row.number}>
                  #{row.number}: {row.reason}
                </li>
              ))}
              {moreLine(model.blockedMore)}
            </ul>
          </section>
          <section className="kb-widget" aria-label="Stale">
            <h2>Stale</h2>
            {stale === 0 ? <p>No open pull on screen has sat still for 24 hours.</p> : null}
            <ul>
              {model.stale.map((row) => (
                <li key={row.number}>
                  #{row.number} {row.title}
                </li>
              ))}
              {moreLine(model.staleMore)}
            </ul>
          </section>
        </div>
      </details>
    </div>
  );
}

export function useBuildDesk(input: {
  live: boolean;
  subs: readonly { id: string; seat?: string; col: Column }[];
  extras: readonly { id: string; seat?: string; col: Column; lane: string }[];
  lane: string;
  only: readonly { num: string; seat: string; col: Column }[];
  bugs: readonly { id: string; col: Column; lane: string }[];
  seatFilter: string;
  stateFilter: DeskFilter;
  pulls: ReadonlyMap<number, PullInfo>;
  verdicts: readonly ReviewVerdict[];
  runs: readonly WorkflowRun[];
  statuses: ReadonlyMap<string, StatusReport>;
  now: number;
  storyDone: number;
  storyTotal: number;
  runsUnavailable: boolean;
  statusOnlyHidden?: number;
  hiddenSeats?: readonly string[];
}): { desk: DeskModel; deskLive: DeskLive; stateCounts: Record<DeskFilter, number> } {
  const verdicts = input.verdicts;
  const pulls = input.pulls;
  const runs = input.runs;
  const statuses = input.statuses;
  return useMemo(() => {
    const verdictMap = latestVerdictByPr(verdicts);
    const cards = assembleDeskCards({
      live: input.live,
      subs: input.subs,
      extras: input.extras,
      lane: input.lane,
      only: input.only,
      bugs: input.bugs,
    });
    const seatScoped = cards.filter((card) => input.seatFilter === "all" || card.seatKey === input.seatFilter);
    const shown = visibleCards(cards, input.seatFilter, input.stateFilter);
    return {
      stateCounts: countStates(seatScoped),
      desk: buildDesk({
        cards: shown,
        pulls,
        verdicts: verdictMap,
        runs,
        now: input.now,
        storyDone: input.storyDone,
        storyTotal: input.storyTotal,
        runsUnavailable: input.runsUnavailable,
        statusOnlyHidden: input.statusOnlyHidden ?? 0,
        hiddenSeats: scopeHiddenSeats(input.hiddenSeats ?? [], input.seatFilter),
      }),
      deskLive: { pulls, verdicts: verdictMap, runs, statuses, now: input.now },
    };
  }, [
    input.live,
    input.subs,
    input.extras,
    input.lane,
    input.only,
    input.bugs,
    input.seatFilter,
    input.stateFilter,
    pulls,
    verdicts,
    runs,
    statuses,
    input.now,
    input.storyDone,
    input.storyTotal,
    input.runsUnavailable,
    input.statusOnlyHidden,
    input.hiddenSeats,
  ]);
}
