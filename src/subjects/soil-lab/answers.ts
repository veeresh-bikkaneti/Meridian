/**
 * Soil Lab answers — thin compatibility export from the records.
 *
 * The records live in ./items.ts (SOIL_LAB_RECORDS); this module
 * only projects them into the SOIL_LAB_ANSWERS shape existing
 * consumers import. No biology in any question.
 */
import { SOIL_LAB_RECORDS, toAnswerEntry } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";

export type SoilLabAnswerEntry = AnswerEntry;

export const SOIL_LAB_ANSWERS: Record<string, SoilLabAnswerEntry> = Object.fromEntries(
  SOIL_LAB_RECORDS.map((record) => [record.id, toAnswerEntry(record)]),
);

export function answerFor(itemId: string): SoilLabAnswerEntry | null {
  return SOIL_LAB_ANSWERS[itemId] ?? null;
}
