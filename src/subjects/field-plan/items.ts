/**
 * field-plan records — 7 topics x 4 tiers (beginner to master),
 * teach-first, ships dark (released: false on module and every
 * record). Original questions; educatorVerdict UNVERIFIED under
 * the owner beta waiver until a human educator reviews.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import { toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
import { RECORDS_STATE_PROBLEM } from "./content/state-problem/items.ts";
import { RECORDS_GATHER_EVIDENCE } from "./content/gather-evidence/items.ts";
import { RECORDS_COMPARE_ALTERNATIVES } from "./content/compare-alternatives/items.ts";
import { RECORDS_BUDGET_TIMELINE } from "./content/budget-timeline/items.ts";
import { RECORDS_TEAM_TALK } from "./content/team-talk/items.ts";
import { RECORDS_PRESENT_CLEARLY } from "./content/present-clearly/items.ts";
import { RECORDS_JUDGES_LIMITS } from "./content/judges-limits/items.ts";
export const FIELD_PLAN_RECORDS: SubjectItem[] = [
  ...RECORDS_STATE_PROBLEM,
  ...RECORDS_GATHER_EVIDENCE,
  ...RECORDS_COMPARE_ALTERNATIVES,
  ...RECORDS_BUDGET_TIMELINE,
  ...RECORDS_TEAM_TALK,
  ...RECORDS_PRESENT_CLEARLY,
  ...RECORDS_JUDGES_LIMITS,
];
export function fieldUnits(): UnitItem[] { return FIELD_PLAN_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return FIELD_PLAN_RECORDS.filter((r) => r.group === group).map(toUnitItem);
}
