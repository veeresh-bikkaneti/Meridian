/**
 * session-storage.ts — the session's storage keys and clear operations
 * (TD-06.17c, issue #621).
 *
 * Why this leaf exists: reset-history.ts (the Start-over surgery) needs
 * to clear the session and its discarded-game shadow from INJECTED
 * storage backends, and it is composed into the shell bundle through
 * Play — so its static import of session.ts pinned the whole session
 * module in the first-load chunk. The clears are storage-only (they
 * never read or shape a Session value), so they live here with the
 * keys they operate on; session.ts imports and re-exports every name,
 * so existing "@/game/session" importers are untouched (the
 * scoring-version.ts / session-constants.ts pattern). The read/write
 * paths stay in session.ts, behind the lazy boundary.
 */
import { resolveLocal, resolveSession } from "./storage-slot.ts";

export const SESSION_KEY = "meridian.session";

export const DISCARDED_NOTICE_KEY = "meridian.discarded-notice";

export type SessionStorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export function clearDiscardedShadow(): void {
  try {
    resolveLocal()?.removeItem(DISCARDED_NOTICE_KEY);
  } catch {
    // A stale shadow is fail-closed at read time (shape-checked).
  }
}

/**
 * Drop the persisted session. With no argument this keeps the original
 * behaviour (the global sessionStorage, errors swallowed — the in-memory
 * copy is dropped by the caller too). The "Start over" reset passes its
 * injected storage and reads the return value: removal follows
 * resetProfile()'s precedent (on failure, overwrite with the empty
 * value — "" reads back as no session, since readSession fails closed
 * on an empty payload), and true is returned only when a re-read proves
 * the key is gone or emptied.
 */
export function clearSession(target?: SessionStorageLike): boolean {
  const s = target ?? resolveSession();
  if (!s) return true; // No storage = nothing was ever persisted.
  // Fix round M1: only a session that actually existed may take its
  // shadow with it. A no-op clear (no stored session — e.g. the idle
  // activity listener persisting a null session on any click) must
  // never destroy an unrelated preserved record, such as a shadow
  // deferred past an mc2 notice for a later boot.
  let hadStoredSession = false;
  try {
    const raw = s.getItem(SESSION_KEY);
    hadStoredSession = raw !== null && raw !== "";
  } catch {
    hadStoredSession = false;
  }
  try {
    s.removeItem(SESSION_KEY);
  } catch {
    try {
      s.setItem(SESSION_KEY, "");
    } catch {
      // Both paths blocked; the verification below reports it.
    }
  }
  try {
    const raw = s.getItem(SESSION_KEY);
    const cleared = raw === null || raw === "";
    // Removing the session removes its shadow too: a deliberately
    // reset session must never resurrect as a discarded-game notice.
    if (cleared && hadStoredSession) clearDiscardedShadow();
    return cleared;
  } catch {
    return false;
  }
}

/**
 * Fix round 2: the injected-storage twin of clearDiscardedShadow, for
 * the Start-over reset path (resetHistory). The global
 * clearDiscardedShadow() cannot serve reset: resetHistory's contract
 * is injected storage, and its U-R6 rule forbids touching the globals.
 * Removal mirrors clearSession's precedent (on failure, overwrite with
 * the empty value — "" reads back as no shadow, since the shadow read
 * fails closed on an empty payload), and true is returned only when a
 * re-read proves the key is gone or emptied. No storage means nothing
 * was ever persisted, so the step reports success.
 */
export function clearDiscardedShadowFrom(
  storage?: SessionStorageLike,
): boolean {
  if (!storage) return true;
  try {
    storage.removeItem(DISCARDED_NOTICE_KEY);
  } catch {
    try {
      storage.setItem(DISCARDED_NOTICE_KEY, "");
    } catch {
      // Both paths blocked; the verification below reports it.
    }
  }
  try {
    const raw = storage.getItem(DISCARDED_NOTICE_KEY);
    return raw === null || raw === "";
  } catch {
    return false;
  }
}
