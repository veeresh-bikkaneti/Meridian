/**
 * clue-scene-kinds-g.tsx — the journals clue films (issue #692,
 * phase 2): "equal-parts", "zero-line" and "cable-landing",
 * drawn live in the browser as ink line-art on paper, in the
 * same discipline as the pilot renderer (ClueScene.tsx). Each
 * component returns an SVG fragment only; the parent scene
 * supplies the <svg> frame (viewBox="0 0 320 190").
 *
 * Answer-blind, structurally: each component receives ONLY a
 * scene description (the givens from the item's question) and
 * a phase — "setup" before the pick, "solved" after a correct
 * one. The setup film sets the scene only and draws no digits
 * at all; the solved beat computes its result from the givens
 * at solve time. The two place kinds carry no givens at all:
 * the setup shows the globe's lines / the cable's crossing
 * with nothing marked, and the mark itself is the solved beat.
 *
 * Motion discipline: CSS keyframes only (transform / opacity /
 * stroke draw-on), authored so every element's resting state
 * IS the film's final frame. Lines curve, nothing is
 * ruler-straight.
 */
import type { CSSProperties } from "react";
import type { ClueSceneDescription, ClueScenePhase } from "../../../subjects/kit/clue-scene-types";

const delay = (s: number): CSSProperties => ({ animationDelay: `${s.toFixed(2)}s` });

/* ── equal-parts ──────────────────────────────────────────────
   One whole bar, cut into equal parts. For counts too large
   to draw one by one the bar is proportion, not a tally:
   setup is the plain bar between two flags, no divisions and
   no digits, so neither the part count nor the total can be
   read off it. Solved in three steps: 0 the divisions fade
   in (every part when there are few, ten bands when there
   are many), 1 the first part washes and its amount ticks
   where the question states it, 2 the final tick names the
   asked-for quantity, computed from the two givens. A
   per-part amount that does not divide evenly ticks with ≈,
   the estimate the question asks the child to choose near. */

export function EqualPartsScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "equal-parts" }>;
  phase: ClueScenePhase;
  /** Summary pacing: when present, step s's beat starts at
   * stepDelay(s) instead of the film's own stagger. */
  stepDelay?: (step: number) => number;
}) {
  const { find } = description;
  const total = description.total ?? (description.partValue ?? 0) * (description.parts ?? 0);
  const parts = description.parts ?? Math.round(total / (description.partValue ?? 1));
  const partValue = description.partValue ?? total / parts;
  const x0 = 30;
  const x1 = 290;
  const y = 92;
  const barH = 26;
  const bands = Math.min(parts, 10);
  const divisions = parts <= 24 ? parts : bands;
  const firstPartW = Math.max(3, (x1 - x0) / parts);
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.45 + s * 0.85);
  const answer =
    find === "total" ? total : find === "parts" ? parts : partValue;
  const answerText = Number.isInteger(answer)
    ? String(answer)
    : `≈${Math.round(answer)}`;
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 44 Q160 38 296 44" style={delay(0.1)} />
      <path className="cs-line cs-draw" pathLength={1} d="M16 152 Q160 156 304 152" style={delay(0)} />
      {/* The whole bar, plain in both phases: its length is
          proportion, and no division is drawn before the pick. */}
      <g className="cs-pop" style={delay(0.3)}>
        <rect className="cs-bar" x={x0} y={y} width={x1 - x0} height={barH} rx="6" />
      </g>
      <path className="cs-line cs-draw" pathLength={1} d={`M${x0} ${y} L${x0 - 1} ${y - 20}`} style={delay(0.4)} />
      <path className="cs-flag cs-pop" d={`M${x0 - 1} ${y - 20} L${x0 + 14} ${y - 15.5} L${x0 - 1} ${y - 11} Z`} style={delay(0.55)} />
      <path className="cs-line cs-draw" pathLength={1} d={`M${x1} ${y} L${x1 + 1} ${y - 20}`} style={delay(0.45)} />
      <path className="cs-flag cs-pop" d={`M${x1 + 1} ${y - 20} L${x1 - 14} ${y - 15.5} L${x1 + 1} ${y - 11} Z`} style={delay(0.6)} />
      {phase === "solved" ? (
        <>
          {/* Step 0: the equal divisions. */}
          {Array.from({ length: divisions - 1 }, (_, i) => {
            const x = x0 + ((i + 1) / divisions) * (x1 - x0);
            return (
              <path
                key={`cut-${i}`}
                className="cs-line cs-band cs-fade"
                d={`M${x.toFixed(1)} ${y + 2} Q${(x + 1).toFixed(1)} ${y + barH / 2} ${x.toFixed(1)} ${y + barH - 2}`}
                style={delay(stepStart(0) + i * 0.05)}
              />
            );
          })}
          {/* Step 1: the first part washes; where the question
              states its amount, that given ticks above it. */}
          <rect
            className="cs-wash cs-fade"
            x={x0 + 1}
            y={y + 1}
            width={firstPartW.toFixed(1)}
            height={barH - 2}
            style={delay(stepStart(1))}
          />
          {find !== "part" ? (
            <text className="cs-tick" x={x0 + 14} y={y - 30} style={delay(stepStart(1) + 0.35)}>
              {partValue}
            </text>
          ) : null}
          {/* Step 2: the asked-for quantity, computed. */}
          <ellipse
            className="cs-ring"
            cx="160"
            cy={y + barH / 2}
            rx="142"
            ry="30"
            style={delay(stepStart(2) + 0.3)}
          />
          <text className="cs-tick cs-tick-final" x="160" y={y + barH + 34} style={delay(stepStart(2) + 0.5)}>
            {answerText}
          </text>
        </>
      ) : null}
    </>
  );
}

/* ── zero-line ────────────────────────────────────────────────
   A globe with its lines of longitude, every line drawn the
   same: nothing in the setup says which line maps call zero,
   and no place is marked. Solved in three steps: 0 the zero
   line itself draws in brass over the globe's face, 1 a
   small observatory dome stands where the line meets the
   land, 2 a ring and the final tick. */

export function ZeroLineScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "zero-line" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  void description;
  const cx = 160;
  const cy = 100;
  const r = 62;
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.45 + s * 0.85);
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 24 Q160 20 296 24" style={delay(0.1)} />
      <path className="cs-line cs-draw" pathLength={1} d="M16 176 Q160 180 304 176" style={delay(0)} />
      {/* The globe: outline, latitude curves, and longitude
          ellipses all in the same soft ink. */}
      <circle className="cs-line cs-draw" pathLength={1} cx={cx} cy={cy} r={r} style={delay(0.15)} />
      <path
        className="cs-line cs-soft cs-draw"
        pathLength={1}
        d={`M${cx - r + 6} ${cy - 30} Q${cx} ${cy - 20} ${cx + r - 6} ${cy - 30} M${cx - r + 2} ${cy} Q${cx} ${cy + 8} ${cx + r - 2} ${cy} M${cx - r + 6} ${cy + 30} Q${cx} ${cy + 40} ${cx + r - 6} ${cy + 30}`}
        style={delay(0.3)}
      />
      {[22, 44].map((rx) => (
        <ellipse
          key={`lon-${rx}`}
          className="cs-line cs-soft cs-draw"
          pathLength={1}
          cx={cx}
          cy={cy}
          rx={rx}
          ry={r}
          style={delay(0.4)}
        />
      ))}
      <path
        className="cs-line cs-soft cs-draw"
        pathLength={1}
        d={`M${cx} ${cy - r} Q${cx + 2} ${cy} ${cx} ${cy + r}`}
        style={delay(0.45)}
      />
      {phase === "solved" ? (
        <>
          {/* Step 0: the zero line in brass, pole to pole. */}
          <path
            className="cs-line cs-band cs-draw"
            pathLength={1}
            strokeWidth="3"
            d={`M${cx} ${cy - r} Q${cx + 2} ${cy} ${cx} ${cy + r}`}
            style={delay(stepStart(0))}
          />
          {/* Step 1: the observatory dome on the line. */}
          <g className="cs-pop" style={delay(stepStart(1))}>
            <path
              className="cs-pack"
              d={`M${cx - 13} ${cy - 34} Q${cx - 12} ${cy - 50} ${cx} ${cy - 51} Q${cx + 12} ${cy - 50} ${cx + 13} ${cy - 34} Z`}
            />
            <path className="cs-line" d={`M${cx} ${cy - 51} L${cx} ${cy - 58}`} />
            <circle className="cs-coin" cx={cx} cy={cy - 60} r="3" />
          </g>
          <ellipse className="cs-ring" cx={cx} cy={cy - 42} rx="26" ry="22" style={delay(stepStart(2) + 0.3)} />
          <text className="cs-tick cs-tick-final" x={cx + 44} y={cy - 38} style={delay(stepStart(2) + 0.5)}>
            ✓
          </text>
        </>
      ) : null}
    </>
  );
}

/* ── cable-landing ────────────────────────────────────────────
   Two shores with the sea between them. Setup: the cable
   leaves the near shore and dives under the waves, stopping
   short of the far shore — where it comes ashore is the
   question, so no landing is marked. Solved in three steps:
   0 the cable runs the rest of the way under the sea, 1 it
   comes ashore at its landing with a pin, 2 a ring and the
   final tick. */

export function CableLandingScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "cable-landing" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  void description;
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.45 + s * 0.85);
  const shoreY = 96;
  const landX = 248;
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 28 Q160 24 296 28" style={delay(0.1)} />
      {/* The two shores: land at each side, sea between. */}
      <path
        className="cs-stone cs-draw"
        pathLength={1}
        d={`M8 168 L8 84 Q30 72 52 82 Q72 90 76 ${shoreY} Q60 128 66 168 Z`}
        style={delay(0.15)}
      />
      <path
        className="cs-stone cs-draw"
        pathLength={1}
        d={`M312 168 L312 78 Q288 66 266 78 Q246 88 242 ${shoreY} Q258 130 252 168 Z`}
        style={delay(0.2)}
      />
      {/* Waves on the sea between the shores. */}
      {[118, 136, 154].map((y, i) => (
        <path
          key={`wave-${y}`}
          className="cs-line cs-soft cs-draw"
          pathLength={1}
          d={`M84 ${y} Q104 ${y - 6} 124 ${y} Q144 ${y + 6} 164 ${y} Q184 ${y - 6} 204 ${y} Q220 ${y + 5} 236 ${y}`}
          style={delay(0.35 + i * 0.1)}
        />
      ))}
      {/* The cable leaves the near shore and dives under. */}
      <path
        className="cs-line cs-band cs-draw"
        pathLength={1}
        strokeWidth="2.5"
        d={`M64 ${shoreY - 8} Q96 118 132 132 Q156 140 178 138`}
        style={delay(0.55)}
      />
      <g className="cs-pop" style={delay(0.5)}>
        <circle className="cs-coin" cx="64" cy={shoreY - 8} r="5" />
        <circle className="cs-coin-inner" cx="64" cy={shoreY - 8} r="2.2" />
      </g>
      {phase === "solved" ? (
        <>
          {/* Step 0: the cable runs on to the far shore. */}
          <path
            className="cs-line cs-band cs-draw"
            pathLength={1}
            strokeWidth="2.5"
            d={`M178 138 Q214 134 234 116 Q244 106 ${landX} ${shoreY - 6}`}
            style={delay(stepStart(0))}
          />
          {/* Step 1: the landing pin. */}
          <g className="cs-pop" style={delay(stepStart(1))}>
            <circle className="cs-coin" cx={landX} cy={shoreY - 6} r="6" />
            <circle className="cs-coin-inner" cx={landX} cy={shoreY - 6} r="2.6" />
          </g>
          <ellipse className="cs-ring" cx={landX} cy={shoreY - 6} rx="20" ry="17" style={delay(stepStart(2) + 0.3)} />
          <text className="cs-tick cs-tick-final" x={landX} y={shoreY - 38} style={delay(stepStart(2) + 0.5)}>
            ✓
          </text>
        </>
      ) : null}
    </>
  );
}
