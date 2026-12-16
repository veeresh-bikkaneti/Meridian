/**
 * What "next puzzle" does (PT-2 AC-4): solving the set's last
 * puzzle ends on the shared end screen instead of wrapping back
 * to puzzle 1. A replay (the band was already complete when the
 * set was dealt, Play again) advances as before, wrap included.
 *
 * Pure, beside its one caller (SubjectCase's nextCase), so the
 * no-wrap rule is unit-tested here and not only in the browser:
 * removing the end branch makes next-case.test.ts fail.
 */
import { nextUnsolvedIndex } from "./subject-progress.ts";

/** True when every puzzle in the band is solved. */
export function isBandComplete(
  itemIds: readonly string[],
  solvedIds: readonly string[],
): boolean {
  return itemIds.length > 0 && itemIds.every((id) => solvedIds.includes(id));
}

export type NextCaseOutcome = { kind: "end" } | { kind: "case"; index: number };

export function nextCaseOutcome(
  itemIds: readonly string[],
  solvedIds: readonly string[],
  current: number,
  replay: boolean,
): NextCaseOutcome {
  if (!replay && isBandComplete(itemIds, solvedIds)) return { kind: "end" };
  return { kind: "case", index: nextUnsolvedIndex(itemIds, solvedIds, current) };
}
