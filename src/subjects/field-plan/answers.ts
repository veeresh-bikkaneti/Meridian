import { FIELD_PLAN_RECORDS, toAnswerEntry } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
export const FIELD_PLAN_ANSWERS: Record<string, SubjectAnswer> = Object.fromEntries(
  FIELD_PLAN_RECORDS.map((r) => [r.id, toAnswerEntry(r)]));
export function answerFor(itemId: string): SubjectAnswer | null {
  return FIELD_PLAN_ANSWERS[itemId] ?? null;
}
