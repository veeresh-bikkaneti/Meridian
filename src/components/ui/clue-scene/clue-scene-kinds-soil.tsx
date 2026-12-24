/**
 * clue-scene-kinds-soil.tsx — the Soil Lab clue films:
 * "texture-jar", "texture-triangle", "profile-cut",
 * "ph-strip", "water-pour", "slope-rain",
 * "terrace-steps" and "soil-map", drawn live in the browser as ink
 * line-art on paper, in the same discipline as the other
 * clue-scene renderers. Each component returns an SVG
 * fragment only; the parent scene supplies the <svg>
 * frame (viewBox="0 0 320 190").
 *
 * Answer-blind, structurally: each component receives
 * ONLY a scene description (the givens from the item's
 * question) and a phase — "setup" before the pick,
 * "solved" after a correct one. The setup film sets the
 * scene only and draws no digits at all; the solved beat
 * spends the layout data the question already gave. The
 * triangle carries corner names, never region names, so
 * the pin's spot reads as a position, not a class. The
 * pH strip carries no words, so a marker's place cannot
 * name acid or basic. The soil cut shows every layer
 * with its letter in both phases; only the highlight
 * waits for the solve.
 *
 * Motion discipline: CSS keyframes only (transform /
 * opacity / stroke draw-on), authored so every element's
 * resting state IS the film's final frame. The parent's
 * still rules freeze all of it under reduced motion.
 *
 * The triangle math lives in the subject's texture
 * module, which this file must not import (layers point
 * down: the renderer may not reach up into subject
 * content). The frame corners come from the kit, the pin
 * arrives as data, and the gridlines below are plain
 * edge lerps — no classification happens here.
 */
import type { CSSProperties } from "react";
import type {
  ClueSceneDescription,
  ClueScenePhase,
} from "../../../subjects/kit/clue-scene-types";
import {
  SOIL_SCENE_TRIANGLE,
  type SoilSceneData,
} from "../../../subjects/kit/clue-scene-soil-types";

const delay = (s: number): CSSProperties => ({ animationDelay: `${s.toFixed(2)}s` });

type SoilDescription = Extract<ClueSceneDescription, { kind: "soil-scene" }>;

const INK = "#33302a";
const PAPER = "#fffdf6";

/** Point a fraction t of the way from a to b (t = 0 at a). */
function edge(
  a: { x: number; y: number },
  b: { x: number; y: number },
  t: number,
): { x: number; y: number } {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** The texture triangle's gridlines: four lines of constant
 * clay, sand and silt each, at 20/40/60/80%. */
function triangleGridlines(): Array<[number, number, number, number]> {
  const { top, bottomLeft, bottomRight } = SOIL_SCENE_TRIANGLE;
  const lines: Array<[number, number, number, number]> = [];
  for (const f of [0.2, 0.4, 0.6, 0.8]) {
    const clayA = edge(top, bottomLeft, 1 - f);
    const clayB = edge(top, bottomRight, 1 - f);
    lines.push([clayA.x, clayA.y, clayB.x, clayB.y]);
    const sandA = edge(bottomLeft, top, 1 - f);
    const sandB = edge(bottomLeft, bottomRight, 1 - f);
    lines.push([sandA.x, sandA.y, sandB.x, sandB.y]);
    const siltA = edge(bottomRight, top, 1 - f);
    const siltB = edge(bottomRight, bottomLeft, 1 - f);
    lines.push([siltA.x, siltA.y, siltB.x, siltB.y]);
  }
  return lines;
}

/* ── texture-jar ──────────────────────────────────────────
   Three jars, three looks: scattered grains, a smooth
   fill, settled clumps. The jars are the given — the
   question names what each feels like — so all three
   stand in both phases. Solved only settles them: a soft
   ring under every jar, no jar singled out. */

function TextureJarScene({ phase }: { phase: ClueScenePhase }) {
  const jars = [
    { x: 40, kind: "grains" },
    { x: 132, kind: "smooth" },
    { x: 224, kind: "clumps" },
  ] as const;
  return (
    <g>
      {jars.map((jar, i) => (
        <g key={jar.kind} className="cs-pop" style={delay(i * 0.15)}>
          <path
            className="cs-draw"
            d={`M${jar.x},62 h56 v78 q0,10 -10,10 h-36 q-10,0 -10,-10 z`}
            fill={PAPER}
            stroke={INK}
            strokeWidth={1.8}
          />
          {jar.kind === "grains" &&
            [
              [14, 118], [28, 130], [42, 120], [20, 140], [36, 144], [48, 132],
              [10, 128], [30, 148], [44, 142],
            ].map(([dx, y]) => (
              <circle key={`${dx}-${y}`} cx={jar.x + dx} cy={y} r={2.6} fill={INK} />
            ))}
          {jar.kind === "smooth" && (
            <path
              d={`M${jar.x + 4},112 h48 v28 q0,10 -10,10 h-28 q-10,0 -10,-10 z`}
              fill="#efe3bc"
              stroke="none"
            />
          )}
          {jar.kind === "clumps" && (
            <g fill="#c9b183" stroke={INK} strokeWidth={1}>
              <ellipse cx={jar.x + 20} cy={132} rx={13} ry={9} />
              <ellipse cx={jar.x + 38} cy={140} rx={12} ry={9} />
              <ellipse cx={jar.x + 28} cy={120} rx={10} ry={7} />
            </g>
          )}
          {phase === "solved" && (
            <ellipse
              className="cs-ring"
              cx={jar.x + 28}
              cy={158}
              rx={30}
              ry={5}
              fill="none"
              stroke={INK}
              strokeWidth={1.4}
            />
          )}
        </g>
      ))}
    </g>
  );
}

/* ── texture-triangle ─────────────────────────────────────
   The triangle with its grid and corner names. Setup
   parks the pin in the middle, claiming no region;
   solved drops it where the question's mix points. The
   pin's spot is data from the description — this file
   never classifies. */

function TextureTriangleScene({
  data,
  phase,
}: {
  data: Extract<SoilSceneData, { scene: "texture-triangle" }>;
  phase: ClueScenePhase;
}) {
  const { top, bottomLeft, bottomRight } = SOIL_SCENE_TRIANGLE;
  const pin =
    phase === "solved"
      ? { x: data.pinX, y: data.pinY }
      : {
          x: (top.x + bottomLeft.x + bottomRight.x) / 3,
          y: (top.y + bottomLeft.y + bottomRight.y) / 3,
        };
  return (
    <g>
      <polygon
        className="cs-draw"
        points={`${top.x},${top.y} ${bottomLeft.x},${bottomLeft.y} ${bottomRight.x},${bottomRight.y}`}
        fill={PAPER}
        stroke={INK}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {triangleGridlines().map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c9b896" strokeWidth={1} />
      ))}
      <text x={top.x} y={top.y - 6} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
        Clay
      </text>
      <text x={bottomLeft.x} y={bottomLeft.y + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
        Sand
      </text>
      <text x={bottomRight.x} y={bottomRight.y + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
        Silt
      </text>
      <g className="cs-pop" style={delay(0.2)}>
        <circle
          cx={pin.x}
          cy={pin.y}
          r={8}
          fill={phase === "solved" ? INK : PAPER}
          stroke={INK}
          strokeWidth={1.8}
        />
        <circle cx={pin.x} cy={pin.y} r={2.6} fill={phase === "solved" ? PAPER : INK} />
      </g>
    </g>
  );
}

/* ── profile-cut ──────────────────────────────────────────
   A cut through the ground: six bands with their
   letters, in both phases — the cut is the given, the
   child reads the order off it. Solved only rings the
   asked layer (or every layer, top to bottom, for the
   order question) and dims the rest. */

const CUT_BANDS = [
  { letter: "O", y0: 22, y1: 40, fill: "#4a3525", light: true },
  { letter: "A", y0: 40, y1: 62, fill: "#6b4a2f", light: true },
  { letter: "E", y0: 62, y1: 80, fill: "#e8ddc4", light: false },
  { letter: "B", y0: 80, y1: 108, fill: "#9a6a3f", light: true },
  { letter: "C", y0: 108, y1: 136, fill: "#c9b183", light: false },
  { letter: "R", y0: 136, y1: 166, fill: "#8d8d8d", light: false },
] as const;

function ProfileCutScene({
  data,
  phase,
}: {
  data: Extract<SoilSceneData, { scene: "profile-cut" }>;
  phase: ClueScenePhase;
}) {
  const x0 = 110;
  const x1 = 210;
  const focused = (letter: string) =>
    phase === "solved" && (data.focus === "all" || data.focus === letter);
  return (
    <g>
      <path
        className="cs-draw"
        d="M28,22 q40,-8 84,0 M236,22 q32,-6 56,2"
        fill="none"
        stroke="#5f7a3a"
        strokeWidth={1.6}
      />
      {CUT_BANDS.map((band, i) => (
        <g key={band.letter} className="cs-fade" style={delay(i * 0.08)}>
          <rect
            x={x0}
            y={band.y0}
            width={x1 - x0}
            height={band.y1 - band.y0}
            fill={band.fill}
            stroke={INK}
            strokeWidth={1.2}
            opacity={phase === "solved" && !focused(band.letter) ? 0.55 : 1}
          />
          <text
            x={x0 + 10}
            y={band.y0 + (band.y1 - band.y0) / 2 + 5}
            fontSize={13}
            fontWeight={700}
            fill={band.light ? PAPER : INK}
          >
            {band.letter}
          </text>
          {focused(band.letter) && (
            <rect
              className="cs-ring"
              x={x0 - 3}
              y={band.y0 - 3}
              width={x1 - x0 + 6}
              height={band.y1 - band.y0 + 6}
              fill="none"
              stroke={INK}
              strokeWidth={2.4}
            />
          )}
        </g>
      ))}
      <path
        className="cs-draw"
        d={`M${x0 - 14},${CUT_BANDS[0].y0} h14 M${x1},${CUT_BANDS[0].y0} h14`}
        stroke={INK}
        strokeWidth={1.4}
      />
    </g>
  );
}

/* ── ph-strip ─────────────────────────────────────────────
   A fourteen-step colour strip, no words and no digits
   on the scale. The markers sit on the question's
   readings in both phases — the readings are givens.
   Solved only rings the markers. */

const PH_COLORS = [
  "#c0392b", "#d3542a", "#e67e22", "#e5983a", "#e5b545", "#d9c25a",
  "#a9bd55", "#7cb342", "#5da24e", "#4a8f57", "#3f7d8c", "#35709e",
  "#4a5fa0", "#6a3d9a",
];

function PhStripScene({
  data,
  phase,
}: {
  data: Extract<SoilSceneData, { scene: "ph-strip" }>;
  phase: ClueScenePhase;
}) {
  const x0 = 30;
  const width = 260;
  const step = width / PH_COLORS.length;
  const markerX = (reading: number) => x0 + (reading / 14) * width;
  return (
    <g>
      {PH_COLORS.map((fill, i) => (
        <rect
          key={i}
          className="cs-fade"
          style={delay(i * 0.04)}
          x={x0 + i * step}
          y={84}
          width={step}
          height={26}
          fill={fill}
        />
      ))}
      <rect
        className="cs-draw"
        x={x0}
        y={84}
        width={width}
        height={26}
        fill="none"
        stroke={INK}
        strokeWidth={1.8}
      />
      {data.readings.map((reading) => (
        <g key={reading} className="cs-pop" style={delay(0.3)}>
          <path
            d={`M${markerX(reading)},64 l7,10 -7,10 -7,-10 z`}
            fill={PAPER}
            stroke={INK}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {phase === "solved" && (
            <circle
              className="cs-ring"
              cx={markerX(reading)}
              cy={74}
              r={13}
              fill="none"
              stroke={INK}
              strokeWidth={1.6}
            />
          )}
        </g>
      ))}
    </g>
  );
}

/* ── water-pour ───────────────────────────────────────────
   Two unmarked jars and water to pour. Setup fills both
   to the same level. Solved spends the hardcoded layout:
   the left jar drains fast, the right holds its water,
   and a puddle gathers under the left. */

function WaterPourScene({ phase }: { phase: ClueScenePhase }) {
  const jars = [
    { x: 56, drains: true },
    { x: 208, drains: false },
  ] as const;
  const level = (drains: boolean) => (phase === "solved" && drains ? 134 : 100);
  return (
    <g>
      <path
        className="cs-draw"
        d="M160,26 q-14,10 -10,24 M160,26 q14,10 10,24"
        fill="none"
        stroke="#5f7a8a"
        strokeWidth={1.6}
      />
      {jars.map((jar, i) => (
        <g key={jar.x} className="cs-pop" style={delay(i * 0.15)}>
          <path
            className="cs-draw"
            d={`M${jar.x},52 h56 v88 q0,10 -10,10 h-36 q-10,0 -10,-10 z`}
            fill={PAPER}
            stroke={INK}
            strokeWidth={1.8}
          />
          <rect
            x={jar.x + 4}
            y={level(jar.drains)}
            width={48}
            height={146 - level(jar.drains)}
            fill="#9ecbe8"
            stroke="none"
          />
          {phase === "solved" && jar.drains && (
            <g className="cs-fade" style={delay(0.4)}>
              <ellipse cx={jar.x + 28} cy={160} rx={34} ry={5} fill="#9ecbe8" />
              <line x1={jar.x + 20} y1={152} x2={jar.x + 20} y2={158} stroke="#5f7a8a" strokeWidth={2} />
              <line x1={jar.x + 36} y1={152} x2={jar.x + 36} y2={158} stroke="#5f7a8a" strokeWidth={2} />
            </g>
          )}
        </g>
      ))}
    </g>
  );
}

/* ── slope-rain ───────────────────────────────────────────
   Rain on a hillside. Rows across the slope are a given
   of the contour question, so they stand in setup. Solved
   shows what the water does: with no rows it sheets off
   the bottom; behind rows it gathers in pools. */

const SLOPE_SURFACE = "M20,44 Q160,92 300,124";
const SLOPE_BODY = `${SLOPE_SURFACE} L300,172 L20,172 Z`;

function SlopeRainScene({
  data,
  phase,
}: {
  data: Extract<SoilSceneData, { scene: "slope-rain" }>;
  phase: ClueScenePhase;
}) {
  const rain = [44, 84, 124, 164, 204, 244, 276].map((x, i) => ({ x, y: 18 + (i % 2) * 8 }));
  const rows = [
    "M20,72 Q160,116 300,146",
    "M20,98 Q160,138 300,162",
  ];
  return (
    <g>
      <path className="cs-draw" d={SLOPE_BODY} fill="#c9b183" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      {rain.map((drop, i) => (
        <line
          key={i}
          className="cs-slide"
          style={delay(i * 0.06)}
          x1={drop.x}
          y1={drop.y}
          x2={drop.x - 4}
          y2={drop.y + 12}
          stroke="#5f7a8a"
          strokeWidth={1.6}
        />
      ))}
      {data.rows === "across" &&
        rows.map((d, i) => (
          <path key={d} className="cs-draw" style={delay(0.2 + i * 0.1)} d={d} fill="none" stroke={INK} strokeWidth={1.6} />
        ))}
      {phase === "solved" && data.rows === "none" && (
        <g className="cs-slide" style={delay(0.3)}>
          <path d="M236,108 Q280,128 300,138 L300,172 L232,172 Q252,140 236,108 z" fill="#9ecbe8" opacity={0.75} />
          <ellipse cx={268} cy={176} rx={40} ry={5} fill="#9ecbe8" />
        </g>
      )}
      {phase === "solved" &&
        data.rows === "across" && (
          <g>
            <ellipse className="cs-fade" style={delay(0.3)} cx={140} cy={104} rx={42} ry={6} fill="#9ecbe8" />
            <ellipse className="cs-fade" style={delay(0.42)} cx={170} cy={130} rx={42} ry={6} fill="#9ecbe8" />
          </g>
        )}
    </g>
  );
}

/* ── terrace-steps ────────────────────────────────────────
   One long slope in setup; solved replaces the smooth
   slope with a staircase cut into it, a pool resting on
   each tread. The steps are the solved beat — the smooth
   slope never shows them first. */

const TERRACE_STEPS =
  "M20,172 L20,58 L80,58 L80,84 L140,84 L140,110 L200,110 L200,136 L260,136 L260,162 L300,162 L300,172 Z";
const TERRACE_POOLS = [
  { cx: 50, cy: 60 },
  { cx: 110, cy: 86 },
  { cx: 170, cy: 112 },
  { cx: 230, cy: 138 },
  { cx: 280, cy: 164 },
];

function TerraceStepsScene({ phase }: { phase: ClueScenePhase }) {
  return (
    <g>
      <path
        className="cs-draw"
        d={phase === "solved" ? TERRACE_STEPS : SLOPE_BODY}
        fill="#c9b183"
        stroke={INK}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {[44, 104, 164, 224, 276].map((x, i) => (
        <line
          key={x}
          className="cs-slide"
          style={delay(i * 0.06)}
          x1={x}
          y1={20 + (i % 2) * 8}
          x2={x - 4}
          y2={32 + (i % 2) * 8}
          stroke="#5f7a8a"
          strokeWidth={1.6}
        />
      ))}
      {phase === "solved" &&
        TERRACE_POOLS.map((pool, i) => (
          <ellipse
            key={pool.cx}
            className="cs-fade"
            style={delay(0.25 + i * 0.12)}
            cx={pool.cx}
            cy={pool.cy}
            rx={24}
            ry={4}
            fill="#9ecbe8"
          />
        ))}
    </g>
  );
}

/* ── soil-map ─────────────────────────────────────────────
   A survey map: coloured patches of land divided by ink
   boundaries, a creek threading through, no words and no
   digits. Setup shows the patches only; solved rings one
   patch — the map unit the question asked the learner to
   read. Which patch is a layout given, never an answer. */

const MAP_PATCHES = [
  { d: "M36,34 h104 v58 h-104 z", fill: "#e8d9a8" },
  { d: "M140,34 h144 v44 h-144 z", fill: "#b7cf9e" },
  { d: "M140,78 h144 v50 h-84 q-30,-18 -60,-24 z", fill: "#d9b48c" },
  { d: "M36,92 h104 q30,6 60,24 v40 h-164 z", fill: "#a8c3a0" },
  { d: "M200,128 h84 v28 h-84 z", fill: "#e3cfa0" },
] as const;

function SoilMapScene({ phase }: { phase: ClueScenePhase }) {
  return (
    <g>
      {MAP_PATCHES.map((patch, i) => (
        <path
          key={patch.d}
          className="cs-fade"
          style={delay(i * 0.08)}
          d={patch.d}
          fill={patch.fill}
          stroke={INK}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      ))}
      <path
        className="cs-draw"
        d="M52,156 q60,-34 118,-30 q58,4 98,-22"
        fill="none"
        stroke="#5f7a8a"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {phase === "solved" && (
        <rect
          className="cs-ring"
          x={146}
          y={40}
          width={132}
          height={32}
          fill="none"
          stroke={INK}
          strokeWidth={2}
        />
      )}
    </g>
  );
}

export function SoilScene({
  description,
  phase,
}: {
  description: SoilDescription;
  phase: ClueScenePhase;
  /** Summary pacing: accepted for the dispatcher's shape; soil scenes run their own stagger. */
  stepDelay?: (step: number) => number;
}) {
  const { data } = description;
  switch (data.scene) {
    case "texture-jar":
      return <TextureJarScene phase={phase} />;
    case "texture-triangle":
      return <TextureTriangleScene data={data} phase={phase} />;
    case "profile-cut":
      return <ProfileCutScene data={data} phase={phase} />;
    case "ph-strip":
      return <PhStripScene data={data} phase={phase} />;
    case "water-pour":
      return <WaterPourScene phase={phase} />;
    case "slope-rain":
      return <SlopeRainScene data={data} phase={phase} />;
    case "terrace-steps":
      return <TerraceStepsScene phase={phase} />;
    case "soil-map":
      return <SoilMapScene phase={phase} />;
  }
}
