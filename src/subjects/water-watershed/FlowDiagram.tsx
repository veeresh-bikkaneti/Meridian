/**
 * Animated flow diagram — reveals one cause at a time, earlier
 * steps stay visible. Play/Pause/Replay plus manual stepping;
 * reduced motion gets a static diagram with the same captions
 * and a text list of the whole chain.
 */
import { useEffect, useRef, useState } from "react";
import { edgeKey, type FlowDiagram as Diagram } from "./diagrams.ts";

const STEP_MS = 2600;
const LABEL_LINE_CHARS = 16;
function wrapLabel(label: string): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of label.split(" ")) {
    if (current && current.length + word.length + 1 > LABEL_LINE_CHARS) {
      lines.push(current); current = word;
    } else { current = current ? `${current} ${word}` : word; }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function FlowDiagram(props: { diagram: Diagram; reduced: boolean }): React.ReactElement {
  const { diagram, reduced } = props;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const last = diagram.steps.length - 1;
  const current = diagram.steps[Math.min(step, last)];

  useEffect(() => {
    if (!playing || reduced) return;
    timer.current = window.setInterval(() => {
      setStep((s) => {
        if (s >= last) { setPlaying(false); return s; }
        return s + 1;
      });
    }, STEP_MS);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [playing, reduced, last]);

  const nodeById = new Map(diagram.nodes.map((n) => [n.id, n]));
  return (
    <section className="ww-diagram" aria-label={diagram.title}>
      <h3>🌊 {diagram.title}</h3>
      <svg viewBox="0 0 500 230" role="img" aria-label={`${diagram.title}: ${current.caption}`}
        style={{ width: "100%", height: "auto" }}>
        <defs>
          <linearGradient id="ww-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="70%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#d9f99d" />
          </linearGradient>
          <radialGradient id="ww-node-warm" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#fde68a" />
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="500" height="230" rx="18" fill="url(#ww-sky)" />
        <circle cx="452" cy="36" r="20" fill="#fbbf24" opacity="0.9" />
        <path d="M0 205 Q 90 175 190 200 T 380 198 T 500 205 V230 H0 Z" fill="#86efac" opacity="0.65" />
        <path d="M0 218 Q 120 198 250 216 T 500 216 V230 H0 Z" fill="#38bdf8" opacity="0.45" />
        {diagram.edges.map((edge) => {
          const a = nodeById.get(edge.from); const b = nodeById.get(edge.to);
          if (!a || !b) return null;
          const active = current.edges.includes(edgeKey(edge));
          return (
            <line key={edgeKey(edge)} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke={active ? "#0284c7" : "#cbd5e1"} strokeWidth={active ? 4 : 2}
              className={active && !reduced ? "ww-diagram-edge-active" : undefined} />
          );
        })}
        {diagram.nodes.map((node) => {
          const shown = current.nodes.includes(node.id);
          return (
            <g key={node.id} className="ww-diagram-node"
              opacity={shown ? 1 : 0.55}
              transform={`translate(${node.x} ${node.y})`}>
              <circle r="37" fill={shown ? "url(#ww-node-warm)" : "#fffdf5"} stroke="#0b5563" strokeWidth={shown ? 3 : 2} />
              <text textAnchor="middle" dy="2" fontSize="26">{node.icon}</text>
              <text textAnchor="middle" fontSize="13" fontWeight="800" fill="#17303f">
                {wrapLabel(node.label).map((line, i) => (
                  <tspan key={line} x="0" dy={i === 0 ? 54 : 15}>{line}</tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
      <p aria-live="polite">Step {Math.min(step, last) + 1} of {diagram.steps.length}: {current.title}. {current.caption}</p>
      <div>
        <button type="button" className="ww-lesson-btn" disabled={step === 0}
          onClick={() => setStep(Math.max(0, step - 1))}>← Previous</button>
        {!reduced ? (
          <button type="button" className="ww-lesson-btn" onClick={() => {
            if (step >= last) setStep(0);
            setPlaying(!playing);
          }}>{playing ? "⏸ Pause" : "▶ Play"}</button>
        ) : null}
        <button type="button" className="ww-lesson-btn" disabled={step >= last}
          onClick={() => setStep(Math.min(last, step + 1))}>Next →</button>
        <button type="button" className="ww-lesson-btn"
          onClick={() => { setStep(0); setPlaying(false); }}>↺ Replay</button>
        {diagram.steps.map((s, i) => (
          <button key={s.title} type="button" className="ww-lesson-btn"
            aria-label={`Go to step ${i + 1}: ${s.title}`} aria-pressed={i === step}
            onClick={() => setStep(i)}>{i + 1}</button>
        ))}
      </div>
      <details>
        <summary>Read the chain as text</summary>
        <ol>{diagram.steps.map((s) => <li key={s.title}><strong>{s.title}.</strong> {s.caption}</li>)}</ol>
      </details>
    </section>
  );
}
