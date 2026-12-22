import { WILDLIFE_RECORDS, toAnswerEntry } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
export type WildlifeAnswerEntry = SubjectAnswer;
export const WILDLIFE_ANSWERS: Record<string, WildlifeAnswerEntry> = Object.fromEntries(
  WILDLIFE_RECORDS.map((r) => [r.id, toAnswerEntry(r)]));
export function answerFor(itemId: string): WildlifeAnswerEntry | null {
  return WILDLIFE_ANSWERS[itemId] ?? null;
}
