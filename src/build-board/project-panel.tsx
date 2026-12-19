/**
 * Project management board: every story across New / Active /
 * Resolved / Closed columns by default, assignee on the card,
 * agent as a filter only — never swimlane grouping. A story
 * expands to its tasks, each with its own assignee. Dashboard
 * is story-level first, task counts second. Move checker runs
 * the shared board rules.
 */
import { useMemo, useState } from "react";
import {
  agentRegistry,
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
import type { Story, Subtask } from "./kanban-data";

const STATE_FILTERS: { key: StateFilter; label: string }[] = [
  { key: "all", label: "All states" },
  ...BOARD_STATES.map((s) => ({ key: s as StateFilter, label: STATE_LABELS[s] })),
  { key: "Blocked", label: "Blocked" },
];

export function ProjectPanel({ stories, subtasks }: { stories: Story[]; subtasks: Subtask[] }) {
  const cards = useMemo(() => taskCards(stories, subtasks), [stories, subtasks]);
  const storyList = useMemo(() => storyCards(stories, subtasks), [stories, subtasks]);
  const agents = useMemo(() => [...agentRegistry(stories), "unassigned"], [stories]);
  const dash = useMemo(() => dashboard(cards), [cards]);
  const storyDash = useMemo(() => storyDashboard(storyList), [storyList]);
  const rec = useMemo(() => reconcile(stories, subtasks, cards), [stories, subtasks, cards]);
  const [stateFilter, setStateFilter] = useState<StateFilter>("all");
  const [agentFilter, setAgentFilter] = useState("all");
  const [probe, setProbe] = useState("");
  const [target, setTarget] = useState<BoardState>("Active");
  const probeCard = cards.find((c) => c.num === probe) ?? cards[0];
  const verdict = probeCard ? evaluateMove(probeCard, target, cards) : null;
  const visible = filterStories(storyList, stateFilter, agentFilter);
  const columns = stateFilter === "all" || stateFilter === "Blocked" ? BOARD_STATES : [stateFilter];

  return (
    <section className="kb-project" aria-label="Project management board">
      <h2>Project management board</h2>
      <p className="kb-project-note">
        {rec.stories} stories · {rec.tasks} tasks reconciled, {rec.lost.length} lost ·{" "}
        {storyDash.delivered} of {storyDash.total} stories delivered · {storyDash.remaining}{" "}
        stories remaining to product delivered. Blocked is a tag, not a column.
      </p>
      <div className="kb-project-dash" aria-label="Story dashboard">
        {BOARD_STATES.map((state) => (
          <div key={state} className="kb-project-stat" data-state={state}>
            <strong>{storyDash.byState[state]}</strong>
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
          <strong>{storyDash.progressionPct}%</strong>
          <span>story progression delivered</span>
        </div>
        <div className="kb-project-stat">
          <strong>{storyDash.remaining}</strong>
          <span>stories remaining</span>
        </div>
        <div className="kb-project-stat">
          <strong>{dash.burndownRemaining}</strong>
          <span>task burndown remaining</span>
        </div>
        <div className="kb-project-stat">
          <strong>{dash.cumulativeFlow.map((f) => f.count).join(" → ")}</strong>
          <span>task cumulative by state (snapshot proxy)</span>
        </div>
        <div className="kb-project-stat">
          <strong>{dash.cycleCompletionPct}%</strong>
          <span>task cycle completion (proxy)</span>
        </div>
        <div className="kb-project-stat">
          <strong>{dash.leadCompletionPct}%</strong>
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
            return (
              <section
                key={state}
                className="kb-col kb-project-col"
                data-state={state}
                aria-label={STATE_LABELS[state]}
              >
                <h3>
                  <span className="kb-col-name">{STATE_LABELS[state]}</span>
                  <span className="kb-col-count"> · {inColumn.length}</span>
                </h3>
                {inColumn.map((card) => (
                  <article
                    key={card.num}
                    className="kb-card kb-project-card"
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
                    <details className="kb-project-tasks">
                      <summary>Tasks ({card.tasks.length})</summary>
                      <ul>
                        {card.tasks.map((task) => (
                          <li key={task.num} data-task-num={task.num}>
                            <span className="kb-num">{task.num}</span> {task.title}{" "}
                            <span className="kb-chip" data-assignee={task.assignee}>
                              {task.assignee}
                            </span>{" "}
                            <span className="kb-chip">{STATE_LABELS[task.state]}</span>
                            {task.blocked ? (
                              <span className="kb-chip kb-chip-blocked">Blocked</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </details>
                  </article>
                ))}
                {inColumn.length === 0 ? <div className="kb-empty">Nothing here yet</div> : null}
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
