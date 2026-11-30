/**
 * Run start notice target (TD-06.18b): BAND_LABELS and
 * startNoticeTarget, moved verbatim out of the game composer
 * (src/routes/-game-app.tsx). They sit beside the composer in the
 * shell layer; the composer is their only consumer.
 */
import { type Edition, type Run } from "@/game/run";
import { type PickerDifficulty } from "@/game/tier-filter";

/** Display names of the learning paths, used by the in-run start notice. */
export const BAND_LABELS: Record<PickerDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/**
 * What the in-run start notice calls the thing being loaded: the band name
 * when the player stays in the same place and only changes the learning path
 * (celebration "Try Medium"), otherwise the place name (Hard-clear "Try
 * <neighbor>", "Try <country>", "Play the Globe").
 */
export function startNoticeTarget(
  run: Run,
  target: { edition: Edition; regionId: string; regionName: string; choice: PickerDifficulty },
): { label: string; scope: "band" | "region" } {
  return target.edition === run.edition && target.regionId === run.regionId
    ? { label: BAND_LABELS[target.choice], scope: "band" }
    : { label: target.regionId === "globe" ? "the Globe" : target.regionName, scope: "region" };
}
