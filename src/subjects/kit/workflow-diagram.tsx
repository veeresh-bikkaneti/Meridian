/** Shared Archify-style animated workflow diagram for every
 * Envirothon station: clean connected nodes, labelled
 * directional links, a traced path that lights up stage by
 * stage, and a guided walkthrough — restyled warm for kids.
 * Pure SVG/CSS motion, no animation library bundled and no
 * embedded third-party HTML. Cycles render as a closed ring
 * and one token travels the whole loop back to the start.
 * The active step follows lesson narration via `activeStep`
 * (pause/resume/fast-forward/read-from-paragraph all move
 * it); learners can also play, pause, replay and pick a step.
 * A short looping moving picture (animated SVG token journey)
 * sits under the diagram with its own pause; reduced motion
 * gets still frames and nothing animates. */
import { useEffect, useRef, useState } from "react";
import {
  workflowDisplayNodes, workflowIsCycle, workflowNodePositions,
  workflowRingPositions, wrapLabel, type WorkflowDiagramData,
} from "./workflow-diagram-data.ts";

const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer", padding: "8px 14px" } as const;
const STEP_MS = 1800;

export function WorkflowDiagram({ data, reduced, activeStep, plateSrc }: {
  data: WorkflowDiagramData; reduced: boolean; activeStep?: number; plateSrc?: string;
}) {
  const last = Math.max(0, data.steps.length - 1);
  const cycle = workflowIsCycle(data);
  const nodes = workflowDisplayNodes(data);
  const pos = cycle ? workflowRingPositions(nodes.length)
    : workflowNodePositions(nodes.length);
  const [step, setStep] = useState(reduced ? last : 0);
  const [playing, setPlaying] = useState(false);
  const [loopPaused, setLoopPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Narration drives the diagram: every narration move lands here.
  useEffect(() => {
    if (activeStep !== undefined && !reduced) {
      setPlaying(false);
      setStep(Math.max(0, Math.min(last, activeStep)));
    }
  }, [activeStep, reduced, last]);

  useEffect(() => {
    if (!playing || reduced) return;
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s >= last) { setPlaying(false); return s; }
        return s + 1;
      });
    }, STEP_MS);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [playing, reduced, last]);

  const shown = reduced ? last : step;
  // Edge i runs node i -> node i+1; a cycle's last edge returns
  // from the final node to node 0, closing the loop.
  const edgePath = (i: number): string => {
    const a = pos[i % pos.length]!;
    const b = pos[(i + 1) % pos.length]!;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - 34;
    return `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
  };
  const loopPts = nodes.map((_, i) => ({
    x: nodes.length === 1 ? 280 : 56 + (i * 448) / (nodes.length - 1), y: 60,
  }));
  const loopPath = loopPts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x} ${pt.y}`).join(" ")
    + (cycle ? ` L${loopPts[0]!.x} ${loopPts[0]!.y}` : "");
  const alt = `${data.title}: ${data.steps.map((s) => s.explanation).join(" ")}${cycle ? " Then it starts again." : ""}`;
  const manual = (next: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(last, next)));
  };

  return (
    <section aria-label={data.title} style={{ background: "linear-gradient(180deg,#fef3c7,#ffedd5)", borderRadius: 20, padding: 12 }}>
      <h4 style={{ margin: "0 0 8px", color: "#4a2c14" }}>🌱 {data.title}{cycle ? " — a cycle 🔁" : ""}</h4>
      <figure style={{ margin: 0 }}>
        <svg viewBox="0 0 560 496" role="img" aria-label={alt}
          style={{ width: "100%", display: "block", borderRadius: 16, background: "linear-gradient(180deg,#bae6fd,#fef9c3)" }}>
          <defs>
            <marker id={`wf-arrow-${data.id}`} viewBox="0 0 10 10" refX="8" refY="5"
              markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#0284c7" />
            </marker>
          </defs>
          {plateSrc ? <image href={plateSrc} x="0" y="0" width="560" height="496"
            preserveAspectRatio="xMidYMid slice" opacity="0.35" /> : null}
          <circle cx="500" cy="62" r="34" fill="#fbbf24" stroke="#d97706" strokeWidth="5" />
          <path d="M0 448 Q 140 428 280 448 T 560 448 L560 496 L0 496 Z" fill="#92400e" opacity="0.85" />
          {data.steps.map((s, i) => {
            const done = reduced || i < shown;
            const active = !reduced && i === shown;
            const a = pos[i % pos.length]!;
            const b = pos[(i + 1) % pos.length]!;
            return (
              <g key={`${i}-${s.label}`}>
                <path d={edgePath(i)} fill="none"
                  stroke={done || active ? "#15803d" : "#94a3b8"}
                  strokeWidth={active ? 9 : 6} strokeLinecap="round"
                  strokeDasharray={active ? "14 10" : undefined}
                  markerEnd={`url(#wf-arrow-${data.id})`}>
                  {active ? <animate attributeName="stroke-dashoffset"
                    from="48" to="0" dur="0.9s" repeatCount="indefinite" /> : null}
                </path>
                {active || (reduced && i === shown) ? (
                <text x={Math.abs(a.x - b.x) < 10 ? a.x - 96 : (a.x + b.x) / 2} y={(a.y + b.y) / 2 - 62} textAnchor="middle"
                  fontSize="20" fontWeight="800" fill="#075985"
                  stroke="#fff7e6" strokeWidth="5" paintOrder="stroke">
                  {wrapLabel(s.label).map((line, li) => (
                    <tspan key={li} x={Math.abs(a.x - b.x) < 10 ? a.x - 96 : (a.x + b.x) / 2} dy={li === 0 ? 0 : 22}>{line}</tspan>
                  ))}
                </text>
                ) : null}
                {active ? [0, 0.6, 1.2].map((begin) => (
                  <circle key={begin} r={begin === 0 ? 15 : 9} fill="#f59e0b"
                    stroke="#7c4a21" strokeWidth="4" opacity={begin === 0 ? 1 : 0.75}>
                    <animateMotion dur="1.8s" begin={`${begin}s`} repeatCount="indefinite" path={edgePath(i)} />
                  </circle>
                )) : null}
              </g>
            );
          })}
          {nodes.map((node, i) => {
            const p = pos[i]!;
            const lit = reduced || i <= shown + (cycle && shown === last ? 0 : 0);
            const current = !reduced && (i === shown || (i === (shown + 1) % nodes.length && cycle));
            return (
              <g key={`${i}-${node}`} opacity={lit ? 1 : 0.45}
                style={{ transition: reduced ? undefined : "opacity .45s" }}>
                {current && !reduced ? (
                  <circle cx={p.x} cy={p.y} r="38" fill="none" stroke="#f59e0b" strokeWidth="5" opacity="0.8">
                    <animate attributeName="r" values="36;46;36" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0.25;0.9" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                ) : null}
                <circle cx={p.x} cy={p.y} r={current ? 34 : 28}
                  fill={current ? "#fde68a" : "#fff7e6"} stroke="#7c4a21" strokeWidth="5"
                  style={{ transition: reduced ? undefined : "r .35s" }} />
                <text x={p.x} y={p.y + 8} textAnchor="middle" fontSize="24"
                  fontWeight="900" fill="#4a2c14">
                  {data.steps[i]?.picture ?? i + 1}
                </text>
                <text x={p.x} y={p.y + 58} textAnchor="middle" fontSize="21"
                  fontWeight="800" fill="#4a2c14" stroke="#fff7e6"
                  strokeWidth="5" paintOrder="stroke">
                  {wrapLabel(node).map((line, li) => (
                    <tspan key={li} x={p.x} dy={li === 0 ? 0 : 23}>{line}</tspan>
                  ))}
                </text>
              </g>
            );
          })}
                  </svg>
        <figcaption style={{ color: "#4a2c14", marginTop: 6 }}>
          {data.motionCaption ?? (cycle
            ? "Follow the dot all the way around — it comes back to the start."
            : "Follow the dot from the first step to the last.")}
        </figcaption>
      </figure>
      {/* Short looping moving picture: the token journey start to
          finish (and back to start on a cycle), GIF-style but
          animated SVG. Pause + still frame under reduced motion. */}
      <figure style={{ margin: "8px 0 0" }} aria-label={`Moving picture: ${data.title}`}>
        <svg viewBox="0 0 560 120" role="img"
          aria-label={`Moving picture of ${data.title}. ${alt}`}
          style={{ width: "100%", display: "block", borderRadius: 14, background: "#ecfccb" }}>
          <path d={loopPath} fill="none" stroke="#65a30d" strokeWidth="5"
            strokeLinecap="round" />
          {loopPts.map((pt, i) => (
            <g key={i}><circle cx={pt.x} cy={pt.y} r="17" fill="#fff7e6" stroke="#7c4a21" strokeWidth="4" />
            <text x={pt.x} y={pt.y + 6} textAnchor="middle" fontSize="16" fontWeight="900" fill="#4a2c14">{i + 1}</text></g>
          ))}
          {reduced || loopPaused ? (
            <circle cx={loopPts[0]?.x ?? 60} cy={60}
              r="14" fill="#f59e0b" stroke="#7c4a21" strokeWidth="4" />
          ) : (
            <circle r="14" fill="#f59e0b" stroke="#7c4a21" strokeWidth="4">
              <animateMotion dur={`${Math.max(3, data.steps.length * 1.4)}s`}
                repeatCount="indefinite" path={loopPath} />
            </circle>
          )}
        </svg>
        <figcaption style={{ color: "#4a2c14", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span>{reduced ? "Still picture (reduced motion)." : "▶ Moving picture — loops on its own."}</span>
          {!reduced ? (
            <button type="button" style={btn}
              aria-label={loopPaused ? `Play moving picture for ${data.title}` : `Pause moving picture for ${data.title}`}
              onClick={() => setLoopPaused((p) => !p)}>
              {loopPaused ? "▶ Play loop" : "⏸ Pause loop"}
            </button>
          ) : null}
        </figcaption>
      </figure>
      <ol style={{ display: "flex", flexWrap: "wrap", gap: 6, listStyle: "none", margin: "8px 0 0", padding: 0 }}>
        {nodes.map((node, i) => (
          <li key={`${i}-${node}`} aria-current={i === shown && !reduced ? "step" : undefined}
            style={{ background: i === shown && !reduced ? "#fde68a" : "#fff7e6", border: "2px solid #7c4a21", borderRadius: 999, padding: "4px 10px", fontSize: 14, fontWeight: 700, color: "#4a2c14", opacity: reduced || i <= shown ? 1 : 0.45 }}>
            {i + 1}. {node}
          </li>
        ))}
      </ol>
      {/* Text equivalent for every step, always in the page. */}
      <ol style={{ color: "#4a2c14", margin: "8px 0", paddingLeft: 22 }}>
        {data.steps.map((s, i) => (
          <li key={`${i}-${s.label}`} aria-current={i === shown && !reduced ? "step" : undefined}
            style={{ fontWeight: i === shown && !reduced ? 800 : 400 }}>
            {s.from} → {s.to} ({s.label}): {s.explanation}
          </li>
        ))}
      </ol>
      <p aria-live="polite" style={{ color: "#4a2c14", margin: "8px 0" }}>
        {reduced
          ? `All ${data.steps.length} steps, still picture — read them in order above.`
          : `Step ${shown + 1} of ${data.steps.length}: ${data.steps[shown]!.explanation}`}
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} aria-label={`${data.title} controls`}>
        {!reduced ? (
          <button type="button" style={btn}
            aria-label={playing ? `Pause ${data.title}` : `Play ${data.title}`}
            onClick={() => {
              if (playing) setPlaying(false);
              else { if (step >= last) setStep(0); setPlaying(true); }
            }}>
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>
        ) : null}
        <button type="button" style={btn} aria-label={`Previous step in ${data.title}`} onClick={() => manual(step - 1)}>← Previous</button>
        <button type="button" style={btn} aria-label={`Next step in ${data.title}`} onClick={() => manual(step + 1)}>Next →</button>
        <button type="button" style={btn} aria-label={`Replay ${data.title}`}
          onClick={() => { setStep(0); if (!reduced) setPlaying(true); }}>↺ Replay</button>
        {data.steps.map((s, i) => (
          <button key={`${i}-${s.label}`} type="button" style={btn}
            aria-label={`Go to step ${i + 1} in ${data.title}`} aria-current={i === shown}
            onClick={() => manual(i)}>{i + 1}</button>
        ))}
      </div>
    </section>
  );
}
