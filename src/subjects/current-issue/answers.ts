import { CURRENT_ISSUE_RECORDS, toAnswerEntry } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
export const CURRENT_ISSUE_ANSWERS: Record<string, SubjectAnswer> = Object.fromEntries(
  CURRENT_ISSUE_RECORDS.map((r) => [r.id, toAnswerEntry(r)]));
export function answerFor(itemId: string): SubjectAnswer | null {
  return CURRENT_ISSUE_ANSWERS[itemId] ?? null;
}
