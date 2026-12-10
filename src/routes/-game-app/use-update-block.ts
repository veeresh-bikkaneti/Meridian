/**
 * Mid-game update block for the map-quiz run (PWA deferral): while a
 * run is live, this hook holds the "run" claim on the update gate
 * (src/lib/update-gate.ts), so a service-worker update the player
 * accepts mid-run is deferred until the run ends instead of reloading
 * the page under them. Sits beside the composer in the shell layer,
 * like use-boot-effects.ts: the composer is its only consumer.
 */
import { useEffect } from "react";
import { claimUpdateBlock } from "@/lib/update-gate";

export function useRunUpdateBlock(runActive: boolean): void {
  useEffect(() => {
    if (!runActive) return;
    return claimUpdateBlock("run");
  }, [runActive]);
}
