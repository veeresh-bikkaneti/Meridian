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
      <div className="kb-seg" role="group" aria-label="Seat">
        <button type="button" aria-pressed={seatFilter === "all"} onClick={() => onSeat("all")}>
          All seats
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

export function DeskStrip({ model }: { model: DeskModel }) {
  return (
    <div className="kb-desk">
      {model.runsUnavailable ? <p className="kb-count-note">Workflow status unavailable.</p> : null}
      {model.alert ? (
        <section className="kb-alert" aria-label="Main CI" role="status">
          <p>
            Main CI red: {model.alert.workflow} at {model.alert.sha}.
            {model.alert.url ? (
              <>
                {" "}
                <a href={model.alert.url}>Open the run</a>
              </>
            ) : null}
          </p>
          <p>
            {model.alert.updatedSince.length === 0
              ? "No open pull has been updated since that failure."
              : `Updated since that failure: ${model.alert.updatedSince.map((row) => `#${row.number}`).join(", ")}.`}
          </p>
        </section>
      ) : null}
      <div className="kb-desk-row">
        <section className="kb-widget" aria-label="Seats">
          <h2>Seats</h2>
          {model.seats.length === 0 ? <p>No cards in this filter.</p> : null}
          <ul>
            {model.seats.map((seat) => (
              <li key={seat.seat}>
                {seat.seat}: building {seat.building}, reviewing {seat.reviewing}, blocked {seat.blocked}, done{" "}
                {seat.done}, queued {seat.queued}
              </li>
            ))}
          </ul>
        </section>
        <section className="kb-widget" aria-label="Reviewer owed">
          <h2>Reviewer owed</h2>
          {model.reviewerOwed.length === 0 ? <p>No open pull is waiting on a reviewer.</p> : null}
          <ul>
            {model.reviewerOwed.map((row) => (
              <li key={row.number}>
                <a href={`https://github.com/veeresh-bikkaneti/Meridian/pull/${row.number}`}>#{row.number}</a> {row.title}
              </li>
            ))}
          </ul>
        </section>
        <section className="kb-widget" aria-label="Verdicts">
          <h2>Verdicts</h2>
          {model.verdicts.length === 0 ? <p>No review verdict in the latest comments.</p> : null}
          <ul>
            {model.verdicts.map((row) => (
              <li key={row.pr}>
                #{row.pr} {row.kind} by {row.seat} on {row.head}
                {row.stale ? " · stale" : " · on this head"}
              </li>
            ))}
          </ul>
        </section>
        <section className="kb-widget" aria-label="Blocked pulls">
          <h2>Blocked pulls</h2>
          {model.blocked.length === 0 ? <p>No open pull is conflicting, behind, or CI-red.</p> : null}
          <ul>
            {model.blocked.map((row) => (
              <li key={row.number}>
                #{row.number}: {row.reason}
              </li>
            ))}
          </ul>
        </section>
        <section className="kb-widget" aria-label="Done">
          <h2>Done</h2>
          <p>
            Merged today {model.doneToday}. Merged in the last 7 days {model.doneWeek}. Stories {model.storyDone}/
            {model.storyTotal} done.
          </p>
        </section>
        <section className="kb-widget" aria-label="Stale">
          <h2>Stale</h2>
          {model.stale.length === 0 ? <p>No open pull has sat still for 24 hours.</p> : null}
          <ul>
            {model.stale.map((row) => (
              <li key={row.number}>
                #{row.number} {row.title}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function useBuildDesk(input: {
  live: boolean;
  stories: readonly { id: string; col: Column }[];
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
}): { desk: DeskModel; deskLive: DeskLive; stateCounts: Record<DeskFilter, number> } {
  const verdicts = input.verdicts;
  const pulls = input.pulls;
  const runs = input.runs;
  const statuses = input.statuses;
  return useMemo(() => {
    const verdictMap = latestVerdictByPr(verdicts);
    const cards = assembleDeskCards({
      live: input.live,
      stories: input.stories,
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
      }),
      deskLive: { pulls, verdicts: verdictMap, runs, statuses, now: input.now },
    };
  }, [
    input.live,
    input.stories,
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
  ]);
}
