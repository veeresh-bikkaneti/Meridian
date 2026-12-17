/**
 * DetectivePair — the new Holmes & Watson drawings (FW-09.10),
 * articulated. The old rig art and 3D layer are retired from wired
 * surfaces; every pose renders a new drawing (pair-drawings.ts),
 * lazily, sliced into painted parts — head, torso, two arms, two
 * legs with knee-jointed shins — each clipped from the same drawing
 * and rotated about its real joint (neck/shoulder/hip/knee) by the
 * pair-motion cycles in detective.css: walk (leg swing, knee bend,
 * foot plant, arm counter-swing), talk (head nod, arm gesture,
 * mouth flap in time with the voice), jump, clap, high-five pump,
 * cheer-up nod+wave. At rest the slices align into the untouched
 * drawing; prefers-reduced-motion shows that still.
 * Answer-blind by construction: only pose / facing / speaking /
 * motion. No pipe, ever.
 */
import type { ReactElement } from "react";
import type { HolmesPose, WatsonPose } from "@/game/loop/detective/detective-poses.ts";
import type { CharacterRig } from "@/game/characters/contract.ts";
import { pairDrawing } from "./pair-drawings.ts";
import type { PairMotion } from "./pair-host-line.ts";

export type DetectiveFacing = "left" | "right";
export interface HolmesRigProps {
  pose: HolmesPose;
  facing?: DetectiveFacing;
  speaking?: boolean;
  mouthPulse?: number;
  halo?: boolean;
  rig?: CharacterRig;
  motion?: PairMotion;
}
export interface WatsonRigProps {
  pose: WatsonPose;
  facing?: DetectiveFacing;
  speaking?: boolean;
  mouthPulse?: number;
  halo?: boolean;
  rig?: CharacterRig;
  motion?: PairMotion;
}
/* Measured on the new drawings (FW-09.10), in each drawing's own
 * viewBox units: Holmes raised palm at x106/120, y12/178; Watson
 * raised palm at x28/134, y26/140. CELEBRATE_LAYOUT scales both to
 * rig height so the palms meet. */
export const HIGH_FIVE_CONTACT = {
  holmes: { x: 106, y: 12 },
  watson: { x: 28, y: 26 },
} as const;
export const DETECTIVE_RIG_HEIGHT_PX = 104;
const holmesScale = DETECTIVE_RIG_HEIGHT_PX / 178;
const watsonScale = DETECTIVE_RIG_HEIGHT_PX / 140;
export const CELEBRATE_LAYOUT = {
  rigHeightPx: DETECTIVE_RIG_HEIGHT_PX,
  holmesContactPx: { x: HIGH_FIVE_CONTACT.holmes.x * holmesScale, y: HIGH_FIVE_CONTACT.holmes.y * holmesScale },
  watsonContactPx: { x: HIGH_FIVE_CONTACT.watson.x * watsonScale, y: HIGH_FIVE_CONTACT.watson.y * watsonScale },
  watsonOffsetPx: {
    x: HIGH_FIVE_CONTACT.holmes.x * holmesScale - HIGH_FIVE_CONTACT.watson.x * watsonScale,
    y: HIGH_FIVE_CONTACT.holmes.y * holmesScale - HIGH_FIVE_CONTACT.watson.y * watsonScale,
  },
} as const;

/** Painted-part slices per character, in viewBox units: clip rect
 * (x, y, w, h) cut from the drawing + joint pivot (transform
 * origin). Rects overlap into the torso so a rotated limb never
 * opens a gap; the head slice paints last, over the arm overlaps. */
interface Part { name: string; clip: readonly [number, number, number, number]; joint: readonly [number, number] }
const PARTS: Record<"holmes" | "watson", { viewBox: string; w: number; h: number; mouth: readonly [number, number, number, number]; parts: Part[] }> = {
  holmes: {
    viewBox: "0 0 120 178", w: 120, h: 178, mouth: [66, 34, 5, 3.4],
    parts: [
      { name: "leg-b", clip: [56, 120, 38, 34], joint: [74, 128] },
      { name: "arm-swing", clip: [70, 40, 50, 96], joint: [80, 58] },
      { name: "bob", clip: [16, 42, 88, 94], joint: [60, 132] },
      { name: "leg-a", clip: [28, 120, 38, 34], joint: [46, 128] },
      { name: "arm-front", clip: [0, 0, 48, 108], joint: [42, 58] },
      { name: "head", clip: [26, 0, 68, 54], joint: [60, 48] },
    ],
  },
  watson: {
    viewBox: "0 0 134 140", w: 134, h: 140, mouth: [60, 50, 6, 3.4],
    parts: [
      { name: "leg-b", clip: [62, 104, 42, 20], joint: [82, 112] },
      { name: "arm-swing", clip: [86, 46, 48, 72], joint: [94, 62] },
      { name: "bob", clip: [12, 48, 110, 70], joint: [67, 114] },
      { name: "leg-a", clip: [30, 104, 42, 20], joint: [50, 112] },
      { name: "arm-front", clip: [0, 14, 50, 100], joint: [42, 62] },
      { name: "head", clip: [22, 0, 92, 60], joint: [67, 54] },
    ],
  },
};
/** Knee joint + shin slice (lower leg) nested inside each leg. */
const SHIN: Record<"holmes" | "watson", Record<"leg-a" | "leg-b", Part>> = {
  holmes: {
    "leg-a": { name: "shin-a", clip: [28, 148, 38, 30], joint: [46, 152] },
    "leg-b": { name: "shin-b", clip: [56, 148, 38, 30], joint: [74, 152] },
  },
  watson: {
    "leg-a": { name: "shin-a", clip: [30, 122, 42, 18], joint: [50, 126] },
    "leg-b": { name: "shin-b", clip: [62, 122, 42, 18], joint: [82, 126] },
  },
};

function motionFor(pose: string, speaking: boolean, motion?: PairMotion): PairMotion | "idle" {
  if (motion) return motion;
  if (pose === "walk") return "walk";
  if (pose === "celebrate-jump" || pose === "clap") return "jump";
  if (pose === "high-five") return "high-five";
  if (speaking) return "talk";
  return "idle";
}

function Drawing({ who, pose, facing, speaking, mouthPulse = 0, motion }: {
  who: "holmes" | "watson"; pose: string; facing: DetectiveFacing;
  speaking: boolean; mouthPulse?: number; motion?: PairMotion;
}): ReactElement {
  const flip = (who === "holmes" && facing === "left") || (who === "watson" && facing === "right");
  const rig = PARTS[who];
  const src = pairDrawing(who, pose);
  const clipId = (name: string) => `pair-${who}-${name}`;
  const slice = (part: Part, children?: ReactElement) => (
    <g
      key={part.name}
      data-part={part.name}
      clipPath={`url(#${clipId(part.name)})`}
      style={{ transformOrigin: `${part.joint[0]}px ${part.joint[1]}px` }}
    >
      <image href={src} x={0} y={0} width={rig.w} height={rig.h} />
      {children}
    </g>
  );
  return (
    <svg
      className={`detective-rig detective-${who} detective-pose-${pose} pair-drawing pair-motion-${motionFor(pose, speaking, motion)}${speaking ? " detective-speaking" : ""}`}
      data-pose={pose}
      data-pair-drawing={who}
      viewBox={rig.viewBox}
      role="img"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        {[...rig.parts, SHIN[who]["leg-a"], SHIN[who]["leg-b"]].map((part) => (
          <clipPath key={part.name} id={clipId(part.name)}>
            <rect x={part.clip[0]} y={part.clip[1]} width={part.clip[2]} height={part.clip[3]} />
          </clipPath>
        ))}
      </defs>
      {rig.parts.map((part) =>
        part.name === "leg-a" || part.name === "leg-b"
          ? slice(part, slice(SHIN[who][part.name]))
          : slice(part),
      )}
      {speaking ? (
        <ellipse
          key={mouthPulse}
          className="detective-mouth pair-drawing-mouth"
          cx={rig.mouth[0]} cy={rig.mouth[1]} rx={rig.mouth[2]} ry={rig.mouth[3]}
          fill="#7a2e22"
        />
      ) : null}
    </svg>
  );
}
export function HolmesRig({ pose, facing = "right", speaking = false, mouthPulse, motion }: HolmesRigProps): ReactElement {
  return <Drawing who="holmes" pose={pose} facing={facing} speaking={speaking} mouthPulse={mouthPulse} motion={motion} />;
}
export function WatsonRig({ pose, facing = "right", speaking = false, mouthPulse, motion }: WatsonRigProps): ReactElement {
  return <Drawing who="watson" pose={pose} facing={facing} speaking={speaking} mouthPulse={mouthPulse} motion={motion} />;
}
