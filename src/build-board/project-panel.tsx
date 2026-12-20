/**
 * Project management board — THE board, the only one: every
 * story across New / Active / Resolved / Closed columns by
 * default, assignee on the card, agent as a filter only —
 * never grouping. A story expands to its tasks, each with its
 * own assignee. Live GitHub-only, bug and seat-reported cards
 * render in the same columns under the same vocabulary and
 * filters. Dashboard is story-level first, task counts second.
 * Move checker runs the shared board rules. An adaptation of
 * a Kanban project tracker; not the product it adapts.
 */
import { useMemo, useState } from "react";
import {
  agentRegistry,
  assigneeOf,
  boardStateOf,
  BOARD_STATES,
  dashboard,
  evaluateMove,
  filterStories,
  reconcile,
  STATE_LABELS,
  storyCards,
  storyDashboard,
  taskCards,
  type BoardState,
  type StateFilter,
} from "./project-board";
import {
  seatKeyOf,
  seatLabelOf,
  type BugCard as BugCardData,
  type DerivedCard,
  type Lane,
  type StatusCard,
  type Story,
  type Subtask,
} from "./kanban-data";
import { DeskFacts } from "./kanban-dash";
import { humanTitle } from "./live-extras";

const STATE_FILTERS: { key: StateFilter; label: string }[] = [
  { key: "all", label: "All states" },
  ...BOARD_STATES.map((s) => ({ key: s as StateFilter, label: STATE_LABELS[s] })),
  { key: "Blocked", label: "Blocked" },
];

export interface ProjectPanelProps {
  stories: Story[];
  subtasks: Subtask[];
  lane: Lane | "all";
  claimOnly: boolean;
  freeIds: ReadonlySet<string>;
  freeStoryIds: ReadonlySet<string>;
  extras: DerivedCard[];
  bugs: BugCardData[];
  statusCards: StatusCard[];
  live: boolean;
}

export function ProjectPanel({
  stories,
  subtasks,
  lane,
  claimOnly,
  freeIds,
  freeStoryIds,
  extras,
  bugs,
  statusCards,
  live,
}: ProjectPanelProps) {
  const cards = useMemo(() => taskCards(stories, subtasks), [stories, subtasks]);
  const storyList = useMemo(() => storyCards(stories, subtasks), [stories, subtasks]);
  const registry = useMemo(() => agentRegistry(stories, subtasks), [stories, subtasks]);
  const agents = useMemo(() => [...registry, "unassigned"], [registry]);
  const subByNum = useMemo(() => new Map(subtasks.map((s) => [s.num, s])), [subtasks]);
  const dash = useMemo(() => dashboard(cards), [cards]);
  const storyDash = useMemo(() => storyDashboard(storyList), [storyList]);
  const rec = useMemo(() => reconcile(stories, subtasks, cards), [stories, subtasks, cards]);
  const [stateFilter, setStateFilter] = useState<StateFilter>("all");
  const [agentFilter, setAgentFilter] = useState("all");
  const [probe, setProbe] = useState("");
  const [target, setTarget] = useState<BoardState>("Active");
  const probeCard = cards.find((c) => c.num === probe) ?? cards[0];
  const verdict = probeCard ? evaluateMove(probeCard, target, cards) : null;
  const visible = filterStories(storyList, stateFilter, agentFilter).filter(
    (card) =>
      (lane === "all" || card.lane === lane) &&
      (!claimOnly || live || freeStoryIds.has(card.id)),
  );
  const liveAssignee = (seat: string | undefined) => assigneeOf(seatKeyOf(seat), registry);
  const liveVisible = (state: BoardState, blocked: boolean, assignee: string, cardLane: Lane) =>
    live &&
    (lane === "all" || cardLane === lane) &&
    (stateFilter === "all" || (stateFilter === "Blocked" ? blocked : state === stateFilter)) &&
    (agentFilter === "all" || assignee === agentFilter);
  const columns = stateFilter === "all" || stateFilter === "Blocked" ? BOARD_STATES : [stateFilter];

  return (
    <section className="kb-project" aria-label="Project management board">
      <h2>Project management board</h2>
      <p className="kb-project-note">
        {rec.stories} stories · {rec.tasks} tasks reconciled, {rec.lost.length} lost,{" "}
        {rec.duplicates.length} duplicate numbers, {rec.orphans.length} orphan tasks ·{" "}
        {storyDash.delivered} of {storyDash.total} stories delivered · {storyDash.remaining}{" "}
        stories remaining to product delivered. Blocked is a tag, not a column.
      </p>
      <div className="kb-project-dash" aria-label="Story dashboard">
        {BOARD_STATES.map((state) => (
          <div key={state} className="kb-project-stat" data-state={state}>
            <strong data-dash={`stories-${state}`}>{storyDash.byState[state]}</strong>
            <span>stories {STATE_LABELS[state]}</span>
            <span className="kb-bar" aria-hidden="true">
              <span
                className="kb-bar-fill"
                style={{
                  width: `${storyDash.total ? (storyDash.byState[state] / storyDash.total) * 100 : 0}%`,
                }}
              />
            </span>
          </div>
        ))}
        <div className="kb-project-stat">
          <strong data-dash="progression">{storyDash.progressionPct}%</strong>
          <span>story progression delivered</span>
        </div>
        <div className="kb-project-stat">
          <strong data-dash="remaining">{storyDash.remaining}</strong>
          <span>stories remaining</span>
        </div>
        <div className="kb-project-stat">
          <strong data-dash="blocked">{storyDash.blocked}</strong>
          <span>stories blocked</span>
        </div>
        <div className="kb-project-stat">
          <strong data-dash="burndown">{dash.burndownRemaining}</strong>
          <span>task burndown remaining</span>
        </div>
        <div className="kb-project-stat">
          <strong data-dash="cumulative">
            {dash.cumulativeFlow.map((f) => f.count).join(" → ")}
          </strong>
          <span>task cumulative by state (snapshot proxy)</span>
        </div>
        <div className="kb-project-stat">
          <strong data-dash="cycle">{dash.cycleCompletionPct}%</strong>
          <span>task cycle completion (proxy)</span>
        </div>
        <div className="kb-project-stat">
          <strong data-dash="lead">{dash.leadCompletionPct}%</strong>
          <span>task lead completion (proxy)</span>
        </div>
      </div>
      <div className="kb-project-filters">
        <div className="kb-seg" role="group" aria-label="Filter by state">
          {STATE_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              aria-pressed={stateFilter === filter.key}
              onClick={() => setStateFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="kb-seg" role="group" aria-label="Filter by agent">
          <button
            type="button"
            aria-pressed={agentFilter === "all"}
            onClick={() => setAgentFilter("all")}
          >
            All agents
          </button>
          {agents.map((agent) => (
            <button
              key={agent}
              type="button"
              aria-pressed={agentFilter === agent}
              onClick={() => setAgentFilter(agent)}
            >
              {agent}
            </button>
          ))}
        </div>
        <p className="kb-project-note" role="status">
          Showing {visible.length} of {storyList.length} stories
        </p>
      </div>
      <div className="kb-swimlane-scroll">
        <div className="kb-swimlane-cols kb-project-cols">
          {columns.map((state) => {
            const inColumn = visible.filter((card) => card.state === state);
            const colExtras = extras.filter((item) => {
              const mapped = boardStateOf(item.col);
              return (
                mapped.state === state &&
                liveVisible(mapped.state, mapped.blocked, liveAssignee(item.seat), item.lane)
              );
            });
            const colBugs = bugs.filter((bug) => {
              const mapped = boardStateOf(bug.col);
              return (
                mapped.state === state &&
                liveVisible(mapped.state, mapped.blocked, "unassigned", bug.lane)
              );
            });
            const colStatus = statusCards.filter((card) => {
              const mapped = boardStateOf(card.col);
              return (
                mapped.state === state &&
                liveVisible(mapped.state, mapped.blocked, liveAssignee(card.seat), card.lane)
              );
            });
            const columnTotal = inColumn.length + colExtras.length + colBugs.length + colStatus.length;
            return (
              <section
                key={state}
                className="kb-col kb-project-col"
                data-state={state}
                aria-label={STATE_LABELS[state]}
              >
                <h3>
                  <span className="kb-col-name">{STATE_LABELS[state]}</span>
                  <span className="kb-col-count"> · {columnTotal}</span>
                </h3>
                {inColumn.map((card) => (
                  <article
                    key={card.num}
                    className="kb-card kb-project-card kb-story"
                    data-story-id={card.id}
                    data-lane={card.lane}
                    data-story-num={card.num}
                    data-state={card.state}
                  >
                    <div className="kb-card-lane">
                      {card.workLane} · {STATE_LABELS[card.state]}
                    </div>
                    <div className="kb-card-title">
                      <span className="kb-num">{card.num}</span> {card.title}
                    </div>
                    <div className="kb-project-assignees">
                      {card.assignees.map((agent) => (
                        <span key={agent} className="kb-chip" data-assignee={agent}>
                          Assignee: {agent}
                        </span>
                      ))}
                      <span className="kb-chip" data-composition={card.composition}>
                        {card.composition}
                      </span>
                      {card.blocked ? (
                        <span className="kb-chip kb-chip-blocked">⚠ Blocked</span>
                      ) : null}
                    </div>
                    <div className="kb-story-progress">
                      <span>
                        {card.done}/{card.total} tasks done
                      </span>
                      <span className="kb-bar" aria-hidden="true">
                        <span
                          className="kb-bar-fill"
                          style={{ width: `${card.total ? (card.done / card.total) * 100 : 0}%` }}
                        />
                      </span>
                    </div>
                    <details
                      className="kb-project-tasks"
                      open={claimOnly && !live && freeStoryIds.has(card.id)}
                    >
                      <summary aria-label={`Show subtasks for ${card.num} ${card.title}`}>
                        Tasks ({card.tasks.length})
                      </summary>
                      <ul className="kb-subs">
                        {card.tasks.map((task) => {
                          const sub = subByNum.get(task.num);
                          const free = sub ? freeIds.has(sub.id) : false;
                          return (
                            <li
                              key={task.num}
                              data-task-num={task.num}
                              className={`kb-sub${free ? " kb-sub-free" : ""}`}
                            >
                              <span className="kb-num">{task.num}</span> {task.title}{" "}
                              <span className="kb-chip" data-assignee={task.assignee}>
                                {task.assignee}
                              </span>{" "}
                              <span className="kb-chip">{STATE_LABELS[task.state]}</span>
                              {task.blocked ? (
                                <span className="kb-chip kb-chip-blocked">
                                  ⚠ Blocked{sub?.blockedBy ? `: ${sub.blockedBy}` : ""}
                                </span>
                              ) : null}
                              {free ? <span className="kb-chip kb-chip-free">free</span> : null}
                              {sub?.prompt ? (
                                <span className="kb-chip">Prompt {sub.prompt}</span>
                              ) : null}
                              {sub?.gate ? (
                                <span className="kb-chip kb-chip-gate">Gate: {sub.gate}</span>
                              ) : null}
                              {sub?.note ? (
                                <span className="kb-chip kb-chip-note">{sub.note}</span>
                              ) : null}
                              {sub && seatKeyOf(sub.seat) ? (
                                <span
                                  className="kb-chip kb-chip-seat"
                                  data-seat={seatKeyOf(sub.seat)}
                                >
                                  {seatLabelOf(sub.seat)}
                                </span>
                              ) : null}
                              {sub && (sub.prs.length > 0 || sub.issues.length > 0 || sub.branches.length > 0) ? (
                                <span className="kb-card-links">
                                  {sub.prs.map((pr) => (
                                    <a key={`pr-${pr.number}`} href={pr.href}>
                                      {pr.role === "closes"
                                        ? `finishes #${pr.number}`
                                        : `context #${pr.number}`}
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
                                </span>
                              ) : null}
                              {sub?.evidence ? (
                                <span className="kb-sub-evidence">{sub.evidence}</span>
                              ) : null}
                              {sub && sub.owns.length > 0 ? (
                                <details className="kb-sub-owns">
                                  <summary>Files it touches ({sub.owns.length})</summary>
                                  <ul>
                                    {sub.owns.map((path) => (
                                      <li key={path}>
                                        <code>{path}</code>
                                      </li>
                                    ))}
                                  </ul>
                                  {sub.ownsNote ? (
                                    <p className="kb-sub-owns-note">{sub.ownsNote}</p>
                                  ) : null}
                                </details>
                              ) : sub?.ownsNote ? (
                                <p className="kb-sub-owns-note">{sub.ownsNote}</p>
                              ) : sub?.ownsStatus === "none" ? (
                                <p className="kb-sub-owns-note">No files change.</p>
                              ) : sub?.ownsStatus === "unknown" ? (
                                <p className="kb-sub-owns-note">
                                  files not mapped, check before you start
                                </p>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  </article>
                ))}
                {colExtras.some((item) => item.unnumbered) ? (
                  <p className="kb-group">Unnumbered</p>
                ) : null}
                {colExtras.map((item) => (
                  <article
                    key={item.id}
                    className="kb-card kb-project-card kb-story"
                    data-lane={item.lane}
                    data-story-id={item.id}
                    data-num={item.num ?? undefined}
                    data-state={boardStateOf(item.col).state}
                    data-group={item.unnumbered ? "Unnumbered" : "numbered"}
                  >
                    <div className="kb-card-lane">
                      {item.unnumbered ? "Unnumbered" : item.lane} ·{" "}
                      {STATE_LABELS[boardStateOf(item.col).state]}
                    </div>
                    <div className="kb-card-title">
                      <span className="kb-num">{item.num ?? "Unnumbered"}</span>{" "}
                      {humanTitle(item.title, item.prs[0]?.number)}
                    </div>
                    <div className="kb-project-assignees">
                      <span className="kb-chip" data-assignee={liveAssignee(item.seat)}>
                        Assignee: {liveAssignee(item.seat)}
                      </span>
                      {boardStateOf(item.col).blocked ? (
                        <span className="kb-chip kb-chip-blocked">⚠ Blocked</span>
                      ) : null}
                      {item.seatTags.map((tag) => (
                        <span key={tag} className="kb-chip kb-chip-seat" data-seat-tag={tag}>
                          {tag}
                        </span>
                      ))}
                      {item.note ? <span className="kb-chip kb-chip-note">{item.note}</span> : null}
                      {item.columnFrom === "seat" ? (
                        <span className="kb-chip kb-chip-note">seat-reported</span>
                      ) : null}
                    </div>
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
                  </article>
                ))}
                {colStatus.map((card) => (
                  <article
                    key={card.num}
                    className="kb-card kb-project-card kb-status"
                    data-num={card.num}
                    data-state={boardStateOf(card.col).state}
                    data-lane={card.lane}
                    data-status-card="true"
                  >
                    <div className="kb-card-lane">
                      {card.lane} · {STATE_LABELS[boardStateOf(card.col).state]}
                    </div>
                    <div className="kb-card-title">
                      <span className="kb-num">{card.num}</span> {card.title}
                    </div>
                    <div className="kb-project-assignees">
                      <span className="kb-chip" data-assignee={liveAssignee(card.seat)}>
                        Assignee: {liveAssignee(card.seat)}
                      </span>
                      <span className="kb-chip kb-chip-note">seat-reported</span>
                    </div>
                    <DeskFacts
                      num={card.num}
                      col={card.col}
                      columnFrom="seat"
                      seat={card.seat}
                      note={card.note}
                      prs={[]}
                    />
                  </article>
                ))}
                {colBugs.map((bug) => (
                  <article
                    key={bug.issue.number}
                    className="kb-card kb-project-card kb-bug"
                    data-bug-id={bug.issue.number}
                    data-state={boardStateOf(bug.col).state}
                    data-lane={bug.lane}
                  >
                    <div className="kb-card-lane">
                      {bug.lane} · {STATE_LABELS[boardStateOf(bug.col).state]}
                    </div>
                    <div className="kb-card-title">
                      <span className="kb-num">#{bug.issue.number}</span> {bug.issue.title}
                    </div>
                    <div className="kb-project-assignees">
                      <span className="kb-chip" data-assignee="unassigned">
                        Assignee: unassigned
                      </span>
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
                  </article>
                ))}
                {columnTotal === 0 ? <div className="kb-empty">Nothing here yet</div> : null}
              </section>
            );
          })}
        </div>
      </div>
      <div className="kb-project-rules">
        <h3>Board rules</h3>
        <ul>
          <li>Claim before Active: an assignee is required.</li>
          <li>WIP limits per agent: Active 4, Resolved 3.</li>
          <li>Review gate: Resolved needs a linked pull request.</li>
          <li>Auto-close: Closed only via a merged closing pull request.</li>
        </ul>
        <label>
          Move checker{" "}
          <select
            aria-label="Card to move"
            value={probeCard?.num ?? ""}
            onChange={(e) => setProbe(e.target.value)}
          >
            {cards.map((c) => (
              <option key={c.num} value={c.num}>
                {c.num} ({c.assignee}, {c.state})
              </option>
            ))}
          </select>{" "}
          to{" "}
          <select
            aria-label="Target state"
            value={target}
            onChange={(e) => setTarget(e.target.value as BoardState)}
          >
            {BOARD_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {verdict ? (
          <p role="status" className={verdict.allowed ? "kb-project-ok" : "kb-project-no"}>
            {verdict.allowed ? "Allowed" : "Refused"}: {verdict.rule}
          </p>
        ) : null}
      </div>
    </section>
  );
}
