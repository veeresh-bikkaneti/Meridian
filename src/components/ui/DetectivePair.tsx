/**
 * DetectivePair — Holmes & Watson rig, REBUILT whole-limb
 * (FW-09.10 fix round 3). The sliced-drawing rig tore and
 * ghosted: overlapping clip rects duplicated torso/arms and
 * limbs separated at the cuts. This rig is authored shapes:
 * every limb is one whole tapered part pivoted at its real
 * joint — thigh at hip, shin+shoe at knee, upper arm at
 * shoulder, forearm+hand at elbow — so nothing can tear,
 * ghost, or detach. Head/torso are whole shapes too; the
 * mouth sits inside the face and only opens while speaking.
 * Palette/proportions follow the approved drawings
 * (docs/pair-drawings/svg-reference, kept as reference
 * art); motion cycles live in detective.css pair-motion-*.
 * Answer-blind: only pose / facing / speaking / motion.
 * No pipe, ever.
 */
import type { ReactElement } from "react";
import type { HolmesPose, WatsonPose } from "@/game/loop/detective/detective-poses.ts";
import type { CharacterRig } from "@/game/characters/contract.ts";
import type { PairMotion } from "./pair-host-line.ts";

export type DetectiveFacing = "left" | "right";
export interface HolmesRigProps {
  pose: HolmesPose | "handshake";
  facing?: DetectiveFacing;
  speaking?: boolean;
  mouthPulse?: number;
  halo?: boolean;
  rig?: CharacterRig;
  motion?: PairMotion;
}
export interface WatsonRigProps {
  pose: WatsonPose | "handshake";
  facing?: DetectiveFacing;
  speaking?: boolean;
  mouthPulse?: number;
  halo?: boolean;
  rig?: CharacterRig;
  motion?: PairMotion;
}

/** Rig geometry of record (viewBox 0 0 120 178, both figures;
 * Watson is shorter inside the same box so palms can meet at
 * one rendered height). Palm anchors are where hands land in
 * the high-five / handshake poses, unflipped. */
export const RIG_GEOMETRY = {
  viewBox: "0 0 120 178",
  holmes: {
    mouth: { x: 66, y: 47 },
    face: { cx: 60, cy: 38, rx: 17, ry: 20 },
    highFivePalm: { x: 108, y: 44 },
    handshakePalm: { x: 110, y: 106 },
    clapPalm: { x: 60, y: 94 },
    footY: 174,
  },
  watson: {
    mouth: { x: 53, y: 79 },
    face: { cx: 60, cy: 64, rx: 22, ry: 20 },
    highFivePalm: { x: 16, y: 53 },
    handshakePalm: { x: 6, y: 110 },
    clapPalm: { x: 60, y: 106 },
    footY: 174,
  },
} as const;
export const HIGH_FIVE_CONTACT = {
  holmes: RIG_GEOMETRY.holmes.highFivePalm,
  watson: RIG_GEOMETRY.watson.highFivePalm,
} as const;
export const DETECTIVE_RIG_HEIGHT_PX = 104;
const scale = DETECTIVE_RIG_HEIGHT_PX / 178;
/** Celebrate high-five: Holmes faces right (palm at his right),
 * Watson stands to his right facing left (palm at his left);
 * Watson's offset makes the two palms coincide in the cluster. */
export const CELEBRATE_LAYOUT = {
  rigHeightPx: DETECTIVE_RIG_HEIGHT_PX,
  holmesContactPx: { x: HIGH_FIVE_CONTACT.holmes.x * scale, y: HIGH_FIVE_CONTACT.holmes.y * scale },
  watsonContactPx: { x: HIGH_FIVE_CONTACT.watson.x * scale, y: HIGH_FIVE_CONTACT.watson.y * scale },
  watsonOffsetPx: {
    x: (HIGH_FIVE_CONTACT.holmes.x - HIGH_FIVE_CONTACT.watson.x) * scale,
    y: (HIGH_FIVE_CONTACT.holmes.y - HIGH_FIVE_CONTACT.watson.y) * scale,
  },
} as const;
/** PairHost handshake: Holmes facing right, Watson facing left,
 * side by side in flow. Watson shifts left so palms coincide. */
export const HANDSHAKE_LAYOUT = {
  watsonOffsetPx: {
    x: (RIG_GEOMETRY.holmes.handshakePalm.x - 120 - RIG_GEOMETRY.watson.handshakePalm.x) * scale,
    y: (RIG_GEOMETRY.holmes.handshakePalm.y - RIG_GEOMETRY.watson.handshakePalm.y) * scale,
  },
} as const;

type PartName =
  | "leg-back" | "shin-back" | "leg-front" | "shin-front"
  | "arm-back" | "fore-back" | "arm-front" | "fore-front"
  | "bob" | "head";
/** Pose angles (deg, about each joint; + = clockwise on screen
 * for the unflipped figure). Motion CSS adds the cycle on the
 * inner group; this outer angle is the held pose. */
const POSES: Record<string, Partial<Record<PartName, number>>> = {
  idle: {},
  walk: { "leg-front": 10, "leg-back": -10, "arm-front": -8, "arm-back": 8 },
  ack: { "arm-front": -34, "fore-front": 72 },
  "station-idle": { "arm-front": -34, "fore-front": -72, "arm-back": -18, "fore-back": -64 },
  notebook: { "arm-front": -34, "fore-front": -72, "arm-back": -18, "fore-back": -64 },
  "celebrate-jump": {
    "arm-front": -130, "fore-front": -26, "arm-back": 130, "fore-back": 26,
    "leg-front": -16, "shin-front": 34, "leg-back": 14, "shin-back": 40,
  },
  clap: { "arm-front": 0, "fore-front": 80, "arm-back": 0, "fore-back": -80 },
  "high-five": { "arm-front": -148, "fore-front": 64 },
  handshake: { "arm-front": -26, "fore-front": -10 },
  dock: { "arm-front": -20, "fore-front": -40 },
  search: { "arm-front": -64, "fore-front": -30, head: 6 },
  announce: { "arm-front": -120, "fore-front": -16 },
  "berth-think": { "arm-front": -30, "fore-front": -96, head: 5 },
  "gaze-up": { head: -7 },
  "card-look": { head: 8, "arm-front": -34, "fore-front": -72 },
  pout: { head: 7, "arm-front": 14, "arm-back": -14 },
  read: { head: 8, "arm-front": -34, "fore-front": -72, "arm-back": -18, "fore-back": -64 },
  think: { "arm-front": -30, "fore-front": -96, head: 5 },
  gasp: { "arm-front": -70, "fore-front": -80, head: -5 },
  "notebook-mark": { "arm-front": -40, "fore-front": -60, "arm-back": -18, "fore-back": -64 },
};
/** Per-character pose overrides: arm lengths/shoulder heights
 * differ, so reach poses are FK-solved per figure to land the
 * palm on its RIG_GEOMETRY anchor (proof harness re-checks). */
const POSE_OVERRIDES: Record<"holmes" | "watson", Record<string, Partial<Record<PartName, number>>>> = {
  holmes: {},
  watson: {
    "high-five": { "arm-back": 140, "fore-back": 16 },
    handshake: { "arm-back": 74, "fore-back": -56 },
    clap: { "arm-front": 26, "fore-front": 86, "arm-back": -26, "fore-back": -86 },
    "celebrate-jump": {
      "arm-front": -140, "fore-front": -16, "arm-back": 140, "fore-back": 16,
      "leg-front": -16, "shin-front": 34, "leg-back": 14, "shin-back": 40,
    },
    ack: { "arm-back": 34, "fore-back": -72 },
  },
};
function poseAngles(who: "holmes" | "watson", pose: string): Partial<Record<PartName, number>> {
  return { ...(POSES[pose] ?? {}), ...(POSE_OVERRIDES[who][pose] ?? {}) };
}

interface Char {
  skin: string; coat: string; coatDark: string; trouser: string;
  shoe: string; hat: string; hair: string;
  hipF: [number, number]; hipB: [number, number];
  kneeF: [number, number]; kneeB: [number, number];
  ankleF: [number, number]; ankleB: [number, number];
  toe: 1 | -1;
  shoF: [number, number]; shoB: [number, number];
  elbF: [number, number]; elbB: [number, number];
  handF: [number, number]; handB: [number, number];
  neck: [number, number];
}
const HOLMES: Char = {
  skin: "#f2c49b", coat: "#a53318", coatDark: "#7c2410", trouser: "#6d3b22",
  shoe: "#4a2413", hat: "#8a2c14", hair: "#4a2c17",
  hipF: [68, 118], hipB: [52, 118], kneeF: [70, 146], kneeB: [50, 146],
  ankleF: [70, 168], ankleB: [50, 168], toe: 1,
  shoF: [78, 66], shoB: [42, 66], elbF: [87, 92], elbB: [33, 92],
  handF: [85, 116], handB: [35, 116], neck: [60, 56],
};
const WATSON: Char = {
  skin: "#f4c79a", coat: "#1d4e89", coatDark: "#14365f", trouser: "#9a6a3c",
  shoe: "#4a2c17", hat: "#16365c", hair: "#6d4a2a",
  hipF: [70, 128], hipB: [50, 128], kneeF: [71, 151], kneeB: [49, 151],
  ankleF: [71, 168], ankleB: [49, 168], toe: -1,
  shoF: [86, 92], shoB: [34, 92], elbF: [94, 114], elbB: [26, 114],
  handF: [92, 134], handB: [28, 134], neck: [60, 82],
};

function motionFor(pose: string, speaking: boolean, motion?: PairMotion): PairMotion | "idle" {
  if (motion) return motion;
  if (pose === "walk") return "walk";
  if (pose === "celebrate-jump" || pose === "clap") return "jump";
  if (pose === "high-five") return "high-five";
  if (pose === "handshake") return "handshake";
  if (speaking) return "talk";
  return "idle";
}

/** One whole limb segment: tapered capsule from joint to joint. */
function segment(
  name: PartName, from: [number, number], to: [number, number],
  width: number, fill: string, angle: number, children?: ReactElement,
): ReactElement {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy * (width / 2);
  const py = ux * (width / 2);
  const d = `M${from[0] + px},${from[1] + py} L${to[0] + px * 0.78},${to[1] + py * 0.78} `
    + `Q${to[0] + ux * width * 0.32},${to[1] + uy * width * 0.32} ${to[0] - px * 0.78},${to[1] - py * 0.78} `
    + `L${from[0] - px},${from[1] - py} Q${from[0] - ux * width * 0.4},${from[1] - uy * width * 0.4} ${from[0] + px},${from[1] + py} Z`;
  return (
    <g key={name} style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${from[0]}px ${from[1]}px` }}>
      <g data-part={name} style={{ transformOrigin: `${from[0]}px ${from[1]}px` }}>
        <path d={d} fill={fill} />
        {children}
      </g>
    </g>
  );
}

function leg(
  c: Char, side: "front" | "back", angles: Partial<Record<PartName, number>>,
): ReactElement {
  const hip = side === "front" ? c.hipF : c.hipB;
  const knee = side === "front" ? c.kneeF : c.kneeB;
  const ankle = side === "front" ? c.ankleF : c.ankleB;
  const shinName = `shin-${side}` as PartName;
  const shoe = (
    <g data-part={`foot-${side}`} style={{ transformOrigin: `${ankle[0]}px ${ankle[1]}px` }}>
      <path
        d={`M${ankle[0] - 6},${ankle[1] + 6} L${ankle[0] + c.toe * 13},${ankle[1] + 6} `
          + `Q${ankle[0] + c.toe * 16},${ankle[1] + 6} ${ankle[0] + c.toe * 15},${ankle[1] + 2} `
          + `L${ankle[0] + c.toe * 4},${ankle[1] - 3} L${ankle[0] - 5},${ankle[1] - 3} Z`}
        fill={c.shoe}
      />
    </g>
  );
  const shin = segment(shinName, knee, ankle, 13, c.trouser, angles[shinName] ?? 0, shoe);
  return segment(`leg-${side}` as PartName, hip, knee, 16, c.trouser, angles[`leg-${side}` as PartName] ?? 0, shin);
}

function arm(
  c: Char, side: "front" | "back", angles: Partial<Record<PartName, number>>,
): ReactElement {
  const sho = side === "front" ? c.shoF : c.shoB;
  const elb = side === "front" ? c.elbF : c.elbB;
  const hand = side === "front" ? c.handF : c.handB;
  const foreName = `fore-${side}` as PartName;
  const palm = (
    <g data-part={`hand-${side}`}>
      <circle cx={hand[0]} cy={hand[1]} r={7} fill={c.skin} />
      <path d={`M${hand[0] - 5},${hand[1] - 4} q5,-7 10,0`} stroke={c.skin} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
  const fore = segment(foreName, elb, hand, 12, c.coat, angles[foreName] ?? 0, palm);
  return segment(`arm-${side}` as PartName, sho, elb, 15, c.coat, angles[`arm-${side}` as PartName] ?? 0, fore);
}

function torso(who: "holmes" | "watson", c: Char): ReactElement {
  if (who === "holmes") {
    return (
      <g>
        <path d="M42,62 Q60,52 78,62 L84,128 Q72,136 64,126 L60,96 L56,126 Q48,136 36,128 Z" fill={c.coat} />
        <path d="M52,58 L60,78 L68,58 L64,54 L60,64 L56,54 Z" fill="#f3e2c7" />
        <path d="M58,64 L62,64 L61,86 L59,86 Z" fill="#5c1a0c" />
        <path d="M42,62 L36,128 Q44,134 52,128 L48,70 Z" fill={c.coatDark} opacity={0.55} />
      </g>
    );
  }
  return (
    <g>
      <path d="M34,88 Q60,76 86,88 L90,140 Q74,148 66,138 L60,108 L54,138 Q46,148 30,140 Z" fill={c.coat} />
      <path d="M48,84 L60,106 L72,84 L66,80 L60,92 L54,80 Z" fill="#f3e2c7" />
      <path d="M57,92 L63,92 L62,116 L58,116 Z" fill="#8a5a2a" />
      <path d="M34,88 L30,140 Q40,146 48,140 L44,94 Z" fill={c.coatDark} opacity={0.55} />
      <circle cx={76} cy={118} r={2.4} fill="#0e2a47" />
      <circle cx={77} cy={130} r={2.4} fill="#0e2a47" />
    </g>
  );
}

function head(
  who: "holmes" | "watson", c: Char, speaking: boolean, mouthPulse: number,
  angles: Partial<Record<PartName, number>>,
): ReactElement {
  const g = RIG_GEOMETRY[who];
  const dir = who === "holmes" ? 1 : -1;
  return (
    <g style={{ transform: `rotate(${angles.head ?? 0}deg)`, transformOrigin: `${c.neck[0]}px ${c.neck[1]}px` }}>
      <g data-part="head" style={{ transformOrigin: `${c.neck[0]}px ${c.neck[1]}px` }}>
        <ellipse cx={g.face.cx} cy={g.face.cy} rx={g.face.rx} ry={g.face.ry} fill={c.skin} />
        <circle cx={g.face.cx - dir * g.face.rx + dir * 2} cy={g.face.cy + 2} r={4.5} fill={c.skin} />
        {/* nose toward facing */}
        <path d={`M${g.face.cx + dir * (g.face.rx - 3)},${g.face.cy + 1} q${dir * 6},3 ${dir * 1},7`} stroke="#d99a68" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <circle cx={g.face.cx + dir * 7} cy={g.face.cy - 4} r={2.4} fill="#2a1a10" />
        <circle cx={g.face.cx - dir * 4} cy={g.face.cy - 4} r={2.1} fill="#2a1a10" />
        <path d={`M${g.face.cx + dir * 3},${g.face.cy - 10} q${dir * 5},-2 ${dir * 9},0`} stroke={c.hair} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <circle cx={g.face.cx - dir * 9} cy={g.face.cy + 6} r={4} fill="#e89a7a" opacity={0.55} />
        {who === "watson" ? (
          <path d={`M${g.mouth.x - 11},${g.mouth.y - 5} q11,-6 22,0 q-4,6 -11,4 q-7,2 -11,-4 Z`} fill="#6d4a2a" />
        ) : null}
        {/* Mouth inside the face: opens only while speaking,
            closed line at rest / pauses / end. */}
        {speaking ? (
          <ellipse
            key={mouthPulse}
            className="detective-mouth pair-drawing-mouth"
            data-mouth="open"
            cx={g.mouth.x} cy={g.mouth.y} rx={6.4} ry={4.6}
            fill="#7a2e22"
          />
        ) : (
          <path
            data-mouth="closed"
            d={`M${g.mouth.x - 6},${g.mouth.y} q6,4 12,0`}
            stroke="#8a4a34" strokeWidth={2.2} fill="none" strokeLinecap="round"
          />
        )}
        {who === "holmes" ? (
          <g>
            <path d="M40,30 Q42,10 60,9 Q78,10 80,30 L86,34 Q60,27 34,34 Z" fill={c.hat} />
            <path d="M40,30 L34,44 Q40,46 44,40 Z" fill={c.hat} />
            <path d="M80,30 L86,44 Q80,46 76,40 Z" fill={c.hat} />
            <circle cx={60} cy={9} r={3.4} fill={c.hat} />
          </g>
        ) : (
          <g>
            <path d="M38,56 Q40,36 60,35 Q80,36 82,56 Z" fill={c.hat} />
            <ellipse cx={60} cy={57} rx={27} ry={5} fill={c.hat} />
          </g>
        )}
      </g>
    </g>
  );
}

function Drawing({ who, pose, facing, speaking, mouthPulse = 0, motion, halo }: {
  who: "holmes" | "watson"; pose: string; facing: DetectiveFacing;
  speaking: boolean; mouthPulse?: number; motion?: PairMotion; halo?: boolean;
}): ReactElement {
  const flip = (who === "holmes" && facing === "left") || (who === "watson" && facing === "right");
  const c = who === "holmes" ? HOLMES : WATSON;
  const angles = poseAngles(who, pose);
  return (
    <svg
      className={`detective-rig detective-${who} detective-pose-${pose} pair-drawing pair-motion-${motionFor(pose, speaking, motion)}${speaking ? " detective-speaking" : ""}`}
      data-pose={pose}
      data-pair-rig={who}
      viewBox={RIG_GEOMETRY.viewBox}
      role="img"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {halo ? <ellipse data-halo="true" cx={60} cy={92} rx={52} ry={84} fill="#ffd76a" opacity={0.28} /> : null}
      {leg(c, "back", angles)}
      {arm(c, "back", angles)}
      <g data-part="bob" style={{ transformOrigin: "60px 130px" }}>
        {torso(who, c)}
      </g>
      {leg(c, "front", angles)}
      {head(who, c, speaking, mouthPulse, angles)}
      {arm(c, "front", angles)}
    </svg>
  );
}
export function HolmesRig({ pose, facing = "right", speaking = false, mouthPulse, motion, halo }: HolmesRigProps): ReactElement {
  return <Drawing who="holmes" pose={pose} facing={facing} speaking={speaking} mouthPulse={mouthPulse} motion={motion} halo={halo} />;
}
export function WatsonRig({ pose, facing = "right", speaking = false, mouthPulse, motion, halo }: WatsonRigProps): ReactElement {
  return <Drawing who="watson" pose={pose} facing={facing} speaking={speaking} mouthPulse={mouthPulse} motion={motion} halo={halo} />;
}
