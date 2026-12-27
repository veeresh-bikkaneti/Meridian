/** Animated progressive flow: a warm illustrated soil scene where
 * each step visibly causes the next — sun, rain, roots, layered
 * earth and the child explorer — never a numbered flowchart.
 * Reduced motion: complete static scene, manual steps only. */
import { useEffect, useRef, useState } from "react";
import type { SoilDiagramData } from "./diagrams.ts";

export const DIAGRAM_STEP_MS = 1800;
export const DIAGRAM_MOVE_MS = 700;
const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer" } as const;
const BANDS = ["#65a30d", "#92400e", "#b45309", "#d6d3d1", "#78716c"];

/** Wrap a node label to at most two lines that fit the chip at
 * 390px — never truncated, never overflowing the chip. */
function wrapLabel(node: string): string[] {
  if (node.length <= 20) return [node];
  const words = node.split(" ");
  let first = "";
  while (words.length > 1 && (first + " " + words[0]).trim().length <= 18)
    first = (first + " " + words.shift()).trim();
  return [first || words.shift()!, words.join(" ")];
}

export function SoilDiagram({ data, reduced, activeStep }: {
  data: SoilDiagramData; reduced: boolean; activeStep?: number;
}) {
  const last = data.steps.length - 1;
  const [step, setStep] = useState(reduced ? last : 0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const clearTimer = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setPlaying(false); };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  useEffect(() => { if (reduced) { clearTimer(); setStep(last); } }, [reduced, last]);
  useEffect(() => {
    if (activeStep !== undefined && !reduced) { clearTimer(); setStep(Math.max(0, Math.min(last, activeStep))); }
  }, [activeStep, reduced, last]);
  const startTimer = () => {
    clearTimer(); setPlaying(true);
    timer.current = setInterval(() => setStep((s) => {
      if (s >= last) { clearTimer(); return s; }
      return s + 1;
    }), DIAGRAM_STEP_MS);
  };
  const manual = (next: number) => { clearTimer(); setStep(Math.max(0, Math.min(last, next))); };
  const shown = reduced ? data.steps.length : step + 1;
  const nodes = [data.steps[0]!.from, ...data.steps.map((s) => s.to)];
  return (
    <section aria-label={data.title} style={{ background: "linear-gradient(180deg,#fef3c7,#ffedd5)", borderRadius: 20, padding: 16 }}>
      <h4 style={{ margin: "0 0 8px", color: "#4a2c14" }}>🌱 {data.title}</h4>
      <svg viewBox={`0 0 420 ${120 + nodes.length * 44}`} role="img"
        aria-label={`${data.title}: ${data.steps.map((s) => s.explanation).join(" ")}`}
        style={{ width: "100%", maxWidth: 460, display: "block", borderRadius: 16 }}>
        <defs>
          <linearGradient id={`sky-${data.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#fef9c3" />
          </linearGradient>
        </defs>
        <rect width="420" height={120 + nodes.length * 44} fill={`url(#sky-${data.id})`} />
        <circle cx="386" cy="34" r="22" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
        {nodes.map((node, i) => {
          const y = 84 + i * 44;
          const labelLines = wrapLabel(node);
          const visible = reduced || i <= shown;
          return (
            <g key={`${i}-${node}`} opacity={visible ? 1 : 0.18}>
              <path d={`M0 ${y} Q 105 ${y - 16} 210 ${y} T 420 ${y} L420 ${y + 44} L0 ${y + 44} Z`}
                fill={BANDS[i % BANDS.length]} opacity={0.55 + i * 0.08} />
              <rect x="6" y={y - 2} width="176" height="38" rx="19" fill={i === shown && !reduced ? "#fde68a" : "#fff7e6"}
                stroke="#7c4a21" strokeWidth={i === shown && !reduced ? 3.5 : 2} />
              <text x="94" y={y + (labelLines.length > 1 ? 13 : 22)} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#4a2c14">
                {labelLines.map((line, li) => (
                  <tspan key={line} x="94" dy={li === 0 ? 0 : 15}>{line}</tspan>
                ))}
              </text>
              {i > 0 && visible ? (
                <g>
                  <path d={`M94 ${y - 26} q 10 12 0 24`} fill="none" stroke="#0284c7" strokeWidth="3.5" strokeLinecap="round">
                    {!reduced && i === shown ? <animate attributeName="stroke-dashoffset" from="30" to="0" dur={`${DIAGRAM_MOVE_MS}ms`} fill="freeze" /> : null}
                  </path>
                  <circle cx="94" cy={y - 4} r="5" fill="#38bdf8" />
                  <text x="192" y={y + 4} fontSize="13" fontWeight="600" fill="#7c4a21">{data.steps[i - 1]!.label}</text>
                </g>
              ) : null}
              <path d={`M330 ${y + 8} q -8 14 -18 20 M330 ${y + 8} q 2 16 -4 24 M330 ${y + 8} q 10 12 18 18`}
                fill="none" stroke="#365314" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="330" cy={y + 2} r="9" fill="#fda4af" stroke="#7c4a21" strokeWidth="2" />
              <path d={`M330 ${y + 11} l0 14 M330 ${y + 16} l-10 8 M330 ${y + 16} l10 8`} stroke="#1d4ed8" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      <p aria-live="polite" style={{ color: "#4a2c14" }}>
        Step {shown} of {data.steps.length}: {data.steps[shown - 1]!.explanation}
      </p>
      <ol style={{ color: "#4a2c14" }}>
        {data.steps.slice(0, shown).map((s, i) => <li key={`${i}-${s.label}`}>{s.from} → {s.to}: {s.explanation}</li>)}
      </ol>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {!reduced ? <button type="button" style={btn} onClick={() => (playing ? clearTimer() : startTimer())}>{playing ? "⏸ Pause" : "▶ Play"}</button> : null}
        <button type="button" style={btn} onClick={() => manual(step - 1)}>← Previous</button>
        <button type="button" style={btn} onClick={() => manual(step + 1)}>Next →</button>
        <button type="button" style={btn} onClick={() => { if (reduced) { setStep(last); } else { setStep(0); startTimer(); } }}>↺ Replay</button>
        {data.steps.map((s, i) => (
          <button key={`${i}-${s.label}`} type="button" style={btn} aria-label={`Go to step ${i + 1}`} aria-current={i === step} onClick={() => manual(i)}>{i + 1}</button>
        ))}
      </div>
    </section>
  );
}
