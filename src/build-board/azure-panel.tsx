/**
 * Azure board panel: seat taskboard x New/Active/Resolved/Closed,
 * dashboard and rules, projected from the same ledger the board
 * below renders — so it shows seats, stories and tasks offline
 * and live alike. Move checker runs the shared board rules.
 */
import { useMemo, useState } from "react";
import {
  AZURE_STATES,
  azureCards,
  dashboard,
  evaluateMove,
  reconcile,
  seatRegistry,
  taskboard,
  type AzureState,
} from "./azure-board";
import type { Story, Subtask } from "./kanban-data";

export function AzurePanel({ stories, subtasks }: { stories: Story[]; subtasks: Subtask[] }) {
  const cards = useMemo(() => azureCards(stories, subtasks), [stories, subtasks]);
  const board = useMemo(() => taskboard(cards, seatRegistry(stories)), [cards, stories]);
  const dash = useMemo(() => dashboard(cards), [cards]);
  const rec = useMemo(() => reconcile(stories, subtasks, cards), [stories, subtasks, cards]);
  const [probe, setProbe] = useState("");
  const [target, setTarget] = useState<AzureState>("Active");
  const probeCard = cards.find((c) => c.num === probe) ?? cards[0];
  const verdict = probeCard ? evaluateMove(probeCard, target, cards) : null;

  return (
    <section className="kb-azure" aria-label="Azure board">
      <h2>Azure board</h2>
      <p className="kb-azure-note">
        {rec.stories} stories · {rec.tasks} tasks reconciled, {rec.lost.length} lost · {dash.blocked}{" "}
        blocked · {dash.unassigned} unassigned. States New → Active → Resolved → Closed,
        Blocked is a tag.
      </p>
      <div className="kb-azure-dash" aria-label="Dashboard">
        {AZURE_STATES.map((state) => (
          <div key={state} className="kb-azure-stat">
            <strong>{dash.byState[state]}</strong>
            <span>{state}</span>
            <span
              className="kb-bar"
              aria-hidden="true"
            >
              <span
                className="kb-bar-fill"
                style={{ width: `${dash.total ? (dash.byState[state] / dash.total) * 100 : 0}%` }}
              />
            </span>
          </div>
        ))}
        <div className="kb-azure-stat">
          <strong>{dash.burndownRemaining}</strong>
          <span>burndown remaining</span>
        </div>
        <div className="kb-azure-stat">
          <strong>{dash.cycleCompletionPct}%</strong>
          <span>cycle completion (proxy)</span>
        </div>
        <div className="kb-azure-stat">
          <strong>{dash.leadCompletionPct}%</strong>
          <span>lead completion (proxy)</span>
        </div>
        <div className="kb-azure-stat">
          <strong>{dash.cumulativeFlow.map((f) => f.count).join(" → ")}</strong>
          <span>cumulative by state (snapshot proxy)</span>
        </div>
      </div>
      <div className="kb-azure-rules">
        <h3>Board rules</h3>
        <ul>
          <li>Claim before Active: an owner seat is required.</li>
          <li>WIP limits per seat: Active 4, Resolved 3.</li>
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
                {c.num} ({c.seat}, {c.state})
              </option>
            ))}
          </select>{" "}
          to{" "}
          <select
            aria-label="Target state"
            value={target}
            onChange={(e) => setTarget(e.target.value as AzureState)}
          >
            {AZURE_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        {verdict ? (
          <p role="status" className={verdict.allowed ? "kb-azure-ok" : "kb-azure-no"}>
            {verdict.allowed ? "Allowed" : "Refused"}: {verdict.rule}
          </p>
        ) : null}
      </div>
      {[...board.entries()].map(([seat, cols]) => (
        <section key={seat} className="kb-swimlane" data-azure-seat={seat} aria-label={`${seat} lane`}>
          <h3 className="kb-swimlane-label">{seat}</h3>
          <div className="kb-swimlane-scroll">
            <div className="kb-swimlane-cols kb-azure-cols">
              {AZURE_STATES.map((state) => (
                <section key={state} className="kb-col" data-azure-state={state}>
                  <h4>
                    {seat} — {state} · {cols.get(state)?.length ?? 0}
                  </h4>
                  {(cols.get(state) ?? []).map((card) => (
                    <article key={card.num} className="kb-card kb-azure-card" data-num={card.num}>
                      <div className="kb-card-lane">
                        {card.workLane} · story {card.storyNum}
                      </div>
                      <div className="kb-card-title">
                        <span className="kb-num">{card.num}</span> {card.title}
                      </div>
                      {card.blocked ? <span className="kb-chip kb-chip-blocked">Blocked</span> : null}
                    </article>
                  ))}
                </section>
              ))}
            </div>
          </div>
        </section>
      ))}
    </section>
  );
}
