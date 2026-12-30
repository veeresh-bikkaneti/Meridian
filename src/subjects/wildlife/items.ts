/**
 * Wildlife records — Envirothon Wildlife station coursework, dark.
 * 70 original puzzles across 7 teach-first topics (10 each,
 * beginner/explorer/field-ready/master 3/3/2/2), every record
 * explicitly released: false. Facts background-verified against
 * official primary sources under the owner beta waiver
 * (2026-12-27); educatorVerdict stays UNVERIFIED until a human
 * educator signs — see EDUCATOR-PACKET.md. No competition test
 * text is used; questions are original.
 * contentHash: sha256 of the canonical record (JSON, sorted keys,
 * no spaces) excluding contentHash itself; hash.ts recomputes it.
 *
 * Records live one file per topic under items/<topic>/items.ts
 * (the content-layer basename; each under
 * 1,000 lines); this module is the thin aggregator preserving
 * every export, id, order and hash.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import { toUnitItem } from "../kit/subject-item.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
import { HABITAT_RECORDS } from "./items/habitat/items.ts";
import { SIGNS_RECORDS } from "./items/signs/items.ts";
import { ID_RECORDS } from "./items/id/items.ts";
import { FOOD_WEBS_RECORDS } from "./items/food-webs/items.ts";
import { POPULATIONS_RECORDS } from "./items/populations/items.ts";
import { MIGRATION_RECORDS } from "./items/migration/items.ts";
import { MANAGEMENT_RECORDS } from "./items/management/items.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
export const WILDLIFE_RECORDS: SubjectItem[] = [
  ...HABITAT_RECORDS,
  ...SIGNS_RECORDS,
  ...ID_RECORDS,
  ...FOOD_WEBS_RECORDS,
  ...POPULATIONS_RECORDS,
  ...MIGRATION_RECORDS,
  ...MANAGEMENT_RECORDS,
];
export const WILDLIFE_IDS: readonly string[] = WILDLIFE_RECORDS.map((r) => r.id);
export function wildlifeUnits(): UnitItem[] { return WILDLIFE_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return wildlifeUnits().filter((item) => item.group === group);
}
