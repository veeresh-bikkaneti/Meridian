import { useState } from "react";
import type { ForestSharedWorkflow } from "../workflow-steps.ts";
/** Topic-specific animated cause-and-effect flow scenes, drawn
 * (no emoji): each step reveals the next drawn element — canopy
 * layers, Biltmore alignment, clinometer triangle, succession
 * growth, plot grid, log rings, low fire. Reduced motion shows
 * the complete static scene; the caller steps manually. */
const LABELS: Record<string, string> = {
  "forest:meet-the-forest": "Sunlight reaches the canopy, leaves make food, shade falls, homes form in the layers",
  "forest:trunk-diameter": "Biltmore stick held at a set distance, edge aligned with the trunk, far side sighted, diameter read",
  "forest:tree-height": "Horizontal distance measured, eye-level line drawn, clinometer sights the top, height computed",
  "forest:succession": "Disturbance opens the ground, first plants arrive, shrubs and young trees follow, mature forest returns",
  "forest:spacing-and-plots": "Sample plot marked, trees counted, count expanded to an acre, spacing judged",
  "forest:basal-area-and-volume": "Trunk face measured, basal areas added, expanded per acre, log volume estimated",
  "forest:fire-and-stewardship": "Goal set, surface fuel checked, trained crew runs a low fire, regrowth is watched",
};
function Tree({ x, h, tone }: { x: number; h: number; tone: string }) {
  return (<g><rect x={x - 5} y={150 - h * 0.35} width="10" height={h * 0.35} rx="4" fill="#7c4a21" />
    <circle cx={x} cy={150 - h * 0.62} r={h * 0.34} fill={tone} />
    <circle cx={x - h * 0.22} cy={150 - h * 0.45} r={h * 0.24} fill={tone} opacity="0.85" />
    <circle cx={x + h * 0.22} cy={150 - h * 0.45} r={h * 0.24} fill={tone} opacity="0.85" /></g>);
}
function Scene({ topicId, step }: { topicId: string; step: number }) {
  const on = (n: number) => step >= n;
  switch (topicId) {
    case "forest:trunk-diameter": return (<g>
      <Tree x={400} h={150} tone="#2e7d32" />
      {on(0) && <g><circle cx="150" cy="70" r="16" fill="#fcd9b8" stroke="#7c4a21" strokeWidth="3" /><rect x="134" y="86" width="32" height="42" rx="14" fill="#2563eb" /></g>}
      {on(1) && <rect x="185" y="82" width="150" height="14" rx="7" fill="#d97706" stroke="#7c4a21" strokeWidth="3" />}
      {on(2) && <g stroke="#0284c7" strokeWidth="4" strokeDasharray="9 7"><path d="M166 70 L392 70" /><path d="M166 70 L418 96" /></g>}
      {on(3) && <g><rect x="452" y="52" width="130" height="44" rx="14" fill="#fff7e6" stroke="#7c4a21" strokeWidth="3" /><text x="517" y="81" textAnchor="middle" fontSize="19" fontWeight="800" fill="#4a2c14">diameter</text></g>}
    </g>);
    case "forest:tree-height": return (<g>
      <Tree x={500} h={165} tone="#1b5e20" />
      {on(0) && <g><path d="M110 152 L500 152" stroke="#7c4a21" strokeWidth="5" strokeDasharray="12 8" /><text x="300" y="140" textAnchor="middle" fontSize="17" fontWeight="700" fill="#4a2c14">horizontal distance</text></g>}
      {on(1) && <path d="M110 92 L500 92" stroke="#0284c7" strokeWidth="4" strokeDasharray="9 7" />}
      {on(2) && <g><circle cx="110" cy="82" r="15" fill="#fcd9b8" stroke="#7c4a21" strokeWidth="3" /><rect x="95" y="97" width="30" height="40" rx="13" fill="#059669" /><path d="M125 82 L500 18" stroke="#dc2626" strokeWidth="4" /></g>}
      {on(3) && <path d="M110 92 L500 92 L500 18 Z" fill="#fde68a" opacity="0.45" />}
    </g>);
    case "forest:succession": return (<g>
      {on(0) && <g><rect x="40" y="138" width="90" height="14" rx="7" fill="#57534e" /><path d="M60 138 l18 -22 M95 138 l-12 -18" stroke="#78716c" strokeWidth="6" strokeLinecap="round" /></g>}
      {on(1) && <g stroke="#65a30d" strokeWidth="5" strokeLinecap="round"><path d="M200 150 q-6 -26 -18 -34 M212 150 q0 -30 8 -42 M224 150 q8 -24 20 -30" fill="none" /></g>}
      {on(2) && <><Tree x={350} h={78} tone="#7cb342" /><Tree x={440} h={105} tone="#558b2f" /></>}
      {on(3) && <Tree x={555} h={165} tone="#1b5e20" />}
    </g>);
    case "forest:spacing-and-plots": return (<g>
      {on(0) && <rect x="90" y="34" width="300" height="112" fill="none" stroke="#d97706" strokeWidth="5" strokeDasharray="12 8" />}
      {on(1) && <>{[150, 240, 330].map((x) => <Tree key={x} x={x} h={92} tone="#2e7d32" />)}</>}
      {on(2) && <g><rect x="440" y="40" width="150" height="52" rx="14" fill="#fff7e6" stroke="#7c4a21" strokeWidth="3" /><text x="515" y="73" textAnchor="middle" fontSize="19" fontWeight="800" fill="#4a2c14">trees / acre</text></g>}
      {on(3) && <path d="M150 158 L240 158 M240 158 L330 158" stroke="#0284c7" strokeWidth="5" />}
    </g>);
    case "forest:basal-area-and-volume": return (<g>
      {on(0) && <g><circle cx="170" cy="92" r="58" fill="#d6a05a" stroke="#7c4a21" strokeWidth="5" /><circle cx="170" cy="92" r="40" fill="none" stroke="#a16207" strokeWidth="4" /><circle cx="170" cy="92" r="22" fill="none" stroke="#a16207" strokeWidth="4" /></g>}
      {on(1) && <g fontSize="34" fontWeight="900" fill="#4a2c14"><text x="258" y="104">+</text><circle cx="330" cy="92" r="34" fill="#d6a05a" stroke="#7c4a21" strokeWidth="4" /></g>}
      {on(2) && <g><rect x="400" y="38" width="170" height="46" rx="14" fill="#fff7e6" stroke="#7c4a21" strokeWidth="3" /><text x="485" y="68" textAnchor="middle" fontSize="18" fontWeight="800" fill="#4a2c14">basal area / acre</text></g>}
      {on(3) && <g><rect x="420" y="108" width="150" height="38" rx="19" fill="#92400e" /><ellipse cx="570" cy="127" rx="18" ry="19" fill="#d6a05a" stroke="#7c4a21" strokeWidth="3" /></g>}
    </g>);
    case "forest:fire-and-stewardship": return (<g>
      <Tree x={520} h={150} tone="#2e7d32" /><Tree x={120} h={120} tone="#388e3c" />
      {on(0) && <g><circle cx="320" cy="46" r="24" fill="none" stroke="#dc2626" strokeWidth="5" /><circle cx="320" cy="46" r="7" fill="#dc2626" /></g>}
      {on(1) && <path d="M180 150 q60 -16 120 0 q60 14 120 0" fill="none" stroke="#a16207" strokeWidth="7" strokeLinecap="round" />}
      {on(2) && <g fill="#f97316"><path d="M250 150 q10 -44 26 -58 q4 26 16 34 q10 -18 8 -34 q26 24 22 58 Z" /><path d="M380 150 q8 -34 20 -46 q4 20 13 27 q8 -14 7 -27 q20 19 17 46 Z" fill="#fbbf24" /></g>}
      {on(3) && <g stroke="#65a30d" strokeWidth="5" strokeLinecap="round"><path d="M300 152 q-4 -24 -16 -32 M314 152 q0 -28 8 -40 M328 152 q7 -22 18 -28" fill="none" /></g>}
    </g>);
    default: return (<g>
      <Tree x={330} h={170} tone="#1b5e20" />
      {on(0) && <g><circle cx="90" cy="42" r="27" fill="#fbbf24" stroke="#d97706" strokeWidth="4" /><path d="M120 58 L260 78 M116 82 L250 104" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" /></g>}
      {on(1) && <g fill="#66bb6a"><ellipse cx="255" cy="86" rx="26" ry="13" transform="rotate(-24 255 86)" /><ellipse cx="405" cy="80" rx="26" ry="13" transform="rotate(20 405 80)" /></g>}
      {on(2) && <ellipse cx="330" cy="152" rx="150" ry="13" fill="#14532d" opacity="0.35" />}
      {on(3) && <g><path d="M470 96 q22 -18 44 0 q-22 14 -44 0" fill="#38bdf8" /><circle cx="506" cy="88" r="8" fill="#0284c7" /><path d="M512 88 l16 4 l-16 5" fill="#f59e0b" /></g>}
    </g>);
  }
}
export function FlowScene({ topicId, step, total, reduced }: {
  topicId: string; step: number; total: number; reduced: boolean;
}) {
  const shown = reduced ? total - 1 : Math.min(step, total - 1);
  const [loopPaused, setLoopPaused] = useState(false);
  const cycle = topicId === "forest:succession";
  const pts = Array.from({ length: total }, (_, i) => ({
    x: total === 1 ? 320 : 90 + (i * 460) / (total - 1), y: 158,
  }));
  const loopPath = pts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x} ${pt.y}`).join(" ")
    + (cycle ? ` L${pts[0]!.x} ${pts[0]!.y}` : "");
  return (<>
    <svg viewBox="0 0 640 170" role="img" aria-label={LABELS[topicId] ?? LABELS["forest:meet-the-forest"]}
      className="forest-flow-svg" style={reduced ? undefined : { transition: "opacity .45s" }}>
      <defs><linearGradient id="forest-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#bfe6f7" /><stop offset="100%" stopColor="#e8f7df" /></linearGradient></defs>
      <rect width="640" height="170" fill="url(#forest-sky)" rx="14" />
      <rect y="146" width="640" height="24" fill="#7fbf6a" />
      <Scene topicId={topicId} step={shown} />
      {/* Traced path: done links solid, active link dashed-moving,
          directional arrows stage to stage (Archify-style). */}
      {pts.slice(0, -1).map((pt, i) => (
        <path key={i} d={`M${pt.x} ${pt.y} L${pts[i + 1]!.x} ${pts[i + 1]!.y}`}
          stroke={i < shown ? "#15803d" : i === shown ? "#f59e0b" : "#94a3b8"}
          strokeWidth={i === shown && !reduced ? 7 : 5} strokeLinecap="round"
          strokeDasharray={i === shown && !reduced ? "12 9" : undefined}>
          {i === shown && !reduced ? <animate attributeName="stroke-dashoffset" from="42" to="0" dur="0.9s" repeatCount="indefinite" /> : null}
        </path>
      ))}
      {cycle ? <path d={`M${pts[pts.length - 1]!.x} 146 Q320 118 ${pts[0]!.x} 146`} fill="none"
        stroke="#166534" strokeWidth="4" strokeDasharray="8 7" /> : null}
      {pts.map((pt, i) => (
        <g key={i}><circle cx={pt.x} cy={pt.y} r="11"
          fill={i <= shown ? "#2e7d32" : "#ffffff"} stroke="#2e7d32" strokeWidth="2" />
        <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="11" fontWeight="900"
          fill={i <= shown ? "#ffffff" : "#2e7d32"}>{i + 1}</text></g>
      ))}
      {/* Looping moving picture token: travels start to finish,
          and back to the start on the succession cycle. */}
      {reduced || loopPaused
        ? <circle cx={pts[0]!.x} cy={140} r="9" fill="#f59e0b" stroke="#7c4a21" strokeWidth="3" />
        : <circle r="9" fill="#f59e0b" stroke="#7c4a21" strokeWidth="3">
            <animateMotion dur={`${Math.max(3, total * 1.4)}s`} repeatCount="indefinite"
              path={loopPath.replaceAll("158", "140")} />
          </circle>}
    </svg>
    <p style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", margin: "6px 0" }}>
      <span>{reduced ? "Still picture (reduced motion)." : cycle
        ? "Moving picture — follow the dot around and back to the start."
        : "Moving picture — follow the dot from first step to last."}</span>
      {!reduced ? <button type="button"
        aria-label={loopPaused ? "Play moving picture" : "Pause moving picture"}
        onClick={() => setLoopPaused((v) => !v)}>{loopPaused ? "Play loop" : "Pause loop"}</button> : null}
    </p>
  </>);
}

/** Workflow-style step track for a life cycle or process: numbered
 * nodes joined by connectors, done/active/upcoming states, every
 * step a real button with its caption as the text equivalent.
 * Pure CSS transitions (transform/opacity); reduced motion is a
 * static complete track. No animation library is bundled. */
export function WorkflowSteps({ steps, step, reduced, onStep, cycle, diagram }: {
  steps: { title: string; caption: string }[];
  step: number; reduced: boolean; onStep: (i: number) => void; cycle?: boolean;
  diagram?: ForestSharedWorkflow;
}) {
  const shown = reduced ? steps.length - 1 : Math.min(step, steps.length - 1);
  return (
    <ol className="forest-workflow" aria-label="Process steps">
      {steps.map((s, i) => (
        <li key={s.title} className={i < shown ? "forest-wf-done" : i === shown ? "forest-wf-active" : "forest-wf-next"}>
          <button type="button" aria-current={i === shown ? "step" : undefined}
            aria-label={`Step ${i + 1} of ${steps.length}: ${s.title}. ${s.caption}`}
            onClick={() => onStep(i)}>
            <span className="forest-wf-node" aria-hidden="true">{i < shown ? <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 9 L6 13 L14 3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg> : i + 1}</span>
            <span className="forest-wf-title">{s.title}</span>
          </button>
          {i < steps.length - 1 && <span className={i < shown ? "forest-wf-link forest-wf-link-done" : i === shown ? "forest-wf-link forest-wf-link-active" : "forest-wf-link"} aria-hidden="true"><span className="forest-wf-link-label">{diagram?.steps[i]?.label ?? ""}</span><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 8 H12 M8 3 L13 8 L8 13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></span>}
        </li>
      ))}
      {cycle ? <li className="forest-wf-cycle">back to step 1 — {steps[0]!.title}</li> : null}
    </ol>
  );
}

const LOOP_LABELS: Record<string, { label: string; caption: string }> = {
  "forest:meet-the-forest": { label: "Sunlight falls through the canopy, leaves catch it, and shade pools on the forest floor, over and over", caption: "Sunlight through the canopy, again and again." },
  "forest:trunk-diameter": { label: "A tape wraps around a trunk and the reading sweeps across, over and over", caption: "Wrap the tape around to read the width across." },
  "forest:tree-height": { label: "A clinometer sight line sweeps up the trunk to the treetop, over and over", caption: "Sight the treetop: the angle climbs with the tree." },
  "forest:succession": { label: "A seedling grows into a tall tree, then new plants start again in the opening, over and over", caption: "Plants grow, forest returns, and the cycle starts again." },
  "forest:spacing-and-plots": { label: "Trees inside a sample plot light up one by one as they are counted, over and over", caption: "Count the trees in one plot, then expand to an acre." },
  "forest:basal-area-and-volume": { label: "Growth rings spread out from the center of a trunk face, over and over", caption: "Each ring is a year of trunk growth." },
  "forest:fire-and-stewardship": { label: "Low flames creep along the forest floor and green seedlings rise behind them, over and over", caption: "A gentle low fire, then fresh green regrowth." },
};

/** Short looping motion picture (owner direction 2026-12-30):
 * original animated SVG where movement explains better than a
 * still. Pause control, still frame under reduced motion, alt
 * text via role img + caption. No external file, no rights
 * question: drawn here, served from our own origin. */
export function MotionLoop({ topicId, reduced }: { topicId: string; reduced: boolean }) {
  const [paused, setPaused] = useState(false);
  const meta = LOOP_LABELS[topicId] ?? LOOP_LABELS["forest:meet-the-forest"]!;
  const still = reduced || paused;
  return (
    <figure className="forest-motion-loop">
      <svg viewBox="0 0 640 170" role="img" aria-label={meta.label}
        className={still ? "forest-flow-svg forest-loop-still" : "forest-flow-svg"}>
        <rect width="640" height="170" fill="#e8f7df" rx="14" />
        <rect y="146" width="640" height="24" fill="#7fbf6a" />
        <g className="forest-loop-sun"><circle cx="90" cy="42" r="26" fill="#fbbf24" stroke="#d97706" strokeWidth="4" /></g>
        <Tree x={330} h={170} tone="#1b5e20" />
        <g className="forest-loop-rays" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round">
          <path d="M122 56 L258 76" /><path d="M118 82 L248 102" /><path d="M132 34 L262 52" />
        </g>
        <g className="forest-loop-sprout" stroke="#65a30d" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M470 152 q-4 -30 -20 -42 M486 152 q0 -36 10 -52 M502 152 q8 -28 22 -38" />
        </g>
        {topicId === "forest:trunk-diameter" && <g className="forest-loop-tape"><rect x="286" y="104" width="92" height="16" rx="8" fill="#facc15" stroke="#a16207" strokeWidth="3" /></g>}
        {topicId === "forest:tree-height" && <path className="forest-loop-sight" d="M110 130 L330 22" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />}
        {topicId === "forest:spacing-and-plots" && <rect className="forest-loop-plot" x="420" y="30" width="170" height="118" fill="none" stroke="#d97706" strokeWidth="5" strokeDasharray="12 8" />}
        {topicId === "forest:fire-and-stewardship" && <g className="forest-loop-flames" fill="#f97316"><path d="M180 150 q10 -44 26 -58 q4 26 16 34 q10 -18 8 -34 q26 24 22 58 Z" /></g>}
        {topicId === "forest:succession" && <g className="forest-loop-grow"><Tree x={500} h={120} tone="#558b2f" /></g>}
        <g className="forest-loop-rings" fill="none" stroke="#a16207" strokeWidth="4">
          <circle cx="560" cy="96" r="14" /><circle cx="560" cy="96" r="28" /><circle cx="560" cy="96" r="42" />
        </g>
      </svg>
      <figcaption>{meta.caption}</figcaption>
      <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>
        {paused ? "Play motion picture" : "Pause motion picture"}
      </button>
    </figure>
  );
}
