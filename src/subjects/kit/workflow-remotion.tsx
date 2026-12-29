/** Remotion scene for the shared workflow diagram. Lazy-loaded
 * only (see workflow-diagram.tsx) so Remotion stays out of the
 * entry chunk. Steps, connectors and the walkers actually move:
 * each step draws its connector, springs its node in, and walks
 * the explorers to the effect while rain falls and roots grow. */
import { forwardRef } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  WORKFLOW_FPS, WORKFLOW_HEIGHT, WORKFLOW_STEP_FRAMES, WORKFLOW_WIDTH,
  workflowDurationFrames, workflowNodePositions, workflowNodes,
  type WorkflowDiagramData,
} from "./workflow-diagram-data.ts";

function Scene({ data, plateSrc }: { data: WorkflowDiagramData; plateSrc?: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nodes = workflowNodes(data);
  const pos = workflowNodePositions(nodes.length);
  const stepFloat = frame / WORKFLOW_STEP_FRAMES;
  const active = Math.min(data.steps.length - 1, Math.floor(stepFloat));
  const walkerAt = (offset: number) => {
    const t = Math.max(0, Math.min(nodes.length - 1, stepFloat + 1));
    const i = Math.min(nodes.length - 2, Math.floor(t));
    const f = t - i;
    const a = pos[Math.max(0, i)] ?? { x: 0, y: 0 };
    const b = pos[Math.min(nodes.length - 1, i + 1)] ?? a;
    return { x: a.x + (b.x - a.x) * f + offset, y: a.y + (b.y - a.y) * f };
  };
  const kid = walkerAt(-26);
  const guide = walkerAt(26);
  const bob = Math.sin(frame / 4) * 4;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#bae6fd,#fef9c3)", fontFamily: "system-ui,sans-serif" }}>
      {plateSrc ? <Img src={plateSrc} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.5 }} /> : null}
      <svg viewBox={`0 0 ${WORKFLOW_WIDTH} ${WORKFLOW_HEIGHT}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <circle cx={764} cy={68} r={40 + Math.sin(frame / 9) * 3} fill="#fbbf24" stroke="#d97706" strokeWidth={5} />
        <path d="M0 392 Q 210 364 420 392 T 840 392 L840 496 L0 496 Z" fill="#92400e" opacity={0.88} />
        <path d="M0 436 Q 210 412 420 436 T 840 436 L840 496 L0 496 Z" fill="#57534e" opacity={0.92} />
        {[140, 300, 480, 660].map((x, i) => {
          const drop = ((frame * 7 + i * 53) % 150) - 20;
          return (
            <g key={x} stroke="#0284c7" strokeWidth={5} strokeLinecap="round" opacity={0.85}>
              <path d={`M${x} ${drop} l-10 24`} />
              <path d={`M${x + 32} ${drop + 26} l-10 24`} />
            </g>
          );
        })}
        {[180, 420, 640].map((x) => {
          const grow = interpolate(frame, [0, workflowDurationFrames(data.steps.length)], [0.3, 1], { extrapolateRight: "clamp" });
          return (
            <path key={x} transform={`translate(${x} 392) scale(${grow})`}
              d="M0 0 q -20 32 -44 48 M0 0 q 0 36 -12 60 M0 0 q 24 28 44 40"
              fill="none" stroke="#365314" strokeWidth={5} strokeLinecap="round" />
          );
        })}
        <path d={pos.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ")}
          fill="none" stroke="#fff7e6" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />
        {data.steps.map((step, i) => {
          const a = pos[i]!;
          const b = pos[i + 1]!;
          const draw = interpolate(frame, [i * WORKFLOW_STEP_FRAMES, (i + 1) * WORKFLOW_STEP_FRAMES], [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const midX = a.x + (b.x - a.x) * draw;
          const midY = a.y + (b.y - a.y) * draw;
          return (
            <g key={`${i}-${step.label}`}>
              <path d={`M${a.x} ${a.y} L${midX} ${midY}`} fill="none" stroke="#0284c7" strokeWidth={7}
                strokeLinecap="round" strokeDasharray="16 11" strokeDashoffset={-frame * 2} />
              {draw > 0.15 ? (
                <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 20} textAnchor="middle" fontSize={23}
                  fontWeight={700} fill="#075985" stroke="#fff7e6" strokeWidth={5} paintOrder="stroke"
                  opacity={interpolate(draw, [0.15, 0.5], [0, 1], { extrapolateRight: "clamp" })}>
                  {step.label}
                </text>
              ) : null}
            </g>
          );
        })}
        {nodes.map((node, i) => {
          const { x, y } = pos[i]!;
          const born = i === 0 ? 1 : spring({ frame: frame - (i - 1) * WORKFLOW_STEP_FRAMES, fps, config: { damping: 14 } });
          const isActive = i === active + 1;
          return (
            <g key={`${i}-${node}`} opacity={i === 0 || frame >= (i - 1) * WORKFLOW_STEP_FRAMES ? 1 : 0.3}
              transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * born})`}>
              <circle r={isActive ? 27 : 21} fill={isActive ? "#fde68a" : "#fff7e6"} stroke="#7c4a21" strokeWidth={5} />
              <text y={9} textAnchor="middle" fontSize={25} fontWeight={800} fill="#4a2c14">{i + 1}</text>
            </g>
          );
        })}
        <g transform={`translate(${kid.x} ${kid.y + 34 + bob})`}>
          <circle cy={-34} r={17} fill="#fda4af" stroke="#7c4a21" strokeWidth={3} />
          <path d="M-18 -42 q18 -20 36 0 l0 7 l-36 0 Z" fill="#dc2626" />
          <rect x={-16} y={-16} width={32} height={40} rx={14} fill="#2563eb" />
          <rect x={-13} y={22} width={11} height={22} rx={5} fill="#1e3a8a" />
          <rect x={3} y={22} width={11} height={22} rx={5} fill="#1e3a8a" />
        </g>
        <g transform={`translate(${guide.x} ${guide.y + 30 - bob})`}>
          <circle cy={-38} r={18} fill="#fcd9b8" stroke="#7c4a21" strokeWidth={3} />
          <path d="M-20 -46 q20 -20 40 0 l5 8 l-50 0 Z" fill="#f59e0b" stroke="#7c4a21" strokeWidth={3} />
          <rect x={-17} y={-18} width={34} height={44} rx={15} fill="#059669" />
          <rect x={-14} y={24} width={11} height={22} rx={5} fill="#065f46" />
          <rect x={4} y={24} width={11} height={22} rx={5} fill="#065f46" />
        </g>
      </svg>
    </AbsoluteFill>
  );
}

export const WorkflowRemotionPlayer = forwardRef<PlayerRef, {
  data: WorkflowDiagramData; plateSrc?: string; initialFrame: number;
}>(function WorkflowRemotionPlayer({ data, plateSrc, initialFrame }, ref) {
  return (
    <Player
      ref={ref}
      component={Scene}
      inputProps={{ data, plateSrc }}
      durationInFrames={workflowDurationFrames(data.steps.length)}
      compositionWidth={WORKFLOW_WIDTH}
      compositionHeight={WORKFLOW_HEIGHT}
      fps={WORKFLOW_FPS}
      initialFrame={initialFrame}
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      acknowledgeRemotionLicense
      style={{ width: "100%", maxWidth: 560, aspectRatio: `${WORKFLOW_WIDTH}/${WORKFLOW_HEIGHT}`, borderRadius: 16, overflow: "hidden" }}
    />
  );
});
