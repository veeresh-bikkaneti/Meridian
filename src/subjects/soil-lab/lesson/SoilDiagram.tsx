/** Animated progressive flow: the topic's storybook plate as the
 * scene backdrop, a winding path the explorer walks step by step
 * (rain, roots, sun and layered earth drawn over it), wide readable
 * labels, and each step visibly causing the next. Reduced motion:
 * complete static scene, manual steps only. */
import { useEffect, useRef, useState } from "react";
import type { SoilDiagramData } from "./diagrams.ts";

export const DIAGRAM_STEP_MS = 1800;
export const DIAGRAM_MOVE_MS = 700;
const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer" } as const;

/** Split a label into at most two balanced lines for its pill. */
export function wrapLabel(label: string): string[] {
  if (label.length <= 16) return [label];
  const parts = label.split(" ");
  let first = "";
  for (const part of parts) {
    if (first && (first + " " + part).length > Math.ceil(label.length / 2)) break;
    first = first ? `${first} ${part}` : part;
  }
  return [first, label.slice(first.length).trim()];
}

export function SoilDiagram({ data, reduced, activeStep, plateSrc }: {
  data: SoilDiagramData; reduced: boolean; activeStep?: number; plateSrc?: string;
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
  // Winding path across the scene: up to 4 nodes alternate
  // high/low; longer flows serpentine in two rows so the wide
  // label pills never overlap at 390px.
  const cols = nodes.length > 4 ? Math.ceil(nodes.length / 2) : nodes.length;
  const pos = nodes.map((_, i) => {
    if (nodes.length > 4) {
      const row = Math.floor(i / cols);
      const col = row === 0 ? i : cols - 1 - (i - cols);
      return { x: 62 + (col * 296) / Math.max(1, cols - 1), y: row === 0 ? 86 : 162 };
    }
    return { x: 52 + (i * 316) / Math.max(1, nodes.length - 1), y: i % 2 === 0 ? 150 : 84 };
  });
  const walker = pos[Math.min(shown, nodes.length - 1)]!;
  return (
    <section aria-label={data.title} style={{ background: "linear-gradient(180deg,#fef3c7,#ffedd5)", borderRadius: 20, padding: 12 }}>
      <h4 style={{ margin: "0 0 8px", color: "#4a2c14" }}>🌱 {data.title}</h4>
      <svg viewBox="0 0 420 248" role="img"
        aria-label={`${data.title}: ${data.steps.map((s) => s.explanation).join(" ")}`}
        style={{ width: "100%", maxWidth: 560, display: "block", borderRadius: 16 }}>
        <defs>
          <linearGradient id={`sky-${data.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bae6fd" /><stop offset="1" stopColor="#fef9c3" />
          </linearGradient>
          <clipPath id={`scene-${data.id}`}><rect width="420" height="248" rx="16" /></clipPath>
        </defs>
        <g clipPath={`url(#scene-${data.id})`}>
          <rect width="420" height="248" fill={`url(#sky-${data.id})`} />
          {plateSrc ? <image href={plateSrc} width="420" height="248" preserveAspectRatio="xMidYMid slice" opacity="0.55" /> : null}
          <circle cx="382" cy="34" r="22" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
          {/* Layered earth the path travels over */}
          <path d="M0 196 Q 105 182 210 196 T 420 196 L420 248 L0 248 Z" fill="#92400e" opacity="0.85" />
          <path d="M0 218 Q 105 206 210 218 T 420 218 L420 248 L0 248 Z" fill="#57534e" opacity="0.9" />
          {/* Rain + roots: the causes at work in every scene */}
          {[70, 150, 240, 330].map((x) => (
            <g key={x} stroke="#0284c7" strokeWidth="3" strokeLinecap="round" opacity="0.8">
              <path d={`M${x} 18 l-6 14`}>
                {!reduced ? <animate attributeName="opacity" values="0.2;1;0.2" dur="1.6s" repeatCount="indefinite" /> : null}
              </path>
              <path d={`M${x + 16} 30 l-6 14`} />
            </g>
          ))}
          {[90, 210, 320].map((x) => (
            <path key={x} d={`M${x} 196 q -10 16 -22 24 M${x} 196 q 0 18 -6 30 M${x} 196 q 12 14 22 20`}
              fill="none" stroke="#365314" strokeWidth="2.5" strokeLinecap="round" />
          ))}
          {/* The cause -> effect path */}
          <path d={pos.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ")}
            fill="none" stroke="#fff7e6" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          <path d={pos.slice(0, shown + 1).map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ")}
            fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="10 7">
            {!reduced && playing ? <animate attributeName="stroke-dashoffset" from="34" to="0" dur={`${DIAGRAM_MOVE_MS}ms`} repeatCount="indefinite" /> : null}
          </path>
          {nodes.map((node, i) => {
            const { x, y } = pos[i]!;
            const visible = reduced || i <= shown;
            const lines = wrapLabel(node);
            const pillW = Math.max(74, Math.max(...lines.map((l) => l.length)) * 7.4 + 18);
            const pillX = Math.max(4, Math.min(420 - pillW - 4, x - pillW / 2));
            const pillY = y < 120 ? y - 52 : y + 18;
            return (
              <g key={`${i}-${node}`} opacity={visible ? 1 : 0.25}>
                <circle cx={x} cy={y} r={i === shown && !reduced ? 13 : 10}
                  fill={i === shown && !reduced ? "#fde68a" : "#fff7e6"} stroke="#7c4a21" strokeWidth="3" />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#4a2c14">{i + 1}</text>
                <rect x={pillX} y={pillY} width={pillW} height={lines.length > 1 ? 36 : 24} rx="12"
                  fill="#fff7e6" stroke="#7c4a21" strokeWidth={i === shown && !reduced ? 3 : 1.8} />
                {lines.map((line, li) => (
                  <text key={li} x={pillX + pillW / 2} y={pillY + (lines.length > 1 ? 15 + li * 15 : 17)}
                    textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#4a2c14">{line}</text>
                ))}
                {i > 0 && visible && i === shown ? (
                  <text x={(pos[i - 1]!.x + x) / 2} y={(pos[i - 1]!.y + y) / 2 - 10}
                    textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#075985"
                    stroke="#fff7e6" strokeWidth="3" paintOrder="stroke">{data.steps[i - 1]!.label}</text>
                ) : null}
              </g>
            );
          })}
          {/* Explorer + scientist walk the path to the current step */}
          <g style={{ transform: `translate(${walker.x - 330}px, ${walker.y - 196}px)`, transition: reduced ? undefined : `transform ${DIAGRAM_MOVE_MS}ms ease` }}>
            <circle cx="322" cy="176" r="9" fill="#fda4af" stroke="#7c4a21" strokeWidth="2" />
            <path d="M322 185 l0 14 M322 190 l-10 8 M322 190 l10 8 M322 199 l-8 12 M322 199 l8 12" stroke="#1d4ed8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <circle cx="344" cy="170" r="10" fill="#fcd9b8" stroke="#7c4a21" strokeWidth="2" />
            <path d="M334 164 q10 -10 20 0" fill="#f59e0b" stroke="#7c4a21" strokeWidth="2" />
            <path d="M344 180 l0 18 M344 186 l12 -6 M344 198 l-8 13 M344 198 l8 13" stroke="#047857" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        </g>
      </svg>
      <p aria-live="polite" style={{ color: "#4a2c14", margin: "8px 0" }}>
        Step {shown} of {data.steps.length}: {data.steps[shown - 1]!.explanation}
      </p>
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
