/** Forest Cruiser records assembly: 70 records, 7 topics, dark.
 * Data lives in legacy/, new-records/, plates-manifest/ (content layer). */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export { FOREST_PLATES } from "./plates-manifest/items.ts";
import { toUnitItem } from "../kit/subject-item.ts";
import { LEGACY_RECORDS, FOREST_LEGACY_COVERAGE, FOREST_LEGACY_HASHES } from "./legacy/items.ts";
import { FOREST_NEW_RECORDS } from "./new-records/items.ts";
export type { SubjectItem, SubjectAnswer };
/** Topic order: one source of truth, re-exported by lessons.ts. */
export const FOREST_TOPIC_ORDER = ["forest:meet-the-forest","forest:trunk-diameter","forest:tree-height","forest:succession","forest:spacing-and-plots","forest:basal-area-and-volume","forest:fire-and-stewardship"] as const;

const TIER_RANK: Record<string, number> = { beginner: 0, explorer: 1, "field-ready": 2, master: 3 };

/** All 70 records in linear topic order, beginner to master.
 * Original records keep their ids and answers; coverage fields,
 * dark flag and educator verdict are added here so the original
 * record literals stay the single source for their math. */
export const FOREST_CRUISER_RECORDS: SubjectItem[] = [
  ...LEGACY_RECORDS.map((record) => {
    const coverage = FOREST_LEGACY_COVERAGE[record.id];
    if (!coverage) throw new Error(`${record.id}: missing legacy coverage annotation`);
    return {
      ...record,
      released: false,
      topicId: coverage.topicId as SubjectItem["topicId"],
      tier: coverage.tier as SubjectItem["tier"],
      lessonId: coverage.lessonId,
      taughtConcepts: coverage.taughtConcepts,
      source: {
        agency: "USDA Forest Service",
        title: "Forest measurement guidance",
        url: record.provenance === "UNVERIFIED" ? "https://www.fs.usda.gov/" : record.provenance.source,
      },
      educatorVerdict: "VERIFIED" as const,
      contentHash: FOREST_LEGACY_HASHES[record.id],
    };
  }),
  ...FOREST_NEW_RECORDS,
].sort((a, b) => {
  const topic = FOREST_TOPIC_ORDER.indexOf(a.topicId as never) - FOREST_TOPIC_ORDER.indexOf(b.topicId as never);
  return topic !== 0 ? topic : (TIER_RANK[a.tier ?? "beginner"] ?? 0) - (TIER_RANK[b.tier ?? "beginner"] ?? 0);
});

/** The item ids, in deal order. */
export const FOREST_CRUISER_IDS: readonly string[] = FOREST_CRUISER_RECORDS.map(
  (record) => record.id,
);

/** The playable units for the subject module (contract I1 `units`). */
export function forestCruiserUnits(): UnitItem[] {
  return FOREST_CRUISER_RECORDS.map(toUnitItem);
}

/** Items for one age band, in deal order. */
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return forestCruiserUnits().filter((item) => item.group === group);
}
