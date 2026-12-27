/** Coverage map derived from the records — records are the single
 * source of truth (schema v1 fields live on each record). The
 * soil-health tag is audit metadata kept here, never on a record. */
import { SOIL_LAB_RECORDS } from "../items.ts";
import type { QuizMapEntry } from "./types.ts";

const SOIL_HEALTH_IDS = new Set(["soil-lab:stewardship:contour", "soil-lab:formation-horizons:a-horizon-dark", "soil-lab:formation-horizons:profile-defend", "soil-lab:structure-color-drainage:crumb-structure", "soil-lab:structure-color-drainage:dark-means-matter", "soil-lab:structure-color-drainage:structure-compacted", "soil-lab:ph-nutrients-fertility:dark-fertile", "soil-lab:ph-nutrients-fertility:cover-roots-health", "soil-lab:ph-nutrients-fertility:fertility-plan", "soil-lab:ph-nutrients-fertility:defend-fertility", "soil-lab:erosion-conservation:cover-armour", "soil-lab:erosion-conservation:buffer-strip", "soil-lab:erosion-conservation:policy-cost-share", "soil-lab:erosion-conservation:defend-prescription", "soil-lab:land-capability-use:classes-five-seven", "soil-lab:land-capability-use:prime-farmland", "soil-lab:land-capability-use:site-recommend-defend", "soil-lab:survey-maps-site:auger-checks", "soil-lab:survey-maps-site:health-plan-site", "soil-lab:survey-maps-site:policy-prime-paving", "soil-lab:survey-maps-site:scenario-chain-map", "soil-lab:survey-maps-site:defend-full-plan"]);

export const SOIL_QUIZ_MAP: QuizMapEntry[] = SOIL_LAB_RECORDS.map((record) => ({
  itemId: record.id,
  topicId: record.topicId!,
  tier: record.tier!,
  lessonId: record.lessonId!,
  taughtConcepts: record.taughtConcepts!,
  soilHealth: SOIL_HEALTH_IDS.has(record.id),
  source: record.source!,
}));
