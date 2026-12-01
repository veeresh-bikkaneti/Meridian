/**
 * Screen claim (TD-06.19c). One place that applies the contract:
 * among the modules that `wants` the state, the lowest priority
 * wins, then id. The frame helper does not name screen ids.
 */
import type { ScreenModule, ScreenState } from "./contract.ts";

/** The card copy a rendered screen must carry. `releaseFlag` is unchecked here. */
export interface SessionScreenFace {
  readonly surface: string;
  readonly loadingLabel: string;
  readonly releaseFlag: string;
}

/**
 * Lowest priority among modules that want `state`, then id.
 * Null when none claim it. Does not mutate `screens`.
 */
export function pickScreen(
  screens: readonly ScreenModule[],
  state: ScreenState,
): ScreenModule | null {
  const claimed = screens.filter((screen) => screen.wants(state));
  if (claimed.length === 0) return null;
  claimed.sort(
    (a, b) => a.priority - b.priority || a.id.localeCompare(b.id, "en"),
  );
  return claimed[0] ?? null;
}

/** Fail loud when a claimed screen has no card name or leave flag. */
export function sessionScreenFace(screen: ScreenModule): SessionScreenFace {
  const { surface, loadingLabel, releaseFlag } = screen;
  if (
    typeof surface !== "string" ||
    surface.length === 0 ||
    typeof loadingLabel !== "string" ||
    loadingLabel.length === 0 ||
    typeof releaseFlag !== "string" ||
    releaseFlag.length === 0
  ) {
    throw new Error(
      `pick-screen: "${screen.id}" must name surface, loadingLabel, and releaseFlag`,
    );
  }
  return { surface, loadingLabel, releaseFlag };
}
