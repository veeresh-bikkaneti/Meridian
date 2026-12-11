/**
 * Math answers — thin compatibility export from the Phase 3 records.
 *
 * The records live in ./items.ts (MATH_RECORDS); this module only projects
 * them into the MATH_ANSWERS shape existing consumers import. One release
 * only: the next math PR deletes this file.
 *
 * Dark records (`released: false` in items.ts) carry no answer
 * here either: the lookup is built from the playable units, so
 * answerFor returns null for a dark puzzle exactly as for an
 * unknown id. One source decides what is playable — mathUnits().
 */
import { MATH_RECORDS, mathUnits, toAnswerEntry } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";

export type MathAnswerEntry = SubjectAnswer;

const PLAYABLE_IDS = new Set(mathUnits().map((unit) => unit.id));

export const MATH_ANSWERS: Record<string, MathAnswerEntry> = Object.fromEntries(
  MATH_RECORDS.filter((record) => PLAYABLE_IDS.has(record.id)).map((record) => [
    record.id,
    toAnswerEntry(record),
  ]),
);

export function answerFor(itemId: string): MathAnswerEntry | null {
  return MATH_ANSWERS[itemId] ?? null;
}
