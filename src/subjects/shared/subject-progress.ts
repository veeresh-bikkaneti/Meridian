/**
 * subject-progress.ts — the SOLE owner of the per-subject
 * progress store: which subject-case units a player has solved.
 *
 * Subjects kept no persistent progress before this module — a
 * case's state lived in memory and vanished when the player left
 * the screen. The picker's per-subject Reset needs something
 * honest to reset, so this is the smallest substrate that tells
 * the truth: one localStorage document naming, per subject, the
 * ids of the units solved in the case's main phase. Nothing else
 * is recorded — no scores, no attempts, no answers.
 *
 * The shape follows the repo's other stores (the age-profile
 * store, the learning store): one key, one JSON document, reads
 * validated on the way in (a corrupt or wrong-shaped blob reads
 * as empty, never as a crash — the age-profile store's whole-blob
 * fail-closed rule), writes that never throw when storage is
 * blocked or absent, and the storage port's change announcements
 * (src/platform/storage) so the picker can re-render the moment
 * a case records a solve. The reads, writes and announcements
 * all go through the port now: its registry entry for this key
 * carries the same validation the hand-rolled reader used.
 *
 * One piece lives on the game side: clearAllSubjectProgress
 * (the "Start over" reset's step) is implemented in
 * src/game/subject-progress-store-key.ts and re-exported here,
 * so the reset composition — which ships in the first-load
 * bundle, and may not import from subjects — carries only that
 * one clear, not this whole picker store. See that file's
 * header for the full reasoning.
 */

import {
  SUBJECT_PROGRESS_KEY,
  setSubjectProgressClearedHook,
  type SubjectProgressStorage,
} from "../../game/subject-progress-store-key.ts";
import {
  createBrowserStoragePort,
  createLocalStorageBackend,
  notifyStorageChanged,
  subscribeStorage,
} from "../../platform/storage/browser-storage.ts";
import { STORAGE_KEYS } from "../../platform/storage/keys.ts";

/** Completed unit ids per subject id: `{ [subjectId]: string[] }`. */
export type SubjectProgress = { [subjectId: string]: string[] };

type StorageLike = SubjectProgressStorage;

/**
 * Read the whole store, validated on the way in. Fail closed to
 * empty: a corrupt blob, or a document whose values are not all
 * string arrays, is not progress — the registry entry's schema
 * checks exactly that, and the port reads anything missing,
 * corrupt or off-schema back as the empty document. (Record
 * writes only ever append a new id to a subject's list, so
 * stored lists hold no duplicates to clean up.)
 *
 * Every read and write runs on a fresh per-call port over the
 * resolved storage — a port with no subscribers, so its writes
 * never announce. Announcements are this module's own job, at
 * exactly the emit points below (notifyStorageChanged on the
 * shared port): routing these writes through the shared port
 * announced every change a second time, and announced clears
 * before their re-read proof.
 */
function portFor(storage?: StorageLike) {
  return createBrowserStoragePort({ backend: storage ?? createLocalStorageBackend() });
}

export function readSubjectProgress(storage?: StorageLike): SubjectProgress {
  return portFor(storage).getItem(STORAGE_KEYS.subjectProgress);
}

function writeSubjectProgress(progress: SubjectProgress, storage?: StorageLike): void {
  // The port never throws when storage is blocked or absent;
  // the game must never break on progress data.
  portFor(storage).setItem(STORAGE_KEYS.subjectProgress, progress);
}

// ---------------------------------------------------------------------------
// Change announcements: the storage port owns the one event
// system — its subscribe covers this tab's announcements and
// other tabs' storage events alike (the port attaches its
// cross-tab listener with the first subscriber and detaches it
// with the last; where there is no window it never attaches).
// Writers here announce through the port at exactly the points
// the old in-memory bus emitted, and listener errors are
// isolated by the port — one bad subscriber never breaks the
// store write that announced.
// ---------------------------------------------------------------------------

/** Subscribe to progress changes. Returns an unsubscribe function. */
export function onSubjectProgressChanged(listener: () => void): () => void {
  return subscribeStorage(SUBJECT_PROGRESS_KEY, listener);
}

// The game-side clear-all (subject-progress-store-key.ts) cannot
// import this store's announcements — subjects depend on game,
// never the reverse — so it announces through a hook, wired
// here, once, at import.
setSubjectProgressClearedHook(() => notifyStorageChanged(SUBJECT_PROGRESS_KEY));

/**
 * Record one solved unit under its subject. Idempotent by set
 * semantics: recording the same unit twice changes nothing and
 * emits nothing.
 */
export function recordUnitComplete(subjectId: string, unitId: string, storage?: StorageLike): void {
  // Copy before writing: a read of an empty store hands back
  // the registry's shared fallback object, which must never be
  // mutated — the writers here only ever replace top-level
  // entries, so a shallow copy is the whole fix.
  const progress: SubjectProgress = { ...readSubjectProgress(storage) };
  const units = progress[subjectId] ?? [];
  if (units.includes(unitId)) return;
  progress[subjectId] = [...units, unitId];
  writeSubjectProgress(progress, storage);
  notifyStorageChanged(SUBJECT_PROGRESS_KEY);
}

/**
 * The index of the first item whose id is not in solvedIds — the
 * case a returning player is dealt. When every item is solved
 * (or the list is empty) the deck replays from the top: 0.
 */
export function firstUnsolvedIndex(itemIds: readonly string[], solvedIds: readonly string[]): number {
  const solved = new Set(solvedIds);
  const index = itemIds.findIndex((id) => !solved.has(id));
  return index === -1 ? 0 : index;
}

/**
 * The index "Next puzzle" advances to from current: scanning
 * forward with wrap, the first unsolved item. When every item
 * is solved the scan finds none and the plain cycle applies —
 * (current + 1) % length — so a finished deck replays in order.
 */
export function nextUnsolvedIndex(
  itemIds: readonly string[],
  solvedIds: readonly string[],
  current: number,
): number {
  if (itemIds.length === 0) return 0;
  const solved = new Set(solvedIds);
  for (let step = 1; step <= itemIds.length; step += 1) {
    const index = (current + step) % itemIds.length;
    if (!solved.has(itemIds[index])) return index;
  }
  return (current + 1) % itemIds.length;
}

/**
 * One band's progress for one subject, derived from the subject's
 * solved list and the band's own item ids (Slice 3): how many of
 * the band's cases are solved, the band's total, and the case a
 * Resume tap lands on. The resume case comes from
 * firstUnsolvedIndex — the same helper the case screen deals
 * with — never from the solved count, so the label cannot lie
 * when a middle case is the first unsolved one. A fully solved
 * band wraps to a replay, so its resume case is 1.
 */
export function bandProgress(
  itemIds: readonly string[],
  solvedIds: readonly string[],
): { solvedCount: number; total: number; resumeCase: number } {
  const solved = new Set(solvedIds);
  return {
    solvedCount: itemIds.filter((id) => solved.has(id)).length,
    total: itemIds.length,
    resumeCase: firstUnsolvedIndex(itemIds, solvedIds) + 1,
  };
}

/**
 * Clear ONE band's progress for ONE subject: only solved ids that
 * belong to the band's item set are removed. Every other id —
 * the same subject's other bands, every other subject — stays
 * byte-identical. Returns true only when a re-read proves none
 * of the band's ids remain for this subject. A clear that removed
 * something emits exactly one change event; clearing a band with
 * nothing recorded changes nothing and emits nothing. When the
 * band's ids were the subject's whole record, the subject's key
 * goes with them (the clearSubjectProgress shape).
 */
export function clearBandSubjectProgress(
  subjectId: string,
  bandItemIds: readonly string[],
  storage?: StorageLike,
): boolean {
  const progress: SubjectProgress = { ...readSubjectProgress(storage) };
  const units = progress[subjectId];
  if (!units) return true; // Nothing recorded = already clear.
  const band = new Set(bandItemIds);
  if (!units.some((id) => band.has(id))) return true; // This band has nothing to clear.
  const kept = units.filter((id) => !band.has(id));
  if (kept.length > 0) progress[subjectId] = kept;
  else delete progress[subjectId];
  writeSubjectProgress(progress, storage);
  const remaining = readSubjectProgress(storage)[subjectId] ?? [];
  const cleared = !remaining.some((id) => band.has(id));
  if (cleared) notifyStorageChanged(SUBJECT_PROGRESS_KEY);
  return cleared;
}

/** True when the subject has at least one recorded solved unit. */
export function hasSubjectProgress(subjectId: string, storage?: StorageLike): boolean {
  return (readSubjectProgress(storage)[subjectId]?.length ?? 0) > 0;
}

/**
 * Clear ONE subject's record; every other subject's record stays
 * byte-identical. Returns true only when a re-read proves that
 * subject is gone. A clear that actually removed the subject
 * emits exactly one change event — subscribers (the picker)
 * re-read on the announcement alone — and clearing a subject with
 * nothing recorded changes nothing and emits nothing.
 */
export function clearSubjectProgress(subjectId: string, storage?: StorageLike): boolean {
  // Copy before deleting, for the same reason recordUnitComplete
  // copies: the read may hand back the shared fallback object.
  const progress: SubjectProgress = { ...readSubjectProgress(storage) };
  if (!(subjectId in progress)) return true; // Nothing recorded = already clear.
  delete progress[subjectId];
  writeSubjectProgress(progress, storage);
  const cleared = !(subjectId in readSubjectProgress(storage));
  if (cleared) notifyStorageChanged(SUBJECT_PROGRESS_KEY);
  return cleared;
}
