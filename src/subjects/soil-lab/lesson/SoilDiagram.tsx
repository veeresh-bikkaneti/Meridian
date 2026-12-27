/** Animated progressive flow diagram: warm storybook SVG, one step
 * draws at a time, full controls, reduced-motion static equivalent. */
import { useEffect, useRef, useState } from "react";
import type { SoilDiagramData } from "./diagrams.ts";

export const DIAGRAM_STEP_MS = 1800;
export const DIAGRAM_MOVE_MS = 700;
const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer" } as const;

export function SoilDiagram({ data, reduced }: { data: SoilDiagramData; reduced: boolean }) {
  const [step, setStep] = useState(reduced ? data.steps.length - 1 : 0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => { if (reduced) { setPlaying(false); setStep(data.steps.length - 1); } }, [reduced, data]);
  const play = () => {
    if (playing) { setPlaying(false); if (timer.current) clearInterval(timer.current); return; }
    setPlaying(true);
    timer.current = setInterval(() => setStep((s) => {
      if (s >= data.steps.length - 1) { if (timer.current) clearInterval(timer.current); setPlaying(false); return s; }
      return s + 1;
    }), DIAGRAM_STEP_MS);
  };
  const nodes = [data.steps[0]!.from, ...data.steps.map((s) => s.to)];
  const shown = reduced ? data.steps.length : step + 1;
  return (
    <section aria-label={data.title} style={{ background: "linear-gradient(180deg,#fef3c7,#ffedd5)", borderRadius: 20, padding: 16 }}>
      <h4 style={{ margin: "0 0 8px", color: "#4a2c14" }}>🌱 {data.title}</h4>
      <svg viewBox={`0 0 360 ${nodes.length * 64}`} role="img" aria-label={`${data.title}: ${data.steps.map((s) => s.explanation).join(" ")}`} style={{ width: "100%", maxWidth: 420, display: "block" }}>
        {data.steps.slice(0, shown).map((s, i) => (
          <g key={s.label}>
            <line x1="40" y1={32 + i * 64} x2="40" y2={96 + i * 64} stroke="#d97706" strokeWidth={i === step && !reduced ? 4 : 2.5} strokeDasharray="64" strokeDashoffset={reduced ? 0 : undefined}>
              {!reduced && i === step ? <animate attributeName="stroke-dashoffset" from="64" to="0" dur={`${DIAGRAM_MOVE_MS}ms`} fill="freeze" /> : null}
            </line>
            {!reduced && i === step ? <circle r="7" fill="#38bdf8"><animateMotion dur={`${DIAGRAM_MOVE_MS}ms`} path={`M40 ${32 + i * 64} L40 ${96 + i * 64}`} fill="freeze" /></circle> : null}
            <text x="56" y={68 + i * 64} fontSize="12" fill="#7c4a21">{s.label}</text>
          </g>
        ))}
        {nodes.slice(0, shown + 1).map((node, i) => (
          <g key={node} opacity={reduced || i <= step + 1 ? 1 : 0.35}>
            <circle cx="40" cy={32 + i * 64} r="16" fill={i === step + 1 ? "#fbbf24" : "#a7f3d0"} stroke="#7c4a21" strokeWidth="2" />
            <text x="40" y={37 + i * 64} textAnchor="middle" fontSize="13">{i + 1}</text>
            <text x="64" y={37 + i * 64} fontSize="14" fontWeight="700" fill="#4a2c14">{node}</text>
          </g>
        ))}
      </svg>
      <p aria-live="polite" style={{ color: "#4a2c14" }}>
        Step {shown} of {data.steps.length}: {data.steps[shown - 1]!.explanation}
      </p>
      <ol style={{ color: "#4a2c14" }}>{data.steps.slice(0, shown).map((s) => <li key={s.label}>{s.from} → {s.to}: {s.explanation}</li>)}</ol>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {!reduced ? <button type="button" style={btn} onClick={play}>{playing ? "⏸ Pause" : "▶ Play"}</button> : null}
        <button type="button" style={btn} onClick={() => setStep(Math.max(0, step - 1))}>← Previous</button>
        <button type="button" style={btn} onClick={() => setStep(Math.min(data.steps.length - 1, step + 1))}>Next →</button>
        <button type="button" style={btn} onClick={() => { setStep(0); }}>↺ Replay</button>
        {data.steps.map((s, i) => (
          <button key={s.label} type="button" style={btn} aria-label={`Go to step ${i + 1}`} aria-current={i === step} onClick={() => setStep(i)}>{i + 1}</button>
        ))}
      </div>
    </section>
  );
}
