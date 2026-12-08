/**
 * Issue #343: post-load arming for the #330 Scout upgrade soak.
 *
 * The upgrade timer arms at the map's first idle, but the upgrade callback
 * (Play's `handleScoutUpgrade`, passed only when the trial is eligible) may
 * arrive after the map has already loaded and idled — eligibility lands
 * once the shared flags load resolves — or disappear mid-flight (going home
 * clears eligibility). This helper owns that state machine so the map
 * component stays thin: it records whether the first idle arrived, arms the
 * soak exactly once, and cancels an armed soak when the callback goes away.
 *
 * The timer is the production path (`createScoutUpgradeTimer`); this helper
 * only decides WHEN `markScoutReady` / `cancel` are called on it.
 */
import type { ScoutUpgradeTimerHandle } from "./scout-upgrade-timer.ts";

export interface ScoutUpgradeArming {
  /** The scout map reached its first idle render. */
  noteIdle: (callbackPresent: boolean) => void;
  /** The upgrade callback appeared (true) or disappeared (false) after load. */
  noteCallback: (present: boolean) => void;
}

export function createScoutUpgradeArming(
  timer: ScoutUpgradeTimerHandle,
): ScoutUpgradeArming {
  let idleReached = false;
  let armed = false;
  let settled = false;
  return {
    noteIdle: (present) => {
      idleReached = true;
      if (present && !armed && !settled) {
        timer.markScoutReady();
        armed = true;
      }
    },
    noteCallback: (present) => {
      if (present) {
        if (idleReached && !armed && !settled) {
          timer.markScoutReady();
          armed = true;
        }
      } else if (armed && !settled) {
        timer.cancel();
        // Terminal for this mount: settled stays true, so no later
        // appearance can call markScoutReady again on the settled timer.
        // `armed` means "the soak is live"; `settled` means "cancelled" —
        // the two never double as each other.
        settled = true;
      }
    },
  };
}
