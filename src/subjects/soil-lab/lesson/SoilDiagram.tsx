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
        style={{ width: "100%", maxWidth: 560, maxHeight: 230, display: "block", borderRadius: 16 }}>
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
            
            return (
              <g key={`${i}-${node}`} opacity={visible ? 1 : 0.25}>
                <circle cx={x} cy={y} r={i === shown && !reduced ? 13 : 10}
                  fill={i === shown && !reduced ? "#fde68a" : "#fff7e6"} stroke="#7c4a21" strokeWidth="3" />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#4a2c14">{i + 1}</text>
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
            <circle cx="322" cy="172" r="10" fill="#fda4af" stroke="#7c4a21" strokeWidth="2" />
            <path d="M311 166 q11 -12 22 0 l0 4 l-22 0 Z" fill="#dc2626" />
            <rect x="312" y="182" width="20" height="24" rx="9" fill="#2563eb" />
            <rect x="314" y="204" width="7" height="14" rx="3" fill="#1e3a8a" /><rect x="324" y="204" width="7" height="14" rx="3" fill="#1e3a8a" />
            <circle cx="348" cy="168" r="11" fill="#fcd9b8" stroke="#7c4a21" strokeWidth="2" />
            <path d="M336 162 q12 -12 24 0 l3 5 l-30 0 Z" fill="#f59e0b" stroke="#7c4a21" strokeWidth="2" />
            <rect x="337" y="179" width="22" height="27" rx="10" fill="#059669" />
            <rect x="340" y="204" width="7" height="14" rx="3" fill="#065f46" /><rect x="350" y="204" width="7" height="14" rx="3" fill="#065f46" />
          </g>
        </g>
      </svg>
      <ol style={{ display: "flex", flexWrap: "wrap", gap: 6, listStyle: "none", margin: "8px 0 0", padding: 0 }}>
        {nodes.map((node, i) => (
          <li key={`${i}-${node}`} aria-current={i === shown && !reduced ? "step" : undefined}
            style={{ background: i === shown && !reduced ? "#fde68a" : "#fff7e6", border: "2px solid #7c4a21", borderRadius: 999, padding: "4px 10px", fontSize: 14, fontWeight: 700, color: "#4a2c14", opacity: reduced || i <= shown ? 1 : 0.45 }}>
            {i + 1}. {node}
          </li>
        ))}
      </ol>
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
