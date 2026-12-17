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
  halo?: boolean;
  rig?: CharacterRig;
}
export interface WatsonRigProps {
  pose: WatsonPose;
  facing?: DetectiveFacing;
  speaking?: boolean;
  halo?: boolean;
  rig?: CharacterRig;
}
export const HIGH_FIVE_CONTACT = {
  holmes: { x: 99, y: 25 },
  watson: { x: 15, y: 21 },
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

function Drawing({ who, pose, facing, speaking }: {
  who: "holmes" | "watson"; pose: string; facing: DetectiveFacing; speaking: boolean;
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
      {speaking ? <span className="pair-drawing-mouth" aria-hidden="true" /> : null}
    </span>
  );
}
export function HolmesRig({ pose, facing = "right", speaking = false }: HolmesRigProps): ReactElement {
  return <Drawing who="holmes" pose={pose} facing={facing} speaking={speaking} />;
}
export function WatsonRig({ pose, facing = "right", speaking = false }: WatsonRigProps): ReactElement {
  return <Drawing who="watson" pose={pose} facing={facing} speaking={speaking} />;
}
