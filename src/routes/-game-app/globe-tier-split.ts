/**
 * Globe tier-split decision (TD-06.18b): globeTierSplitFor, moved
 * verbatim out of the game composer (src/routes/-game-app.tsx). It
 * sits beside the composer in the shell layer; the composer is its
 * only consumer.
 */
import { type Edition } from "@/game/run";
import { resolveGlobeTierSplit } from "@/lib/globe-tier-split";

/**
 * The globeTierSplit decision for a run's pool load. Only the Globe consults
 * the flag (and thereby waits for flags.json, at most ~1.5s, only on the first
 * Globe run of a page load); every other region gets false at once. Both
 * placesFor call sites use this one helper, and the resolver caches the first
 * answer, so a run's two loads can never disagree.
 */
export function globeTierSplitFor(edition: Edition, regionId: string): Promise<boolean> {
  return edition === "globe" && regionId === "globe"
    ? resolveGlobeTierSplit()
    : Promise.resolve(false);
}
