/**
 * DetectivePair — the new Holmes & Watson drawings (FW-09.10).
 * The old rig art and 3D layer are retired from wired surfaces;
 * every pose renders a new drawing (pair-drawings.ts), lazily.
 * Answer-blind by construction: only pose / facing / speaking.
 * No pipe, ever. Speaking adds mouth movement + body bob in time
 * with the voice; walk/celebrate/cheer-up motion lives in
 * detective.css and stops under prefers-reduced-motion.
 */
import type { ReactElement } from "react";
import type { HolmesPose, WatsonPose } from "@/game/loop/detective/detective-poses.ts";
import type { CharacterRig } from "@/game/characters/contract.ts";
import { pairDrawing } from "./pair-drawings.ts";

export type DetectiveFacing = "left" | "right";
export interface HolmesRigProps {
  pose: HolmesPose;
  facing?: DetectiveFacing;
  speaking?: boolean;
  mouthPulse?: number;
  halo?: boolean;
  rig?: CharacterRig;
}
export interface WatsonRigProps {
  pose: WatsonPose;
  facing?: DetectiveFacing;
  speaking?: boolean;
  mouthPulse?: number;
  halo?: boolean;
  rig?: CharacterRig;
}
/* Measured on the new drawings (FW-09.10): Holmes flipped
 * (facing="left") puts his raised palm at x106/120, y12/178;
 * Watson natural (facing="left") palm at x20/134, y18/140. */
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

function Drawing({ who, pose, facing, speaking, mouthPulse = 0 }: {
  who: "holmes" | "watson"; pose: string; facing: DetectiveFacing; speaking: boolean; mouthPulse?: number;
}): ReactElement {
  const flip = (who === "holmes" && facing === "left") || (who === "watson" && facing === "right");
  return (
    <span
      className={`detective-rig detective-${who} detective-pose-${pose} pair-drawing${speaking ? " detective-speaking" : ""}`}
      data-pose={pose}
      data-pair-drawing={who}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <img src={pairDrawing(who, pose)} alt="" aria-hidden="true" loading="lazy" draggable={false} />
      {speaking ? <span key={mouthPulse} className="pair-drawing-mouth" aria-hidden="true" /> : null}
    </span>
  );
}
export function HolmesRig({ pose, facing = "right", speaking = false, mouthPulse }: HolmesRigProps): ReactElement {
  return <Drawing who="holmes" pose={pose} facing={facing} speaking={speaking} mouthPulse={mouthPulse} />;
}
export function WatsonRig({ pose, facing = "right", speaking = false, mouthPulse }: WatsonRigProps): ReactElement {
  return <Drawing who="watson" pose={pose} facing={facing} speaking={speaking} mouthPulse={mouthPulse} />;
}
