/**
 * session-facade.ts — the entry-graph-safe way for the shell to use the
 * session module (TD-06.17c, issue #621).
 *
 * Why this file exists: session.ts (the score accumulator's storage,
 * validation, and summary math) was statically imported by the shell,
 * which folded it into the first-load `routes` chunk. The shell now
 * talks to this facade instead. The facade dynamically imports the
 * real module — the bundler splits it into its own chunk — and the
 * boot chain awaits `preloadSession()` behind the existing splash gate
 * BEFORE the first restore read, so in a correct boot every call below
 * delegates to the landed module and behaves exactly as the static
 * import did. Lazy screens keep importing session.ts directly from
 * their own chunks; both paths resolve to the same module instance.
 *
 * Fail-closed contract (the belt-and-braces path a correct boot never
 * takes — e.g. the module chunk 404s on a stale deploy): a call made
 * before the module lands kicks the import and answers with the
 * "no session" value for its type — readers return null, checks
 * return false, transforms return their input unchanged, and
 * startSession / summarizeSession return null (the shell's session
 * state is nullable end to end, so null is a handled answer, never a
 * fabricated session). Values are absent, never invented, and the next
 * call retries the import because a failed import evicts the cache.
 * Constants and the dependency-free idle helpers are NOT here — they
 * live in session-constants.ts, which the shell imports statically.
 */
import type {
  DiscardedShadow,
  Session,
  SessionSummary,
} from "./session.ts";
import type { Run } from "./run.ts";

type SessionModule = typeof import("./session.ts");
type BankInput = Parameters<SessionModule["bankPlace"]>[1];

let modulePromise: Promise<SessionModule | null> | null = null;
let loadedModule: SessionModule | null = null;

type SessionModuleImporter = () => Promise<SessionModule>;

const defaultImporter: SessionModuleImporter = () => import("./session.ts");

let moduleImporter: SessionModuleImporter = defaultImporter;

/** Swap the module import (the same named-binding pattern as
 * territory's setTerritoryModuleImporter), or pass null to restore
 * the real one. Resets all facade state, so the failure contract
 * (never rejects, retry eviction, timeout) is exercised end-to-end
 * by session-facade.test.ts against a clean facade. */
export function setSessionModuleImporter(
  importer: SessionModuleImporter | null,
): void {
  moduleImporter = importer ?? defaultImporter;
  modulePromise = null;
  loadedModule = null;
}

function loadSessionModule(): Promise<SessionModule | null> {
  if (!modulePromise) {
    // A synchronously-throwing importer (a test seam can; the real
    // import() cannot) must fail closed like a rejected import, never
    // throw out of a reader.
    let attempt: Promise<SessionModule>;
    try {
      attempt = moduleImporter();
    } catch {
      attempt = Promise.reject(new Error("session module import threw"));
    }
    modulePromise = attempt.then(
      (mod) => {
        loadedModule = mod;
        return mod;
      },
      () => {
        // Chunk-level failure: evict so the next call retries, and
        // resolve null — callers map that to "no session", the same
        // fail-closed state as blocked storage. Deliberately NOT wired
        // into the chunk-reload flow (same disposition as
        // territory-preload.ts): the game stays playable and the next
        // boot retries, instead of reloading over this chunk.
        modulePromise = null;
        return null;
      },
    );
  }
  return modulePromise;
}

/** The boot's bound on the session-module fetch (#209's territory
 * precedent): a chunk fetch that neither resolves nor rejects must
 * fail closed into a session-less boot, never hold the splash. */
export const SESSION_PRELOAD_TIMEOUT_MS = 10_000;

/** Load the session module. The boot chain awaits this before the
 * first restore read. Resolves once the module lands, the import
 * settles as failed, or `timeoutMs` elapses — a hung attempt is
 * evicted so the next call retries, and if the hung import ever does
 * land it still heals the cache for later calls. Never rejects. */
export function preloadSession(
  timeoutMs: number = SESSION_PRELOAD_TIMEOUT_MS,
): Promise<void> {
  const attempt = loadSessionModule();
  return new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      if (modulePromise === attempt) modulePromise = null;
      resolve();
    }, timeoutMs);
    attempt.then(() => {
      clearTimeout(timer);
      resolve();
    });
  });
}

/** The stored session, or null when none survives / the module has
 * not landed yet (fail-closed — see the header). */
export function readSession(): Session | null {
  if (!loadedModule) {
    void loadSessionModule();
    return null;
  }
  return loadedModule.readSession();
}

/** Persist the session. A call before the module lands is dropped
 * (the import is kicked); every real write happens after boot. */
export function writeSession(session: Session): void {
  if (!loadedModule) {
    void loadSessionModule();
    return;
  }
  loadedModule.writeSession(session);
}

/** Clear the stored session (ambient storage); reports whether the
 * real clear ran. Callers holding an INJECTED storage backend (the
 * Start-over reset) use clearSession in session-storage.ts directly —
 * this facade wrapper has no target parameter by design. */
export function clearSession(): boolean {
  if (!loadedModule) {
    void loadSessionModule();
    return false;
  }
  return loadedModule.clearSession();
}

/** The discarded-game shadow left by an idle kill, or null. */
export function readDiscardedShadow(): DiscardedShadow | null {
  if (!loadedModule) {
    void loadSessionModule();
    return null;
  }
  return loadedModule.readDiscardedShadow();
}

/** Clear the discarded-game shadow. */
export function clearDiscardedShadow(): void {
  if (!loadedModule) {
    void loadSessionModule();
    return;
  }
  loadedModule.clearDiscardedShadow();
}

/** Tally the banked places into the end-of-game summary; null before
 * the module lands (callers already treat a summary as optional). */
export function summarizeSession(session: Session): SessionSummary | null {
  if (!loadedModule) {
    void loadSessionModule();
    return null;
  }
  return loadedModule.summarizeSession(session);
}

/** True only for a landed module's live check; false before it lands,
 * so an unknown session is never treated as live. Keeps the real
 * function's type guard so callers narrow exactly as before. */
export function isSessionLive(
  session: Session | null,
  dateKey: string,
): session is Session {
  if (!loadedModule) {
    void loadSessionModule();
    return false;
  }
  return loadedModule.isSessionLive(session, dateKey);
}

/** True only for a landed module's expiry check; false before it
 * lands, so an unknown session is never killed on a guess. */
export function isIdleExpired(
  session: Session,
  now: number,
  timeoutMs?: number,
): boolean {
  if (!loadedModule) {
    void loadSessionModule();
    return false;
  }
  return loadedModule.isIdleExpired(session, now, timeoutMs);
}

/** Mint a fresh session; null before the module lands (never a
 * fabricated session — the shell keeps its previous state). */
export function startSession(dateKey: string, now: number): Session | null {
  if (!loadedModule) {
    void loadSessionModule();
    return null;
  }
  return loadedModule.startSession(dateKey, now);
}

/** Stamp activity on the session; the input, unchanged, before the
 * module lands. */
export function touchSession(session: Session, now: number): Session {
  if (!loadedModule) {
    void loadSessionModule();
    return session;
  }
  return loadedModule.touchSession(session, now);
}

/** Mark the session ended; the input, unchanged, before the module lands. */
export function endSession(session: Session): Session {
  if (!loadedModule) {
    void loadSessionModule();
    return session;
  }
  return loadedModule.endSession(session);
}

/** Bank one scored place; the input, unchanged, before the module lands. */
export function bankPlace(session: Session, input: BankInput): Session {
  if (!loadedModule) {
    void loadSessionModule();
    return session;
  }
  return loadedModule.bankPlace(session, input);
}

/** Seed a fresh session from a run's banked results; the input,
 * unchanged, before the module lands. */
export function seedSessionFromRun(session: Session, run: Run): Session {
  if (!loadedModule) {
    void loadSessionModule();
    return session;
  }
  return loadedModule.seedSessionFromRun(session, run);
}

/** Whole-percent success rate for display; the em dash (the real
 * function's no-data answer) before the module lands. */
export function formatSuccessRate(hits: number, places: number): string {
  if (!loadedModule) {
    void loadSessionModule();
    return "—";
  }
  return loadedModule.formatSuccessRate(hits, places);
}
