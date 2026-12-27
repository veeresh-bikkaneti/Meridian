/**
 * Wildlife flow diagram — one data-driven, learner-controlled
 * cause-and-effect chain per topic. Reveal one step at a
 * time; Previous / Next / Play / Pause / Replay; stops at
 * the final step; never autoplays. Reduced motion shows the
 * same steps statically with manual stepping. A polite live
 * region announces each step; a text equivalent lists the
 * whole chain. Colour never carries meaning alone: the
 * active step is also labelled and outlined.
 */
import { useEffect, useRef, useState } from "react";
import type { DiagramStep } from "../lesson-prose.ts";

const NODE_ICONS: Record<string, string> = {
  sun: "☀️", plants: "🌿", water: "💧", shelter: "🪵", space: "🌾",
  trail: "🐾", prints: "🐾", pellets: "•", rub: "🌳", bird: "🐦",
  marks: "🔎", key: "🗝️", mice: "🐭", owls: "🦉", decomposers: "🍄",
  deer: "🦌", food: "🌿", seasons: "🍂", north: "🧭", stopover: "🪶",
  south: "🌴", road: "🛣️", corridor: "🌉", map: "🗺️", habitat: "🏞️",
  buffer: "🌱", watch: "👀", loop: "🔁",
};

export function FlowDiagram({
  steps,
  reduced,
  title,
}: {
  steps: DiagramStep[];
  reduced: boolean;
  title: string;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [steps]);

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
  const allNodes = [...new Set(steps.flatMap((s) => s.nodes))];

  return (
    <figure className="wl-diagram" aria-label={title}>
      <div className="wl-diagram-scene" aria-hidden="true">
        {allNodes.map((node) => {
          const active = current.nodes.includes(node);
          return (
            <span
              key={node}
              className={active ? "wl-node wl-node-active" : "wl-node"}
            >
              <span className="wl-node-icon">{NODE_ICONS[node] ?? "🌿"}</span>
              <span className="wl-node-label">{node.replace(/-/g, " ")}</span>
            </span>
          );
        })}
      </div>
      <figcaption className="wl-diagram-caption" aria-live="polite">
        Step {step + 1} of {steps.length}: <strong>{current.title}.</strong>{" "}
        {current.caption}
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
              <strong>{s.title}.</strong> {s.caption}
            </li>
          ))}
        </ol>
      </details>
    </figure>
  );
}
