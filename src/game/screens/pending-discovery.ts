/**
 * Registry discovery vs the session frame (TD-06.19d).
 *
 * Home paints as soon as the shell is ready. The screen-module
 * chunks keep loading in the background. This helper is the whole
 * decision, and it is pure so the unit runner can call it: the
 * frame filler is JSX, which that runner cannot import.
 *
 * - idle: no registry flag is open, so Home (or another branch) may paint
 * - loading: a flag is open and discovery has not settled
 * - failed: a flag is open and discovery rejected — the filler throws
 * - ready: modules are in hand
 */
export const PENDING_SCREEN_LABEL = "Loading…";

export type PendingDiscovery =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "failed"; error: unknown }
  | { kind: "ready" };

export function pendingDiscovery(
  screens: readonly unknown[] | null,
  error: unknown,
  registryOpen: boolean,
): PendingDiscovery {
  if (!registryOpen) return { kind: "idle" };
  if (screens !== null) return { kind: "ready" };
  if (error != null) return { kind: "failed", error };
  return { kind: "loading" };
}
