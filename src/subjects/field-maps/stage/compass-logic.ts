/**
 * Keyboard path for the compass dial. Arrow keys step the needle.
 * Enter confirms the heading on screen.
 */
import { DIAL_STEP_DEG, normalizeAzimuth } from "../field-math.ts";

export type CompassKey = { azimuth: number; confirm: boolean };

export function compassKey(azimuth: number, key: string): CompassKey | null {
  if (key === "Enter") return { azimuth, confirm: true };
  if (key === "ArrowRight" || key === "ArrowUp") {
    return { azimuth: normalizeAzimuth(azimuth + DIAL_STEP_DEG), confirm: false };
  }
  if (key === "ArrowLeft" || key === "ArrowDown") {
    return { azimuth: normalizeAzimuth(azimuth - DIAL_STEP_DEG), confirm: false };
  }
  return null;
}
