/**
 * Field Maps answers — thin projection of the records in ./items.ts.
 */
import { FIELD_MAPS_RECORDS, toAnswerEntry } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";

export type FieldMapsAnswerEntry = SubjectAnswer;

export const FIELD_MAPS_ANSWERS: Record<string, FieldMapsAnswerEntry> = Object.fromEntries(
  FIELD_MAPS_RECORDS.map((record) => [record.id, toAnswerEntry(record)]),
);

export function answerFor(itemId: string): FieldMapsAnswerEntry | null {
  return FIELD_MAPS_ANSWERS[itemId] ?? null;
}
