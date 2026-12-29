/** Shared animated workflow diagram for every Envirothon station.
 * Remotion scene is lazy-loaded (workflow-remotion.tsx) so it
 * stays out of the entry chunk. The active step follows lesson
 * narration via `activeStep` (pause/resume/fast-forward/
 * read-from-paragraph all move it); learners can also play,
 * pause, replay and pick a step directly. Reduced motion gets a
 * static complete diagram and Remotion never loads. */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import type { PlayerRef } from "@remotion/player";
import {
  workflowFrameForStep, workflowNodes, workflowStepForFrame,
  type WorkflowDiagramData,
} from "./workflow-diagram-data.ts";

const WorkflowRemotionPlayer = lazy(() =>
  import("./workflow-remotion.tsx").then((m) => ({ default: m.WorkflowRemotionPlayer })),
);

const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer", padding: "8px 14px" } as const;

export function WorkflowDiagram({ data, reduced, activeStep, plateSrc }: {
  data: WorkflowDiagramData; reduced: boolean; activeStep?: number; plateSrc?: string;
}) {
  const last = data.steps.length - 1;
  const [step, setStep] = useState(reduced ? last : 0);
  const [playing, setPlaying] = useState(false);
  const player = useRef<PlayerRef | null>(null);
  const shown = reduced ? data.steps.length : step + 1;
  const nodes = workflowNodes(data);

  const seekStep = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(last, next));
    setStep(clamped);
    player.current?.seekTo(workflowFrameForStep(clamped));
  }, [last]);

  // Narration drives the diagram: every narration move lands here.
  useEffect(() => {
    if (activeStep !== undefined && !reduced) {
      player.current?.pause();
      seekStep(activeStep);
    }
  }, [activeStep, reduced, seekStep]);

  const attachPlayer = useCallback((ref: PlayerRef | null) => {
    player.current = ref;
    if (!ref) return;
    ref.addEventListener("frameupdate", (e) =>
      setStep(workflowStepForFrame(e.detail.frame, data.steps.length)));
    ref.addEventListener("play", () => setPlaying(true));
    ref.addEventListener("pause", () => setPlaying(false));
    ref.addEventListener("ended", () => setPlaying(false));
  }, [data.steps.length]);

  const toggle = () => {
    if (playing) player.current?.pause();
    else {
      if (step >= last) player.current?.seekTo(0);
      player.current?.play();
    }
  };
  const manual = (next: number) => { player.current?.pause(); seekStep(next); };

  return (
    <section aria-label={data.title} style={{ background: "linear-gradient(180deg,#fef3c7,#ffedd5)", borderRadius: 20, padding: 12 }}>
      <h4 style={{ margin: "0 0 8px", color: "#4a2c14" }}>🌱 {data.title}</h4>
      {reduced ? (
        <svg viewBox="0 0 840 200" role="img"
          aria-label={`${data.title}: ${data.steps.map((s) => s.explanation).join(" ")}`}
          style={{ width: "100%", maxWidth: 560, display: "block", borderRadius: 16, background: "linear-gradient(180deg,#bae6fd,#fef9c3)" }}>
          {nodes.map((node, i) => {
            const x = nodes.length === 1 ? 420 : 90 + (i * 660) / (nodes.length - 1);
            return (
              <g key={`${i}-${node}`}>
                {i > 0 ? <path d={`M${90 + ((i - 1) * 660) / (nodes.length - 1)} 84 L${x} 84`} stroke="#0284c7" strokeWidth={6} strokeLinecap="round" /> : null}
                <circle cx={x} cy={84} r={26} fill="#fff7e6" stroke="#7c4a21" strokeWidth={5} />
                <text x={x} y={93} textAnchor="middle" fontSize={24} fontWeight={800} fill="#4a2c14">{i + 1}</text>
                <text x={x} y={140} textAnchor="middle" fontSize={19} fontWeight={700} fill="#4a2c14">{node}</text>
                {i > 0 ? <text x={(x + 90 + ((i - 1) * 660) / (nodes.length - 1)) / 2} y={62} textAnchor="middle" fontSize={17} fontWeight={700} fill="#075985">{data.steps[i - 1]!.label}</text> : null}
              </g>
            );
          })}
        </svg>
      ) : (
        <div role="img" aria-label={`${data.title}: ${data.steps.map((s) => s.explanation).join(" ")}`}>
          <Suspense fallback={<p role="status">Loading the animated diagram…</p>}>
            <WorkflowRemotionPlayer ref={attachPlayer} data={data} plateSrc={plateSrc}
              initialFrame={workflowFrameForStep(step)} />
          </Suspense>
        </div>
      )}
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
          <li key={`${i}-${s.label}`} aria-current={i === step && !reduced ? "step" : undefined}
            style={{ fontWeight: i === step && !reduced ? 800 : 400 }}>
            {s.from} → {s.to} ({s.label}): {s.explanation}
          </li>
        ))}
      </ol>
      <p aria-live="polite" style={{ color: "#4a2c14", margin: "8px 0" }}>
        {reduced ? `All ${data.steps.length} steps, still picture — read them in order below.` : `Step ${shown} of ${data.steps.length}: ${data.steps[shown - 1]!.explanation}`}
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} aria-label={`${data.title} controls`}>
        {!reduced ? (
          <button type="button" style={btn} aria-label={playing ? `Pause ${data.title}` : `Play ${data.title}`} onClick={toggle}>
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>
        ) : null}
        <button type="button" style={btn} aria-label={`Previous step in ${data.title}`} onClick={() => manual(step - 1)}>← Previous</button>
        <button type="button" style={btn} aria-label={`Next step in ${data.title}`} onClick={() => manual(step + 1)}>Next →</button>
        <button type="button" style={btn} aria-label={`Replay ${data.title}`}
          onClick={() => { seekStep(0); if (!reduced) player.current?.play(); }}>↺ Replay</button>
        {data.steps.map((s, i) => (
          <button key={`${i}-${s.label}`} type="button" style={btn}
            aria-label={`Go to step ${i + 1} in ${data.title}`} aria-current={i === step}
            onClick={() => manual(i)}>{i + 1}</button>
        ))}
      </div>
    </section>
  );
}
