/**
 * Mental Math answers — thin compatibility export from the records.
 *
 * The records live in ./items.ts (MENTAL_MATH_RECORDS); this module
 * only projects them into the MENTAL_MATH_ANSWERS shape the case
 * config's answer lookup reads.
 */
import { MENTAL_MATH_RECORDS, toAnswerEntry } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";

export type MentalMathAnswerEntry = SubjectAnswer;

export const MENTAL_MATH_ANSWERS: Record<string, MentalMathAnswerEntry> = Object.fromEntries(
  MENTAL_MATH_RECORDS.map((record) => [record.id, toAnswerEntry(record)]),
);

export function answerFor(itemId: string): MentalMathAnswerEntry | null {
  return MENTAL_MATH_ANSWERS[itemId] ?? null;
}
