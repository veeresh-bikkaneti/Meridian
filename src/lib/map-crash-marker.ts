/**
 * Durable map-crash marker (issue #330, fix item 3) — the domain-layer
 * home of the marker core, moved down from the map capability module
 * (TD-04.2) because the domain layer reads it (src/lib/observability.ts).
 * The storage is injected by the caller as a required parameter; this
 * module never touches a platform port. The platform-backed default
 * (the real localStorage when no storage is passed) stays behind the
 * thin wrappers in the map capability module.
 *
 * The session-scoped prior-crash signal (sessionStorage breadcrumb +
 * clean-exit flag) dies with the tab, so a crash loop could restart
 * from a clean slate on a fresh visit. When a boot *detects* a
 * map-attributed crash through that session signal, observability also
 * writes this timestamped marker to localStorage. Later boots consult
 * it under the same 7-day decay as auto map-mode records. It is an
 * auto signal: a manual record still outranks it, and it never changes
 * what the suspected_crash beacon reports — only how long the demotion
 * input lasts.
 */

/** Auto-assigned map modes and the crash marker decay after 7 days. */
export const MAP_MODE_DECAY_MS = 7 * 24 * 60 * 60 * 1000;

/** localStorage key for the durable map-crash marker. */
export const MAP_CRASH_MARKER_KEY = "meridian:map-crash";

/** Parse one stored JSON text, or null when absent/unparseable. */
function readJsonValue(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/** Persist the durable marker at `now` (epoch ms). Never throws. */
export function writeDurableMapCrashMarker(
  storage: Pick<Storage, "setItem"> | null,
  now: number = Date.now(),
): void {
  try {
    storage?.setItem(MAP_CRASH_MARKER_KEY, JSON.stringify({ at: now }));
  } catch {
    // Storage blocked/full — the session signal still works for this tab.
  }
}

/**
 * True when a durable marker exists inside the decay window
 * (MAP_MODE_DECAY_MS). Garbage and stale markers read as absent.
 * Never throws.
 */
export function hasDurableMapCrashMarker(
  storage: Pick<Storage, "getItem"> | null,
  now: number = Date.now(),
): boolean {
  try {
    const parsed: unknown = readJsonValue(storage ? storage.getItem(MAP_CRASH_MARKER_KEY) : null);
    if (!parsed || typeof parsed !== "object") return false;
    const at = (parsed as { at?: unknown }).at;
    if (typeof at !== "number" || !Number.isFinite(at)) return false;
    return now - at <= MAP_MODE_DECAY_MS;
  } catch {
    return false;
  }
}
