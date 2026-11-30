/**
 * Run storage helpers (TD-06.18a): the readers and clearers for the
 * saved-game slots, moved verbatim out of the game composer
 * (src/routes/-game-app.tsx). They sit beside the composer in the
 * shell layer because they drive the platform storage port
 * (@/platform/storage/*, layer 3) — one layer below the shell and
 * above the domain (layer 2) — so the domain cannot hold them, and
 * the composer is their only consumer.
 *
 * Fail-closed contract: a saved run that is missing, unreadable, or
 * fails validation reads as null; nothing here throws into the
 * caller. Each challenge generation keeps its OWN slot (mc1 in
 * STORAGE_KEYS.pausedRun, mc2 and mc3 in their own keys), so a build
 * from before a generation existed never reinterprets its saves.
 */
import {
  backfillDifficultyChoice,
  type Edition,
  type Run,
} from "@/game/run";
import { type PickerDifficulty } from "@/game/tier-filter";
import {
  isEdition,
  isPhase,
  isPlaceResult,
} from "@/game/shell-helpers";
import {
  CHALLENGE_GLOBE_RADIUS_KM,
  isLegalWinnerBlock,
  type ChallengeWinner,
} from "@/game/challenge";
import { mintSeed, poolForNewRun, seenStoreFor } from "@/game/trail";
import { STORAGE_KEYS } from "@/platform/storage/keys.ts";
import {
  getSessionStorageItem,
  removeSessionStorageItem,
} from "@/platform/storage/browser-storage.ts";
import type { StorageKeyDef } from "@/platform/storage/storage.ts";

export function readRunFrom(def: StorageKeyDef<unknown>): Run | null {
  try {
    const parsed: unknown = getSessionStorageItem(def);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    if (
      !isEdition(record.edition) ||
      typeof record.regionId !== "string" ||
      typeof record.regionName !== "string" ||
      typeof record.dateKey !== "string" ||
      typeof record.index !== "number" ||
      typeof record.hits !== "number" ||
      !isPhase(record.phase)
    ) {
      return null;
    }
    // Range-check the restored numbers: a tampered saved index
    // (e.g. 1e15) would otherwise send the dealer spinning through billions
    // of cycles; a non-finite seed is meaningless. The cap is 20k (not 1M):
    // the dealer's resume re-derive is O(N^2/pool), measured ~52ms at 20k
    // but ~130s at 1M. Fail closed to null.
    if (
      !Number.isInteger(record.index) ||
      record.index < 0 ||
      record.index > 20_000 ||
      !Number.isInteger(record.hits) ||
      record.hits < 0 ||
      record.hits > 20_000
    ) {
      return null;
    }
    // The winner block at the save boundary (governing manifest
    // §Q1-A4): on an mc3 save it is either ABSENT (an open route) or
    // COMPLETE and plausible for the saved route. A partial or
    // implausible block discards the whole save — the block is never
    // silently dropped while the run resumes underneath it.
    if (
      record.challengeOrigin === "mc3" &&
      record.challengeWinner !== undefined &&
      !isLegalWinnerBlock(
        record.challengeWinner,
        Array.isArray(record.poolIds) ? record.poolIds.length : 0,
      )
    ) {
      return null;
    }
    return {
      edition: record.edition,
      regionId: record.regionId,
      regionName: record.regionName,
      dateKey: record.dateKey,
      // Runs saved before the difficulty picker backfill to the default
      // band; resumeRun keeps a valid choice.
      difficultyChoice: backfillDifficultyChoice(record.difficultyChoice),
      index: record.index,
      hits: record.hits,
      phase: record.phase,
      // Runs saved before the streak engine backfill to 0; the version
      // gate in isResumable retires their unscored results anyway.
      streak:
        Number.isInteger(record.streak) && (record.streak as number) >= 0
          ? (record.streak as number)
          : 0,
      bestStreak:
        Number.isInteger(record.bestStreak) && (record.bestStreak as number) >= 0
          ? (record.bestStreak as number)
          : 0,
      results: Array.isArray(record.results)
        ? record.results.filter(isPlaceResult)
        : [],
      // Runs saved before per-session shuffle get a fresh seed; resumeRun
      // keeps a valid one.
      seed: typeof record.seed === "number" ? record.seed : mintSeed(),
      // Runs saved before pool persistence get [] here; resumeRun backfills
      // from the freshly computed pool.
      poolIds: Array.isArray(record.poolIds)
        ? record.poolIds.filter((id): id is string => typeof id === "string")
        : [],
      // Runs saved before the persistent no-repeat history get no boundary
      // id (null disables the swap), preserving their exact deal order.
      prevLastId: typeof record.prevLastId === "string" ? record.prevLastId : null,
      // Challenge fields (mc2): parsed back only when well-formed, so a
      // tampered save degrades to the mc1 defaults instead of inventing
      // a region or a radius. Absent on normal runs and legacy saves.
      ...(typeof record.challengeRegionId === "string"
        ? { challengeRegionId: record.challengeRegionId }
        : {}),
      ...(Number.isInteger(record.challengeRadiusKm) &&
      // The decode-side envelopes, re-checked at the save boundary: a
      // tampered slot must not widen the circle past what a link could
      // legally pin (Globe exactly 750; state [25,160]; country
      // [40,450]). Out-of-envelope degrades to the accessor default.
      (record.edition === "globe"
        ? record.challengeRadiusKm === CHALLENGE_GLOBE_RADIUS_KM
        : record.edition === "state"
          ? (record.challengeRadiusKm as number) >= 25 && (record.challengeRadiusKm as number) <= 160
          : (record.challengeRadiusKm as number) >= 40 && (record.challengeRadiusKm as number) <= 450)
        ? { challengeRadiusKm: record.challengeRadiusKm as number }
        : {}),
      ...(record.challengeOrigin === "mc1" ||
      record.challengeOrigin === "mc2" ||
      record.challengeOrigin === "mc3"
        ? { challengeOrigin: record.challengeOrigin }
        : {}),
      // The winner block, carried only off an mc3 save whose block
      // the pre-check above already validated complete-or-discard.
      ...(record.challengeOrigin === "mc3" &&
      record.challengeWinner !== undefined
        ? { challengeWinner: record.challengeWinner as ChallengeWinner }
        : {}),
    };
  } catch {
    return null;
  }
}

export function readRun(): Run | null {
  return readRunFrom(STORAGE_KEYS.pausedRun);
}

/** The saved mc2 challenge run, if one is in progress. Saved mc2 runs
 * live under their OWN key (manifest C8): a build from before mc2
 * existed never reads this key, so an mc2 save can never be
 * reinterpreted as a globe run by an old build — it is simply
 * invisible to it. mc1 challenge saves keep using the shipped slot,
 * exactly as the shipped build wrote them. */
export function readMc2Run(): Run | null {
  return readRunFrom(STORAGE_KEYS.pausedRunMc2);
}

export function clearMc2Run() {
  try {
    removeSessionStorageItem(STORAGE_KEYS.pausedRunMc2);
  } catch {
    // Storage blocked; the in-memory state is dropped regardless.
  }
}

/** The saved mc3 challenge run, if one is in progress. Saved mc3 runs
 * live under their OWN key again (governing manifest §Q1-A4): a build
 * from before mc3 existed never reads this key, so an mc3 save —
 * winner block included — can never be picked up by an mc2-era build
 * and silently re-shared with the winner block dropped. mc3 builds
 * read mc3 → mc2 → mc1 slots, in order.
 * A save whose winner block read as partial or implausible was already
 * discarded by readRunFrom (§Q1-A4); the slot itself is removed here
 * when its contents name an mc3 save that no longer validates, so
 * the discarded save is never re-read on the next boot. */
export function readMc3Run(): Run | null {
  const run = readRunFrom(STORAGE_KEYS.pausedRunMc3);
  if (run) return run;
  try {
    const parsed: unknown = getSessionStorageItem(STORAGE_KEYS.pausedRunMc3);
    if (parsed && typeof parsed === "object") {
      const record = parsed as Record<string, unknown>;
      if (
        record.challengeOrigin === "mc3" &&
        record.challengeWinner !== undefined &&
        !isLegalWinnerBlock(
          record.challengeWinner,
          Array.isArray(record.poolIds) ? record.poolIds.length : 0,
        )
      ) {
        removeSessionStorageItem(STORAGE_KEYS.pausedRunMc3);
      }
    }
  } catch {
    // Unreadable slot: boot falls through; the stale save is inert.
  }
  return null;
}

export function clearMc3Run() {
  try {
    removeSessionStorageItem(STORAGE_KEYS.pausedRunMc3);
  } catch {
    // Storage blocked; the in-memory state is dropped regardless.
  }
}

export function clearDrop() {
  try {
    removeSessionStorageItem(STORAGE_KEYS.pausedDrop);
  } catch {
    // Absent or blocked storage: nothing to clear.
  }
}

/**
 * The run's dealing pool: the band-filtered catalog minus the device's
 * persistent no-repeat history (the cross-session no-repeat rule, tracked
 * per edition/region/difficulty band). Computed once when a run starts and
 * persisted on the run, so a reload rebuilds the identical pool. A place
 * never repeats until every other place in the band's pool has been dealt —
 * across days, reloads, and restarts. Side effect: when the band's full
 * cycle is exhausted, poolForNewRun clears that band's persistent history
 * so the new run starts a fresh shuffled cycle (other bands untouched).
 *
 * The band scope is the fix for "repeat mode": the pool is band-filtered
 * but the old history was shared across bands, so one band's dealt places
 * shrank another band's pool into rapid cycling. Each band now keeps its
 * own history; the pre-band history migrates lazily into the first band
 * touched (see seenStoreFor).
 *
 * Also threads through `cycleCompleted`: true when the band's persistent
 * history covered the whole band catalog and was just reset — the
 * cleared-mode celebration's backstop signal (see openRun).
 */
export function poolForRunStart(
  allPlaces: { id: string }[],
  edition: Edition,
  regionId: string,
  choice: PickerDifficulty,
): { poolIds: string[]; prevLastId: string | null; cycleCompleted: boolean } {
  return poolForNewRun(allPlaces, seenStoreFor(edition, regionId, choice));
}
