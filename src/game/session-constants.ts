/**
 * session-constants.ts — the slice of the session surface that must
 * stay in the entry graph (TD-06.17c, issue #621).
 *
 * The session module itself loads on demand through session-facade.ts,
 * but these names are needed synchronously by the shell: the label
 * tables render, and the idle helpers run in the shell's watcher
 * effects. Everything here is pure data or a dependency-free helper —
 * no storage, no session state. session.ts imports and re-exports
 * every name, so existing importers of "@/game/session" are untouched
 * (the scoring-version.ts pattern from TD-06.17b).
 */
import type { Edition } from "./run.ts";
import type { PickerDifficulty } from "./tier-filter.ts";

/** Two minutes of no interaction kills the session (player back to home). */
export const IDLE_TIMEOUT_MS = 2 * 60 * 1000;

/** Human labels for the per-difficulty success-rate breakdown. */
export const DIFFICULTY_LABELS: Record<PickerDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

/** Human labels for the per-edition score breakdown. */
export const EDITION_LABELS: Record<Edition, string> = {
  globe: "Globe",
  country: "Country",
  state: "State",
};

/**
 * The idle timeout for this page load. Production always uses the
 * fallback; the test harness (tests/harness) may install a global hook
 * to shorten it for E2E. Lives here, not in session.ts, so the shell's
 * watcher can read it before the session module lands.
 */
export function idleTimeoutFromSearch(
  search: string,
  fallback: number = IDLE_TIMEOUT_MS,
): number {
  return (
    (globalThis as { mh?: { i?: (s: string, fb: number) => number } }).mh?.i?.(search, fallback) ??
    fallback
  );
}

/** Warn threshold for a given timeout: 30 s before the kick, or halfway for short E2E timeouts. */
export function idleWarnMsFor(timeoutMs: number): number {
  return timeoutMs > 60_000 ? timeoutMs - 30_000 : Math.floor(timeoutMs / 2);
}
