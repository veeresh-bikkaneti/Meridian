/** New Holmes & Watson drawings (FW-09.10) — the pair of record.
 * Every pose maps to a new drawing; the old rig art is retired from
 * wired surfaces. Celebrate = jump/high-five/clap; cheer-up = ack /
 * station-idle (kind, never blaming). */
import { assetBase } from "../../lib/asset-base.ts";

export const PAIR_DRAWING_BASE = "assets/detective/pair-drawings";
const HOLMES: Record<string, string> = {
  "celebrate-jump": "holmes-celebrate-jump.svg",
  "high-five": "holmes-high-five.svg",
  clap: "holmes-clap.svg",
  ack: "holmes-ack.svg",
};
const WATSON: Record<string, string> = {
  "celebrate-jump": "watson-celebrate-jump.svg",
  "high-five": "watson-high-five.svg",
  clap: "watson-clap.svg",
  "station-idle": "watson-station-idle.svg",
};
export function pairDrawing(who: "holmes" | "watson", pose: string): string {
  const table = who === "holmes" ? HOLMES : WATSON;
  const fallback = who === "holmes" ? "holmes-ack.svg" : "watson-station-idle.svg";
  return `${assetBase()}${PAIR_DRAWING_BASE}/${table[pose] ?? fallback}`;
}
export const CELEBRATE_POSES = ["celebrate-jump", "high-five", "clap"] as const;
export const CHEER_UP_POSES = ["ack", "station-idle"] as const;
