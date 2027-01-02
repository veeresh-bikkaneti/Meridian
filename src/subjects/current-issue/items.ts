/**
 * current-issue records — 7 topics x 4 tiers (beginner to master),
 * teach-first, ships dark (released: false on module and every
 * record). Original questions; educatorVerdict UNVERIFIED under
 * the owner beta waiver until a human educator reviews.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import { toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
import { RECORDS_HEALTHY_SOIL } from "./content/healthy-soil/items.ts";
import { RECORDS_LIVING_SOIL } from "./content/living-soil/items.ts";
import { RECORDS_WATER_NUTRIENTS_RUNOFF } from "./content/water-nutrients-runoff/items.ts";
import { RECORDS_SOIL_PRINCIPLES } from "./content/soil-principles/items.ts";
import { RECORDS_COVER_CROPS_TILLAGE } from "./content/cover-crops-tillage/items.ts";
import { RECORDS_STEWARDSHIP_PLAN } from "./content/stewardship-plan/items.ts";
import { RECORDS_TEST_MEASURE_IMPROVE } from "./content/test-measure-improve/items.ts";
export const CURRENT_ISSUE_RECORDS: SubjectItem[] = [
  ...RECORDS_HEALTHY_SOIL,
  ...RECORDS_LIVING_SOIL,
  ...RECORDS_WATER_NUTRIENTS_RUNOFF,
  ...RECORDS_SOIL_PRINCIPLES,
  ...RECORDS_COVER_CROPS_TILLAGE,
  ...RECORDS_STEWARDSHIP_PLAN,
  ...RECORDS_TEST_MEASURE_IMPROVE,
];
export function currentUnits(): UnitItem[] { return CURRENT_ISSUE_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return CURRENT_ISSUE_RECORDS.filter((r) => r.group === group).map(toUnitItem);
}
