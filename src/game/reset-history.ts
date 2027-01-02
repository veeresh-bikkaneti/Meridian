/**
 * "Start over" reset — one wipe of the player's game history, composed
 * from the per-store clears in their owner modules (manifest
 * 2026-10-28, §2/§6). This module owns no store of its own: it calls
 * clearReviewDeck / clearLearningStore / clearTrailHistory /
 * clearLoopStore / clearColdtrailStore / clearSession /
 * clearDiscardedShadowFrom / clearAgeProfileForReset and reports an
 * honest partition — a store that could not be cleared lands in
 * `failed`, the rest still clear, and success is claimed only when
 * `failed` is empty (D4). The UI pairs this with the in-memory half:
 * replaceSession(null) plus the epoch/event refresh (D6/D14/D15).
 *
 * Amendment (2026-11-15, full reset for shared devices): the
 * age-band profile joins the wipe (the "age-profile" step, via
 * its owner module's clearAgeProfileForReset). Before this, the
 * reset deliberately kept the profile — the confirm copy's
 * "Your grown-up choices stay" — so on a shared device the next
 * player inherited the last player's band and was never asked.
 * Now a reset returns the app to first-run state: no band set
 * (the picker's pills show again), no saved or resumable game,
 * no history. (Player preferences joined the wipe on
 * 2026-12-17 — see that amendment below.)
 *
 * Amendment (2026-12-17, fully fresh for the next player): the
 * player preferences join the wipe as the "preferences" step —
 * difficulty (both keys), sound and the read-aloud answer return
 * to first-run defaults, so a shared device does not hand the
 * next player the last player's choices. Two device settings
 * deliberately stay, and the confirm copy says so: high contrast
 * (an accessibility need, not a player choice to undo) and the
 * map mode (picked for the device's capability). Badges stay.
 *
 * Amendment (2026-11-18): the per-subject progress store (the
 * Why Learn picker's solved-unit records, owned by
 * subject-progress.ts) joins the wipe as the "subject-progress"
 * step, through its owner module's clear-all — a full reset
 * leaves no subject progress behind, exactly as the per-subject
 * Reset on each picker card clears just its own subject.
 *
 * The one exception to "no raw key removal here" is the paused-run keys
 * (`meridian.run` / `meridian.run.mc2` / `meridian.run.mc3` / `meridian.drop`, the "paused-run" step below): those
 * keys have no owner module — they live in the UI layer
 * (game-app.tsx) — and a surviving run would re-seed the cleared
 * session via seedSessionFromRun when its edition is reopened (D13).
 *
 * Never throws: storage can be blocked, full, or absent, and a reset
 * attempt must always end in a report, not a crash.
 */

import { clearReviewDeck, readReviewDeck, deckCounts } from "./review-deck.ts";
import { clearLearningStore, readLearningStore } from "./learning.ts";
import { clearTrailHistory } from "./trail.ts";
import { clearLoopStore } from "./loop/index.ts";
import { clearColdtrailStore } from "./coldtrail/index.ts";
import { clearSession, clearDiscardedShadowFrom, SESSION_KEY } from "./session-storage.ts";
import { clearChallengeAttempts } from "./challenge-attempts.ts";
import {
  clearAgeProfileForReset,
  validateProfile,
  PROFILE_STORAGE_KEY,
} from "./age-profile/index.ts";
import { clearAllSubjectProgress } from "./subject-progress-store-key.ts";
import { ENVIROTHON_PROGRESS_KEY } from "./envirothon/progression.ts";
import {
  resolveLocal as resolveSlotLocal,
  resolveSession as resolveSlotSession,
  type GameStorageBackend,
} from "./storage-slot.ts";

export type ResetStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length: number;
  key(index: number): string | null;
};

export type ResetHistoryResult = {
  /** Names of the stores verified cleared, in clear order. */
  cleared: string[];
  /** Stores that could not be cleared (the UI keeps the dialog open). */
  failed: { store: string }[];
};

/** Paused-run keys, pinned by the storage key registry. */
export const RUN_KEY = "meridian.run";
export const RUN_MC2_KEY = "meridian.run.mc2";
export const RUN_MC3_KEY = "meridian.run.mc3";
export const DROP_KEY = "meridian.drop";

/**
 * Player-preference keys the "preferences" step removes (pinned by
 * the storage key registry). No single owner module clears them
 * together, so — like the paused-run keys — they are named here.
 * High contrast (`meridian.palette`) and map mode are NOT in this
 * list: accessibility and device capability persist by design.
 */
export const PREFERENCE_KEYS = [
  "meridian.difficulty",
  "meridian.difficulty.byModule",
  "meridian.sound",
  "meridian.readAloudPref.v1",
] as const;

function clearPreferences(local: ResetStorage | undefined): boolean {
  if (!local) return true; // No storage = nothing was ever persisted.
  let ok = true;
  for (const key of [...PREFERENCE_KEYS, ENVIROTHON_PROGRESS_KEY]) {
    try {
      local.removeItem(key);
      if (local.getItem(key) !== null) ok = false;
    } catch {
      ok = false;
    }
  }
  return ok;
}

function resolveLocal(explicit?: ResetStorage): ResetStorage | undefined {
  if (explicit) return explicit;
  try {
    return resolveSlotLocal();
  } catch {
    return undefined;
  }
}

function resolveSession(
  explicit?: ResetStorage,
): GameStorageBackend | undefined {
  if (explicit) return explicit;
  try {
    return resolveSlotSession();
  } catch {
    return undefined;
  }
}

/**
 * The paused-run keys (D13): both run slots plus the current-place
 * drop. Removal only — there is no empty value a
 * run could be overwritten with that a reader would treat as "no run"
 * more honestly than a failed report, so a blocked removal fails the
 * step and the player can retry.
 */
function clearPausedRun(session: GameStorageBackend | undefined): boolean {
  if (!session) return true; // No storage = nothing was ever persisted.
  let ok = true;
  for (const key of [RUN_KEY, RUN_MC2_KEY, RUN_MC3_KEY, DROP_KEY]) {
    try {
      session.removeItem(key);
      if (session.getItem(key) !== null) ok = false;
    } catch {
      ok = false;
    }
  }
  return ok;
}

export function resetHistory(
  storage?: ResetStorage,
  sessionStorageArg?: ResetStorage,
): ResetHistoryResult {
  const local = resolveLocal(storage);
  const session = resolveSession(sessionStorageArg);
  // Each step: the store's name and a thunk calling its owner
  // module's clear with the injected storage (U-R6). Thunks keep
  // the local (enumerable) and session (three-method) shapes
  // apart — no step's storage is ever widened to fit the other.
  const steps: [string, () => boolean][] = [
    ["review-deck", () => clearReviewDeck(local)],
    ["learning", () => clearLearningStore(local)],
    ["trail", () => clearTrailHistory(local)],
    ["geodetective", () => clearLoopStore(local)],
    ["coldtrail", () => clearColdtrailStore(local)],
    ["challenge-attempts", () => clearChallengeAttempts(local)],
    ["session", () => clearSession(session)],
    // Fix round 2: a Start-over reset with no stored session used to
    // leave a preserved shadow behind (clearSession's hadStoredSession
    // gate, correctly, does not touch it) — and that shadow would fire
    // as a discarded-game notice on a later boot, resurrecting history
    // the player just wiped. Clear it from the INJECTED local storage
    // (never the globals — U-R6); the global clearDiscardedShadow()
    // cannot serve reset, and a raw-key removal here would violate
    // this module's documented no-raw-key rule (paused-run keys only).
    ["discarded-shadow", () => clearDiscardedShadowFrom(local)],
    ["paused-run", () => clearPausedRun(session)],
    // Amendment (2026-11-15, see the header note): the age-band
    // profile is part of the full clean-out, cleared through its
    // owner module's reset clear (injected local storage only —
    // U-R6). Its change event is what drops the picker back to
    // the first-run band pills in place.
    ["age-profile", () => clearAgeProfileForReset(local)],
    // Per-subject progress (the Why Learn picker's solved-unit
    // records) joins the wipe through its owner module's
    // clear-all, in this composition's injected-storage pattern.
    ["subject-progress", () => clearAllSubjectProgress(local)],
    // Fully fresh (2026-12-17, see the header note): difficulty,
    // sound and read-aloud return to first-run defaults. The
    // in-memory half (difficulty state, sound listeners) is the
    // host's, via the history-reset event it already dispatches.
    ["preferences", () => clearPreferences(local)],
  ];
  const cleared: string[] = [];
  const failed: { store: string }[] = [];
  for (const [store, clear] of steps) {
    let ok = false;
    try {
      ok = clear();
    } catch {
      ok = false; // A clear that throws is a failed store, never a crash.
    }
    if (ok) cleared.push(store);
    else failed.push({ store });
  }
  // Post-clear re-read verification (D4): a store whose clear reported
  // success but whose data still reads back as present is moved to
  // failed — the success toast must never fire over surviving history.
  // (The enumerated/legacy stores verify inside their owner modules,
  // where the key lists belong; the single-document stores are re-read
  // here through their owners' readers.)
  const moveToFailed = (store: string) => {
    const i = cleared.indexOf(store);
    if (i !== -1) {
      cleared.splice(i, 1);
      failed.push({ store });
    }
  };
  // Each check answers "is this store's data still present?" —
  // a yes (or a throw) moves the store to failed.
  // No post-clear re-read for subject-progress: its clear-all
  // verifies by re-read inside the owner module and reports
  // honestly through the step result, like the enumerated stores.
  const stillPresent: [string, () => boolean][] = [
    [
      "review-deck",
      () => {
        const deck = readReviewDeck(local);
        return !!deck && deckCounts(deck).total > 0;
      },
    ],
    [
      "learning",
      () => {
        const learning = readLearningStore(local);
        return (
          !!learning &&
          (Object.keys(learning.records).length > 0 || learning.daysPlayed.length > 0)
        );
      },
    ],
    [
      "session",
      () => {
        const raw = session?.getItem(SESSION_KEY);
        return raw !== null && raw !== undefined && raw !== "";
      },
    ],
    [
      "age-profile",
      () => {
        const raw = local?.getItem(PROFILE_STORAGE_KEY);
        if (raw === null || raw === undefined || raw === "") return false;
        // An unset blob (the removal-blocked overwrite fallback)
        // reads as no band everywhere, so it counts as cleared; an
        // active profile still on disk is a failed reset.
        try {
          return validateProfile(JSON.parse(raw))?.status === "active";
        } catch {
          return false; // A corrupt blob fails closed to unset at load.
        }
      },
    ],
  ];
  for (const [store, check] of stillPresent) {
    try {
      if (check()) moveToFailed(store);
    } catch {
      moveToFailed(store);
    }
  }
  return { cleared, failed };
}
