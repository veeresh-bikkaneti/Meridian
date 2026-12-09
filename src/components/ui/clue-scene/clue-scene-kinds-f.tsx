/**
 * clue-scene-kinds-f.tsx — the wave-4 clue films (Math 10-18
 * completion, issue #692): "place-shift", "stack-groups",
 * "fraction-add", "drain-steps", "right-triangle",
 * "coordinate-grid", "box-volume" and "triangle-area", drawn
 * live in the browser as ink line-art on paper, in the same
 * discipline as the pilot renderer (ClueScene.tsx). Each
 * component returns an SVG fragment only; the parent scene
 * supplies the <svg> frame (viewBox="0 0 320 190").
 *
 * Answer-blind, structurally (the subject-host-props.ts
 * pattern): each component receives ONLY a scene description
 * (the givens from the item's question) and a phase — "setup"
 * before the pick, "solved" after a correct one. It never
 * receives the answer, a choice, or a pick. The setup film sets
 * the scene only and draws no digits at all; the solved beat
 * computes its result from the givens at solve time.
 *
 * Motion discipline: CSS keyframes only (transform / opacity /
 * stroke draw-on), authored so every element's resting state
 * IS the film's final frame. Lines curve, nothing is
 * ruler-straight.
 */
import type { CSSProperties } from "react";
import type { ClueSceneDescription, ClueScenePhase } from "../../../subjects/kit/clue-scene-types";

const delay = (s: number): CSSProperties => ({ animationDelay: `${s.toFixed(2)}s` });
const slideFrom = (fx: number, fy: number, s: number): CSSProperties =>
  ({
    "--fx": `${fx.toFixed(1)}px`,
    "--fy": `${fy.toFixed(1)}px`,
    animationDelay: `${s.toFixed(2)}s`,
  }) as CSSProperties;

/** A computed result as film text: no trailing zeros, no float dust. */
const fmt = (n: number): string => String(Math.round(n * 100) / 100);

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/* ── place-shift ───────────────────────────────────────────────
   Place columns and the number's blocks resting in them: the
   ones digit as full blocks in the ones column, the tenths
   digit as thin blocks in the tenths column. Setup: the blocks
   sit still in their columns — the number as the question
   states it, drawn in blocks, no digits. Solved in two steps:
   0 every block slides one column to the left and takes its
   new column's size, 1 the final tick names the shifted
   number, computed from the givens. */

export function PlaceShiftScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "place-shift" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { value, factor } = description;
  const ones = Math.floor(value);
  const tenths = Math.round((value - ones) * 10);
  const pitch = 62;
  const colX = { tens: 66, ones: 66 + pitch, tenths: 66 + pitch * 2 };
  const baseY = 148;
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.4 + s * 0.85);
  const block = (x: number, y: number, w: number, h: number, key: string) => (
    <rect key={key} className="cs-pack" x={x} y={y} width={w} height={h} rx="3" />
  );
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 34 Q160 30 296 34" style={delay(0.1)} />
      <path className="cs-line cs-draw" pathLength={1} d="M18 156 Q160 160 302 156" style={delay(0)} />
      {/* The three place columns the blocks can stand in. */}
      {[colX.tens, colX.ones, colX.tenths].map((x, i) => (
        <path
          key={`col-${i}`}
          className="cs-line cs-soft cs-draw"
          pathLength={1}
          d={`M${x} 148 Q${x + 1} 96 ${x} 44 L${x + 40} 44 Q${x + 41} 96 ${x + 40} 148`}
          style={delay(0.15 + i * 0.1)}
        />
      ))}
      {phase === "setup" ? (
        <>
          {Array.from({ length: ones }, (_, i) => (
            <g key={`one-${i}`} className="cs-pop" style={delay(0.5 + i * 0.09)}>
              {block(colX.ones + 3, baseY - 14 - i * 15, 34, 12, `one-${i}`)}
            </g>
          ))}
          {Array.from({ length: tenths }, (_, i) => (
            <g key={`tenth-${i}`} className="cs-pop" style={delay(0.6 + i * 0.07)}>
              {block(colX.tenths + 3, baseY - 9 - i * 10, 34, 7, `tenth-${i}`)}
            </g>
          ))}
        </>
      ) : (
        <>
          {/* The ones blocks, one column left and grown to tens. */}
          {Array.from({ length: ones }, (_, i) => (
            <g key={`ten-${i}`} transform={`translate(${colX.tens + 1} ${baseY - 15 - i * 16})`}>
              <g className="cs-slide" style={slideFrom(pitch, 0, stepStart(0))}>
                <rect className="cs-pack" x="0" y="-13" width="38" height="13" rx="3" />
              </g>
            </g>
          ))}
          {/* The tenths blocks, one column left and grown to ones. */}
          {Array.from({ length: tenths }, (_, i) => (
            <g key={`up-${i}`} transform={`translate(${colX.ones + 3} ${baseY - 14 - i * 15})`}>
              <g className="cs-slide" style={slideFrom(pitch, 0, stepStart(0) + 0.12)}>
                <rect className="cs-pack" x="0" y="-12" width="34" height="12" rx="3" />
              </g>
            </g>
          ))}
          <text className="cs-tick cs-tick-final" x="160" y="26" style={delay(stepStart(1) + 0.5)}>
            {fmt(value * factor)}
          </text>
        </>
      )}
    </>
  );
}

/* ── stack-groups ──────────────────────────────────────────────
   A pile of bricks and the pallets they load onto, perGroup
   bricks to a pallet. Setup: one empty pallet and a loose
   heap — the load before anyone counts it. Solved: one step
   per full pallet — its bricks pop in, a plank draws under
   them, and the running pallet count ticks above it; the
   leftover bricks (when the pile does not divide evenly) pop
   in beside the last pallet on the final step, unringed and
   uncounted. */

export function StackGroupsScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "stack-groups" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { total, perGroup } = description;
  const groups = Math.floor(total / perGroup);
  const leftover = total - groups * perGroup;
  const cols = Math.ceil(Math.sqrt(perGroup));
  const rows = Math.ceil(perGroup / cols);
  const brickW = 9;
  const brickH = 5.5;
  const palletW = cols * (brickW + 1.5) + 4;
  const palletH = rows * (brickH + 1.5) + 8;
  const pitchX = palletW + 12;
  const perRow = Math.max(1, Math.floor(292 / pitchX));
  const rowY = (r: number) => 40 + r * (palletH + 22);
  const palletPos = (g: number) => ({
    x: 14 + (g % perRow) * pitchX,
    y: rowY(Math.floor(g / perRow)),
  });
  const groupStart = (g: number) => (stepDelay ? stepDelay(g) : 0.35 + g * 0.42);
  const bricksOf = (g: number) => {
    const o = palletPos(g);
    return Array.from({ length: perGroup }, (_, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      return { x: o.x + 2 + c * (brickW + 1.5), y: o.y + 2 + r * (brickH + 1.5), i };
    });
  };
  return (
    <>
      <path className="cs-line cs-draw" pathLength={1} d="M14 178 Q160 182 306 178" style={delay(0)} />
      {phase === "setup" ? (
        <>
          {/* One empty pallet, waiting at the left. */}
          <g className="cs-pop" style={delay(0.4)}>
            <rect className="cs-plank" x="26" y="128" width={palletW + 8} height="6" rx="2" />
            <path className="cs-line" d={`M26 128 Q${26 + palletW / 2} 124 ${26 + palletW + 8} 128`} />
          </g>
          {/* The loose heap: one mound path, a few bricks on top. */}
          <path
            className="cs-line cs-draw"
            pathLength={1}
            d="M150 168 Q170 128 205 122 Q245 118 268 140 Q292 158 296 168"
            style={delay(0.2)}
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={`heap-${i}`} className="cs-pop" style={delay(0.55 + i * 0.08)}>
              <rect
                className="cs-brick"
                x={196 + (i % 3) * 16}
                y={132 + Math.floor(i / 3) * 10}
                width="13"
                height="7"
                rx="1.5"
                transform={`rotate(${(i - 2) * 7} ${202 + (i % 3) * 16} ${136 + Math.floor(i / 3) * 10})`}
              />
            </g>
          ))}
        </>
      ) : (
        <>
          {Array.from({ length: groups }, (_, g) => {
            const o = palletPos(g);
            return (
              <g key={`pallet-${g}`}>
                {bricksOf(g).map((b) => (
                  <g key={`brick-${g}-${b.i}`} className="cs-pop" style={delay(groupStart(g) + b.i * 0.03)}>
                    <rect className="cs-brick" x={b.x} y={b.y} width={brickW} height={brickH} rx="1.2" />
                  </g>
                ))}
                <rect
                  className="cs-plank"
                  x={o.x - 2}
                  y={o.y + palletH - 6}
                  width={palletW + 4}
                  height="5"
                  rx="2"
                  style={delay(groupStart(g) + perGroup * 0.03 + 0.1)}
                />
                <text
                  className={`cs-tick${g === groups - 1 ? " cs-tick-final" : ""}`}
                  x={o.x + palletW / 2}
                  y={o.y - 8}
                  style={delay(groupStart(g) + perGroup * 0.03 + 0.35)}
                >
                  {g + 1}
                </text>
              </g>
            );
          })}
          {leftover > 0
            ? Array.from({ length: leftover }, (_, i) => {
                const o = palletPos(groups - 1);
                return (
                  <g key={`left-${i}`} className="cs-pop" style={delay(groupStart(groups - 1) + 0.55 + i * 0.06)}>
                    <rect className="cs-brick" x={o.x + palletW + 14} y={o.y + 4 + i * 8} width="13" height="7" rx="1.5" />
                  </g>
                );
              })
            : null}
        </>
      )}
    </>
  );
}

/* ── fraction-add ──────────────────────────────────────────────
   Two part-bars of one whole each, then one bar that holds
   both. Setup: the two bars stand cut to their own parts,
   unshaded. Solved in three steps: 0 the first bar's taken
   parts shade, 1 the second bar's taken parts shade in the
   other tone, 2 both bars are re-cut on the shared grid (the
   least common denominator) and the combined bar below fills
   with the two shades side by side; the final tick names the
   sum, computed and reduced from the givens. */

export function FractionAddScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "fraction-add" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { numerator, denominator, otherNumerator, otherDenominator } = description;
  const x0 = 45;
  const w = 230;
  const h = 24;
  const lcm = (denominator * otherDenominator) / gcd(denominator, otherDenominator);
  const firstCells = numerator * (lcm / denominator);
  const secondCells = otherNumerator * (lcm / otherDenominator);
  const sumCells = firstCells + secondCells;
  const reduceBy = gcd(sumCells, lcm);
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.4 + s * 0.9);
  const bar = (y: number, parts: number, key: string) => (
    <g key={key}>
      <rect className="cs-bar" x={x0} y={y} width={w} height={h} rx="6" />
      {Array.from({ length: parts - 1 }, (_, i) => {
        const x = x0 + ((i + 1) * w) / parts;
        return (
          <path
            key={`div-${key}-${i}`}
            className="cs-line cs-soft"
            d={`M${x.toFixed(1)} ${y + 2} Q${(x + 1).toFixed(1)} ${y + h / 2} ${x.toFixed(1)} ${y + h - 2}`}
          />
        );
      })}
    </g>
  );
  const shade = (y: number, parts: number, count: number, cls: string, at: number, key: string) =>
    Array.from({ length: count }, (_, i) => {
      const cellW = w / parts;
      return (
        <path
          key={`${key}-${i}`}
          className={`${cls} cs-fade`}
          d={`M${(x0 + i * cellW + 2).toFixed(1)} ${y + 2} H${(x0 + (i + 1) * cellW - 2).toFixed(1)} V${y + h - 2} H${(x0 + i * cellW + 2).toFixed(1)} Z`}
          style={delay(at + i * 0.12)}
        />
      );
    });
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 24 Q160 20 296 24" style={delay(0.1)} />
      <path className="cs-line cs-draw" pathLength={1} d="M20 172 Q160 176 300 172" style={delay(0)} />
      <g className="cs-pop" style={delay(0.3)}>
        {bar(38, denominator, "first")}
      </g>
      <g className="cs-pop" style={delay(0.45)}>
        {bar(82, otherDenominator, "second")}
      </g>
      {phase === "solved" ? (
        <>
          {shade(38, denominator, numerator, "cs-split-high", stepStart(0), "shade-first")}
          {shade(82, otherDenominator, otherNumerator, "cs-split-low", stepStart(1), "shade-second")}
          <g className="cs-fade" style={delay(stepStart(2))}>
            {bar(128, lcm, "combined")}
            {Array.from({ length: sumCells }, (_, i) => {
              const cellW = w / lcm;
              return (
                <path
                  key={`sum-${i}`}
                  className={i < firstCells ? "cs-split-high" : "cs-split-low"}
                  d={`M${(x0 + i * cellW + 2).toFixed(1)} 130 H${(x0 + (i + 1) * cellW - 2).toFixed(1)} V150 H${(x0 + i * cellW + 2).toFixed(1)} Z`}
                />
              );
            })}
          </g>
          <text className="cs-tick cs-tick-final" x="160" y="118" style={delay(stepStart(2) + 0.55)}>
            {`${sumCells / reduceBy}/${lcm / reduceBy}`}
          </text>
        </>
      ) : null}
    </>
  );
}

/* ── drain-steps ───────────────────────────────────────────────
   A tank that loses the same amount at every step. Setup: the
   tank stands full — one unbroken fill, no step marks, no
   count. Solved: one step per equal share of the tank: the
   top band dims as its share drains away, and the step's
   count ticks up the tank's side; the last band carries the
   final tick — the count of steps to empty, computed from
   the givens. */

export function DrainStepsScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "drain-steps" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { total, step } = description;
  const steps = Math.round(total / step);
  const tx = 116;
  const tw = 88;
  const topY = 30;
  const botY = 150;
  const innerTop = topY + 8;
  const innerBot = botY - 6;
  const bandH = (innerBot - innerTop) / steps;
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.4 + s * 0.7);
  return (
    <>
      <path className="cs-line cs-draw" pathLength={1} d="M16 168 Q160 172 304 168" style={delay(0)} />
      {/* The tap at the tank's foot and the bucket it drains to. */}
      <path className="cs-line cs-draw" pathLength={1} d={`M${tx + tw / 2} ${botY} L${tx + tw / 2} ${botY + 8}`} style={delay(0.3)} />
      <g className="cs-pop" style={delay(0.5)}>
        <path className="cs-line" d="M138 160 Q160 156 182 160 L179 172 Q160 175 141 172 Z" />
      </g>
      {phase === "setup" ? (
        <rect className="cs-liquid" x={tx + 5} y={innerTop} width={tw - 10} height={innerBot - innerTop} rx="5" />
      ) : (
        <>
          {Array.from({ length: steps }, (_, s) => (
            <g key={`band-${s}`}>
              <g className="cs-dim" style={delay(stepStart(s))}>
                <rect
                  className="cs-liquid"
                  x={tx + 5}
                  y={(innerTop + s * bandH + 1).toFixed(1)}
                  width={tw - 10}
                  height={Math.max(2, bandH - 2)}
                  rx="3"
                />
              </g>
              <text
                className={`cs-tick${s === steps - 1 ? " cs-tick-final" : ""}`}
                x={tx + tw + 18}
                y={(innerTop + s * bandH + bandH / 2 + 4).toFixed(1)}
                style={delay(stepStart(s) + 0.3)}
              >
                {s + 1}
              </text>
            </g>
          ))}
        </>
      )}
      {/* The tank's own outline stands over the fill in both phases. */}
      <path
        className="cs-bottle cs-draw"
        pathLength={1}
        d={`M${tx + 8} ${topY} Q${tx + tw / 2} ${topY - 5} ${tx + tw - 8} ${topY} Q${tx + tw - 2} ${topY + 40} ${tx + tw - 4} ${botY - 10} Q${tx + tw / 2} ${botY + 3} ${tx + 4} ${botY - 10} Q${tx + 2} ${topY + 40} ${tx + 8} ${topY} Z`}
        style={delay(0.15)}
      />
    </>
  );
}

/* ── right-triangle ────────────────────────────────────────────
   A ramp, a pole's shadow, a roof slope: a right triangle
   whose question states some of its sides (or a side and the
   ground angle) and asks for one more quantity (`find`). The
   description carries ONLY the stated givens. Setup: the
   ground and a tree at the corner — no side of the triangle
   is drawn, so nothing about the answer's size leaks. Solved
   in three steps: 0 the given sides draw in brass, 1 the
   remaining side completes the triangle (dashed where it is
   the computed one) and the ground angle's arc fades in, 2
   the final tick names the asked-for quantity, computed from
   the givens at solve time. */

export function RightTriangleScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "right-triangle" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { find, angleDeg } = description;
  // Complete the triangle from whichever givens the question states.
  let adjacent = description.adjacent ?? 0;
  let opposite = description.opposite ?? 0;
  let hypotenuse = description.hypotenuse ?? 0;
  if (adjacent > 0 && opposite > 0) hypotenuse = Math.hypot(adjacent, opposite);
  else if (opposite > 0 && hypotenuse > 0) adjacent = Math.sqrt(hypotenuse ** 2 - opposite ** 2);
  else if (adjacent > 0 && hypotenuse > 0) opposite = Math.sqrt(hypotenuse ** 2 - adjacent ** 2);
  else if (adjacent > 0 && angleDeg !== undefined) {
    const rad = (angleDeg * Math.PI) / 180;
    opposite = adjacent * Math.tan(rad);
    hypotenuse = adjacent / Math.cos(rad);
  } else if (opposite > 0 && angleDeg !== undefined) {
    const rad = (angleDeg * Math.PI) / 180;
    adjacent = opposite / Math.tan(rad);
    hypotenuse = opposite / Math.sin(rad);
  }
  const angle = Math.atan2(opposite, adjacent);
  const scale = 148 / Math.max(adjacent, opposite, hypotenuse);
  const ox = 58;
  const oy = 154;
  const ax = ox + adjacent * scale;
  const by = oy - opposite * scale;
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.45 + s * 0.85);
  const given = {
    adjacent: description.adjacent !== undefined,
    opposite: description.opposite !== undefined,
    hypotenuse: description.hypotenuse !== undefined,
  };
  const sidePath = (
    d: string,
    isGiven: boolean,
    step: number,
    key: string,
  ) => (
    <path
      key={key}
      className={`cs-line ${isGiven ? "cs-band" : ""} cs-draw`}
      pathLength={1}
      strokeDasharray={isGiven ? undefined : "5 4"}
      d={d}
      style={delay(stepStart(step))}
    />
  );
  const answerText =
    find === "hypotenuse"
      ? fmt(hypotenuse)
      : find === "opposite"
        ? fmt(opposite)
        : find === "angle"
          ? `${Math.round((angle * 180) / Math.PI)}°`
          : fmt(opposite / hypotenuse);
  const tickAt =
    find === "hypotenuse"
      ? { x: (ox + ax) / 2 - 6, y: (oy + by) / 2 - 10 }
      : find === "opposite"
        ? { x: ax + 16, y: (oy + by) / 2 }
        : find === "angle"
          ? { x: ox + 44, y: oy - 14 }
          : { x: ax + 16, y: (oy + by) / 2 };
  const arcR = 30;
  const arcEnd = { x: ox + Math.cos(angle) * arcR, y: oy - Math.sin(angle) * arcR };
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 40 Q160 34 296 40" style={delay(0.1)} />
      <path className="cs-line cs-draw" pathLength={1} d="M14 162 Q160 166 306 162" style={delay(0)} />
      {/* A tree at the corner, dressing in both phases. */}
      <g className="cs-pop" style={delay(0.35)}>
        <path className="cs-line" d={`M${ox - 16} 162 Q${ox - 15} 138 ${ox - 16} 122`} />
        <circle className="cs-stone" cx={ox - 16} cy="112" r="11" />
      </g>
      {phase === "solved" ? (
        <>
          {sidePath(`M${ox} ${oy} Q${(ox + ax) / 2} ${oy + 2} ${ax} ${oy}`, given.adjacent, given.adjacent ? 0 : 1, "adjacent")}
          {sidePath(`M${ax} ${oy} Q${ax + 2} ${(oy + by) / 2} ${ax} ${by}`, given.opposite, given.opposite ? 0 : 1, "opposite")}
          {sidePath(`M${ox} ${oy} Q${(ox + ax) / 2} ${(oy + by) / 2 - 4} ${ax} ${by}`, given.hypotenuse, given.hypotenuse ? 0 : 1, "hypotenuse")}
          {/* The square corner where the legs meet. */}
          <path
            className="cs-line cs-soft cs-fade"
            d={`M${ax - 11} ${oy} L${ax - 11} ${oy - 11} L${ax} ${oy - 11}`}
            style={delay(stepStart(1) + 0.2)}
          />
          <path
            className="cs-line cs-band cs-fade"
            d={`M${ox + arcR} ${oy} A${arcR} ${arcR} 0 0 0 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`}
            style={delay(stepStart(1) + 0.35)}
          />
          <text className="cs-tick cs-tick-final" x={tickAt.x} y={tickAt.y} style={delay(stepStart(2) + 0.5)}>
            {answerText}
          </text>
        </>
      ) : null}
    </>
  );
}

/* ── coordinate-grid ───────────────────────────────────────────
   Two points on a grid map. Setup: the grid (one path, so no
   count of lines can be read off it) and the two points as
   stones — the question's givens, placed spatially, with no
   numbers and no line between them. Solved: when the points
   share a row or column, stones hop the straight gap one unit
   per step, counting as they land, and the last count is the
   final tick; otherwise the two legs draw dashed (steps 0
   and 1) and the straight line closes over them (step 2)
   with the final tick on it — the distance computed from
   the givens. */

export function CoordinateGridScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "coordinate-grid" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { firstX, firstY, secondX, secondY } = description;
  const u = 21;
  const ox = 46;
  const oy = 160;
  const maxX = Math.max(firstX, secondX) + 1;
  const maxY = Math.max(firstY, secondY) + 1;
  const px = (gx: number) => ox + gx * u;
  const py = (gy: number) => oy - gy * u;
  const p1 = { x: px(firstX), y: py(firstY) };
  const p2 = { x: px(secondX), y: py(secondY) };
  const straight = firstY === secondY || firstX === secondX;
  const dist = straight
    ? Math.abs(secondX - firstX) + Math.abs(secondY - firstY)
    : Math.round(Math.hypot(secondX - firstX, secondY - firstY));
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.4 + s * 0.5);
  // The whole grid as ONE path: verticals and horizontals in a
  // single element, starting with a horizontal so no marker
  // pole can be measured off it.
  let gridD = `M${ox} ${oy} L${px(maxX)} ${oy}`;
  for (let gy = 1; gy <= maxY; gy++) gridD += ` M${ox} ${py(gy)} L${px(maxX)} ${py(gy)}`;
  for (let gx = 1; gx <= maxX; gx++) gridD += ` M${px(gx)} ${oy} L${px(gx)} ${py(maxY)}`;
  const hopVec = {
    x: Math.sign(secondX - firstX) * u,
    y: -Math.sign(secondY - firstY) * u,
  };
  return (
    <>
      <path className="cs-line cs-soft" d={gridD} />
      <path className="cs-line cs-draw" pathLength={1} d={`M${ox} ${oy + 6} L${ox} ${py(maxY) - 4} M${ox - 6} ${oy} L${px(maxX) + 6} ${oy}`} style={delay(0.1)} />
      <g className="cs-pop" style={delay(0.4)}>
        <circle className="cs-stone" cx={p1.x} cy={p1.y} r="4.5" />
      </g>
      <g className="cs-pop" style={delay(0.55)}>
        <circle className="cs-stone" cx={p2.x} cy={p2.y} r="4.5" />
      </g>
      {phase === "solved" && straight
        ? Array.from({ length: dist }, (_, i) => {
            const hx = p1.x + hopVec.x * (i + 1);
            const hy = p1.y + hopVec.y * (i + 1);
            return (
              <g key={`hop-${i}`}>
                <path
                  className="cs-line cs-band cs-draw"
                  pathLength={1}
                  d={`M${(hx - hopVec.x).toFixed(1)} ${(hy - hopVec.y).toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)}`}
                  style={delay(stepStart(i))}
                />
                <circle className="cs-stone cs-pop" cx={hx} cy={hy} r="3.4" style={delay(stepStart(i) + 0.15)} />
                <text
                  className={`cs-tick${i === dist - 1 ? " cs-tick-final" : ""}`}
                  x={hx}
                  y={hy + (firstY === secondY ? 20 : 4)}
                  style={delay(stepStart(i) + 0.35)}
                >
                  {i + 1}
                </text>
              </g>
            );
          })
        : null}
      {phase === "solved" && !straight ? (
        <>
          <path
            className="cs-line cs-soft cs-draw"
            pathLength={1}
            strokeDasharray="4 3"
            d={`M${p1.x} ${p1.y} L${p2.x} ${p1.y}`}
            style={delay(stepStart(0))}
          />
          <path
            className="cs-line cs-soft cs-draw"
            pathLength={1}
            strokeDasharray="4 3"
            d={`M${p2.x} ${p1.y} L${p2.x} ${p2.y}`}
            style={delay(stepStart(1))}
          />
          <path
            className="cs-line cs-band cs-draw"
            pathLength={1}
            d={`M${p1.x} ${p1.y} Q${((p1.x + p2.x) / 2).toFixed(1)} ${((p1.y + p2.y) / 2 - 3).toFixed(1)} ${p2.x} ${p2.y}`}
            style={delay(stepStart(2))}
          />
          <text
            className="cs-tick cs-tick-final"
            x={((p1.x + p2.x) / 2).toFixed(1)}
            y={((p1.y + p2.y) / 2 - 12).toFixed(1)}
            style={delay(stepStart(2) + 0.5)}
          >
            {dist}
          </text>
        </>
      ) : null}
    </>
  );
}

/* ── box-volume ────────────────────────────────────────────────
   Filling a container with unit cubes (the box) or stacking
   round discs (the cylinder, via the shape flag). Setup: the
   empty container's wireframe only — no cubes, no discs, so
   no count can be read off it. Solved: one step per layer —
   the layer's cubes pop in across the base grid (or the next
   disc settles onto the stack) — and the final tick names
   the volume, computed from the givens (the cylinder uses
   the question's own circle number). */

export function BoxVolumeScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "box-volume" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.4 + s * 0.7);
  if (description.shape === "cylinder") {
    const { radius, height, pi } = description;
    const cx = 160;
    const baseY = 152;
    const discH = 15;
    const rx = 54;
    const ry = 12;
    const discTop = (s: number) => baseY - (s + 1) * discH;
    return (
      <>
        <path className="cs-line cs-draw" pathLength={1} d="M16 168 Q160 172 304 168" style={delay(0)} />
        {phase === "setup" ? (
          <>
            <path
              className="cs-line cs-draw"
              pathLength={1}
              d={`M${cx - rx} ${discTop(height - 1) + ry} L${cx - rx} ${baseY} A${rx} ${ry} 0 0 0 ${cx + rx} ${baseY} L${cx + rx} ${discTop(height - 1) + ry}`}
              style={delay(0.2)}
            />
            <ellipse className="cs-line cs-draw" pathLength={1} cx={cx} cy={discTop(height - 1) + ry} rx={rx} ry={ry} style={delay(0.35)} />
          </>
        ) : (
          <>
            {Array.from({ length: height }, (_, s) => (
              <g key={`disc-${s}`} className="cs-pop" style={delay(stepStart(s))}>
                <path
                  className="cs-wash"
                  d={`M${cx - rx} ${discTop(s) + ry} L${cx - rx} ${discTop(s) + discH} A${rx} ${ry} 0 0 0 ${cx + rx} ${discTop(s) + discH} L${cx + rx} ${discTop(s) + ry} A${rx} ${ry} 0 0 1 ${cx - rx} ${discTop(s) + ry} Z`}
                />
                <ellipse className="cs-line" cx={cx} cy={discTop(s) + ry} rx={rx} ry={ry} />
              </g>
            ))}
            <text className="cs-tick cs-tick-final" x={cx} y={discTop(height - 1) - 8} style={delay(stepStart(height - 1) + 0.55)}>
              {fmt(pi * radius * radius * height)}
            </text>
          </>
        )}
      </>
    );
  }
  const { length, width, height } = description;
  const cubeW = 17;
  const cubeH = 12;
  const baseX = 66;
  const baseY = 150;
  const cubePos = (c: number, wRow: number, layer: number) => ({
    x: baseX + c * (cubeW + 1.5) + wRow * 9,
    y: baseY - cubeH - layer * (cubeH + 1) - wRow * 5,
  });
  const topBack = cubePos(length - 1, width - 1, height - 1);
  return (
    <>
      <path className="cs-line cs-draw" pathLength={1} d="M14 172 Q160 176 306 172" style={delay(0)} />
      {phase === "setup" ? (
        <>
          {/* The empty crate: a wireframe the cubes will fill. */}
          <path
            className="cs-line cs-draw"
            pathLength={1}
            d={`M${baseX - 6} ${baseY + 4} L${baseX - 6} ${baseY - height * (cubeH + 1) - 2} L${baseX + length * (cubeW + 1.5) + width * 9} ${baseY - height * (cubeH + 1) - 2 - width * 5} L${baseX + length * (cubeW + 1.5) + width * 9} ${baseY + 4 - width * 5}`}
            style={delay(0.2)}
          />
          <path
            className="cs-line cs-soft cs-draw"
            pathLength={1}
            d={`M${baseX - 6} ${baseY + 4} L${baseX + length * (cubeW + 1.5) + width * 9} ${baseY + 4 - width * 5}`}
            style={delay(0.35)}
          />
        </>
      ) : (
        <>
          {Array.from({ length: height }, (_, layer) =>
            Array.from({ length: width }, (_, wRow) =>
              Array.from({ length: length }, (_, c) => {
                const p = cubePos(c, wRow, layer);
                return (
                  <g
                    key={`cube-${layer}-${wRow}-${c}`}
                    className="cs-pop"
                    style={delay(stepStart(layer) + (wRow * length + c) * 0.04)}
                  >
                    <rect className="cs-brick" x={p.x} y={p.y} width={cubeW} height={cubeH} rx="1.5" />
                  </g>
                );
              }),
            ),
          )}
          <text
            className="cs-tick cs-tick-final"
            x={topBack.x + 30}
            y={topBack.y - 8}
            style={delay(stepStart(height - 1) + 0.6)}
          >
            {length * width * height}
          </text>
        </>
      )}
    </>
  );
}

/* ── triangle-area ─────────────────────────────────────────────
   A panel that is NOT a right triangle: two sides meeting at
   a stated angle. Setup: the two given sides stand from their
   shared corner with the angle's arc between them — the
   question's givens, drawn spatially; the third side and the
   height stay undrawn. Solved in three steps: 0 the third
   side closes the panel, 1 the height drops from the far
   corner to the first side (dashed) while the first side
   highlights as the base, 2 the final tick names the area —
   half the first side times the second side times the
   angle's stated sine, computed from the givens. */

export function TriangleAreaScene({
  description,
  phase,
  stepDelay,
}: {
  description: Extract<ClueSceneDescription, { kind: "triangle-area" }>;
  phase: ClueScenePhase;
  stepDelay?: (step: number) => number;
}) {
  const { firstSide, secondSide, angleDeg, sine } = description;
  const rad = (angleDeg * Math.PI) / 180;
  const scale = Math.min(196 / firstSide, 118 / (secondSide * Math.sin(rad)));
  const vx = 54;
  const vy = 154;
  const aEnd = { x: vx + firstSide * scale, y: vy };
  const bEnd = {
    x: vx + secondSide * scale * Math.cos(rad),
    y: vy - secondSide * scale * Math.sin(rad),
  };
  const stepStart = (s: number) => (stepDelay ? stepDelay(s) : 0.45 + s * 0.85);
  const arcR = 34;
  const arcEnd = { x: vx + Math.cos(rad) * arcR, y: vy - Math.sin(rad) * arcR };
  return (
    <>
      <path className="cs-line cs-soft cs-draw" pathLength={1} d="M24 36 Q160 30 296 36" style={delay(0.1)} />
      <path className="cs-line cs-draw" pathLength={1} d="M14 166 Q160 170 306 166" style={delay(0)} />
      {/* The two given sides from their shared corner, and the
          angle's arc between them — givens, in both phases. */}
      <path className="cs-line cs-draw" pathLength={1} d={`M${vx} ${vy} Q${(vx + aEnd.x) / 2} ${vy + 2} ${aEnd.x} ${aEnd.y}`} style={delay(0.2)} />
      <path className="cs-line cs-draw" pathLength={1} d={`M${vx} ${vy} Q${(vx + bEnd.x) / 2 - 3} ${(vy + bEnd.y) / 2} ${bEnd.x.toFixed(1)} ${bEnd.y.toFixed(1)}`} style={delay(0.35)} />
      <path
        className="cs-line cs-soft cs-fade"
        d={`M${vx + arcR} ${vy} A${arcR} ${arcR} 0 0 0 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`}
        style={delay(0.6)}
      />
      {phase === "solved" ? (
        <>
          <path
            className="cs-line cs-draw"
            pathLength={1}
            d={`M${aEnd.x} ${aEnd.y} Q${((aEnd.x + bEnd.x) / 2 + 3).toFixed(1)} ${((aEnd.y + bEnd.y) / 2).toFixed(1)} ${bEnd.x.toFixed(1)} ${bEnd.y.toFixed(1)}`}
            style={delay(stepStart(0))}
          />
          <path
            className="cs-line cs-band cs-fade"
            strokeDasharray="4 3"
            d={`M${bEnd.x.toFixed(1)} ${bEnd.y.toFixed(1)} L${bEnd.x.toFixed(1)} ${vy}`}
            style={delay(stepStart(1))}
          />
          <path
            className="cs-line cs-band cs-fade"
            d={`M${vx} ${vy} Q${(vx + aEnd.x) / 2} ${vy + 2} ${aEnd.x} ${aEnd.y}`}
            style={delay(stepStart(1) + 0.15)}
          />
          <text
            className="cs-tick cs-tick-final"
            x={((vx + aEnd.x + bEnd.x) / 3).toFixed(1)}
            y={((vy + aEnd.y + bEnd.y) / 3 + 16).toFixed(1)}
            style={delay(stepStart(2) + 0.5)}
          >
            {fmt(0.5 * firstSide * secondSide * sine)}
          </text>
        </>
      ) : null}
    </>
  );
}
