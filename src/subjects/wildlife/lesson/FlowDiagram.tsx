/**
 * Wildlife flow diagram — one data-driven, learner-controlled
 * workflow per topic, traced stage by stage: warm stage cards
 * joined by directional, labelled connectors, the traced path
 * drawing itself as each step lands, and a return connector
 * closing the loop on cyclic topics (food webs, populations,
 * migration, management). Plain markup and CSS — no diagram
 * library. Previous / Next / Play / Pause / Replay; stops at
 * the final step; never autoplays. Reduced motion shows the
 * same steps statically with manual stepping. A polite live
 * region announces each step; a text equivalent lists the
 * whole chain. Colour never carries meaning alone: the
 * current stage is labelled "now", finished stages carry a
 * tick, and every connector keeps its words.
 *
 * Narration sync is optional: pass `narrationParagraph` (the
 * paragraph currently being read) with `stepNarrationParagraphs`
 * (which paragraph each step follows, parallel to
 * workflow.steps) and the diagram jumps to that paragraph's
 * first step. Without them it is purely learner-controlled.
 */
import { useEffect, useRef, useState } from "react";
import {
  workflowIsCyclic,
  type WildlifeWorkflowDiagram,
  type WildlifeWorkflowStep,
} from "./diagram-steps.ts";

const STAGE_ICONS: [string, string][] = [
  ["sun", "☀️"], ["plant", "🌿"], ["food", "🌿"], ["water", "💧"],
  ["shelter", "🪵"], ["space", "🌾"], ["habitat", "🏞️"], ["rain", "🌧️"],
  ["mud", "🐾"], ["print", "🐾"], ["sign", "🔎"], ["visitor", "🦝"],
  ["leave", "🍃"], ["animal", "🐦"], ["mark", "🔎"], ["key", "🗝️"],
  ["choose", "🔀"], ["pair", "🔀"], ["name", "🏷️"], ["mice", "🐭"],
  ["owl", "🦉"], ["decomposer", "🍄"], ["population", "🦌"],
  ["growth", "📈"], ["season", "🍂"], ["capacity", "⚖️"],
  ["breeding", "🪺"], ["stopover", "🪶"], ["wintering", "🌴"],
  ["road", "🛣️"], ["corridor", "🌉"], ["inventory", "🗺️"],
  ["protect", "🛡️"], ["restore", "🌱"], ["monitor", "👀"],
  ["adapt", "🔁"],
];

function iconFor(stage: string): string {
  const lower = stage.toLowerCase();
  return STAGE_ICONS.find(([word]) => lower.includes(word))?.[1] ?? "🌿";
}

export function FlowDiagram({
  workflow,
  reduced,
  title,
  narrationParagraph,
  stepNarrationParagraphs,
}: {
  workflow: WildlifeWorkflowDiagram;
  reduced: boolean;
  title: string;
  narrationParagraph?: string;
  stepNarrationParagraphs?: readonly string[];
}) {
  const { steps } = workflow;
  const cyclic = workflowIsCyclic(workflow);
  const stages = [...new Set(steps.flatMap((s) => [s.from, s.to]))];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [workflow]);

  // Optional narration sync: follow the paragraph being read.
  useEffect(() => {
    if (!narrationParagraph || !stepNarrationParagraphs) return;
    const index = stepNarrationParagraphs.indexOf(narrationParagraph);
    if (index >= 0) {
      setPlaying(false);
      setStep(index);
    }
  }, [narrationParagraph, stepNarrationParagraphs]);

  useEffect(() => {
    if (!playing || reduced) return;
    timer.current = window.setInterval(() => {
      setStep((s) => {
        if (s >= steps.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 2600);
    return () => {
      if (timer.current !== null) window.clearInterval(timer.current);
    };
  }, [playing, reduced, steps.length]);

  const current = steps[step]!;
  const connectorClass = (edgeIndex: number) =>
    edgeIndex === step
      ? "wl-connector wl-connector-current"
      : edgeIndex < step
        ? "wl-connector wl-connector-traced"
        : "wl-connector";
  const stageClass = (stage: string, index: number) =>
    stage === current.to
      ? "wl-stage wl-stage-now"
      : index <= step
        ? "wl-stage wl-stage-done"
        : "wl-stage";

  const connector = (edge: WildlifeWorkflowStep, edgeIndex: number, back = false) => (
    <span key={`edge-${edgeIndex}`} className={connectorClass(edgeIndex)}>
      <span className="wl-connector-line" aria-hidden="true">
        {edgeIndex === step && <span className="wl-connector-dot" />}
      </span>
      <span className="wl-connector-arrow" aria-hidden="true">
        {back ? "↩" : "➜"}
      </span>
      <span className="wl-connector-label">
        {back ? `${edge.label} — back to ${edge.to}` : edge.label}
      </span>
    </span>
  );

  return (
    <figure
      className={reduced ? "wl-diagram wl-diagram-reduced" : "wl-diagram"}
      aria-label={`${title}: ${workflow.title}`}
    >
      <div className="wl-diagram-scene" aria-hidden="true">
        {stages.map((stage, i) => {
          const cls = stageClass(stage, i);
          return (
            <span key={stage} className="wl-stage-wrap">
              <span className={cls}>
                <span className="wl-node-icon">{iconFor(stage)}</span>
                <span className="wl-node-label">{stage}</span>
                <span className="wl-stage-badge">
                  {cls.includes("now") ? "● now" : i <= step ? "✓" : `${i + 1}`}
                </span>
              </span>
              {i < stages.length - 1 && connector(steps[i]!, i)}
            </span>
          );
        })}
        {cyclic && (
          <span className="wl-loop-back">
            {connector(steps.at(-1)!, steps.length - 1, true)}
          </span>
        )}
      </div>
      <figcaption className="wl-diagram-caption" aria-live="polite">
        Step {step + 1} of {steps.length}:{" "}
        <strong>
          {current.from} ➜ {current.to} ({current.label}).
        </strong>{" "}
        {current.explanation}
        {cyclic && step === steps.length - 1
          ? " The loop closes — it starts again."
          : ""}
      </figcaption>
      <div className="wl-controls" role="group" aria-label="Diagram controls">
        <button
          type="button" className="wl-btn" disabled={step === 0}
          onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}
        >
          ← Previous
        </button>
        {playing ? (
          <button type="button" className="wl-btn" onClick={() => setPlaying(false)}>
            ⏸ Pause
          </button>
        ) : (
          <button
            type="button" className="wl-btn" disabled={reduced}
            onClick={() => { if (step >= steps.length - 1) setStep(0); setPlaying(true); }}
          >
            ▶ Play
          </button>
        )}
        <button
          type="button" className="wl-btn" disabled={step >= steps.length - 1}
          onClick={() => { setPlaying(false); setStep((s) => Math.min(steps.length - 1, s + 1)); }}
        >
          Next →
        </button>
        <button
          type="button" className="wl-btn"
          onClick={() => { setPlaying(false); setStep(0); }}
        >
          ↺ Replay
        </button>
      </div>
      <details className="wl-diagram-text">
        <summary>Read the whole chain as text</summary>
        <ol>
          {steps.map((s, i) => (
            <li key={i}>
              <strong>
                {s.from} ➜ {s.to} ({s.label}).
              </strong>{" "}
              {s.explanation}
            </li>
          ))}
        </ol>
        {cyclic && <p>The last step loops back to {steps.at(-1)!.to}.</p>}
      </details>
    </figure>
  );
}
