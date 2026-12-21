/**
 * DetectivePair — Holmes & Watson painted figures (owner art
 * ruling 2026-12-20, Option 2): the transparent whole-figure
 * poses pair-holmes.webp / pair-watson.webp on every surface,
 * replacing the flat authored-shape rig. Pose / facing /
 * speaking / motion stay the only inputs (answer-blind); the
 * pose reads through whole-figure bob cycles in detective.css
 * (pair-motion-*), never limb articulation. Layout boxes are
 * the shipped rig boxes (104 px tall, Watson's figure 0.75x,
 * feet planted at the box bottom) so stations, gutter, dock,
 * bench and celebrate geometry do not move. No pipe, ever.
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

export const DETECTIVE_RIG_HEIGHT_PX = 104;
/** Celebrate cluster: Holmes at the origin, Watson offset right
 * so the painted figures stand side by side with feet level
 * (the flat rig's palm-contact offset lifted Watson 5 px; the
 * painted pose has no raised palm, so y is 0). The spark crowns
 * the gap between their heads. */
export const CELEBRATE_LAYOUT = {
  rigHeightPx: DETECTIVE_RIG_HEIGHT_PX,
  holmesContactPx: { x: 63.1, y: 25.7 },
  watsonOffsetPx: { x: 53.75, y: 0 },
} as const;

// import.meta.env exists under Vite; under the node test runner
// it is undefined and the base falls back to the domain root.
const PAIR_ASSET_BASE = `${import.meta.env?.BASE_URL ?? "/"}assets/detective/`;

function motionFor(pose: string, speaking: boolean, motion?: PairMotion): PairMotion | "idle" {
  if (motion) return motion;
  if (pose === "walk") return "walk";
  if (pose === "celebrate-jump" || pose === "clap") return "jump";
  if (pose === "high-five") return "high-five";
  if (pose === "handshake") return "handshake";
  if (speaking) return "talk";
  return "idle";
}

function Figure({ who, pose, facing, speaking, motion, halo }: {
  who: "holmes" | "watson"; pose: string; facing: DetectiveFacing;
  speaking: boolean; motion?: PairMotion; halo?: boolean;
}): ReactElement {
  // Painted poses face the player; facing flips the whole figure
  // (Holmes base right, Watson base left, as the rig shipped).
  const flip = (who === "holmes" && facing === "left") || (who === "watson" && facing === "right");
  return (
    <span
      className={`detective-rig detective-${who} detective-pose-${pose} pair-drawing pair-motion-${motionFor(pose, speaking, motion)}${speaking ? " detective-speaking" : ""}`}
      data-pose={pose}
      data-pair-rig={who}
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {halo ? <span className="pair-halo" data-halo="true" /> : null}
      <img
        className={`pair-figure pair-figure-${who}`}
        src={`${PAIR_ASSET_BASE}pair-${who}.webp`}
        alt=""
        aria-hidden="true"
        draggable={false}
      />
    </span>
  );
}
export function HolmesRig({ pose, facing = "right", speaking = false, motion, halo }: HolmesRigProps): ReactElement {
  return <Figure who="holmes" pose={pose} facing={facing} speaking={speaking} motion={motion} halo={halo} />;
}
export function WatsonRig({ pose, facing = "right", speaking = false, motion, halo }: WatsonRigProps): ReactElement {
  return <Figure who="watson" pose={pose} facing={facing} speaking={speaking} motion={motion} halo={halo} />;
}
