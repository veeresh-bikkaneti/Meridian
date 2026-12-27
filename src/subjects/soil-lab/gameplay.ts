/**
 * Soil gameplay wiring: progression enforced at deal time and at
 * record time. Content (items.ts) stays a pure roster — it sits in
 * the content layer and cannot import progression — so the gate
 * lives here, beside the case config that calls it.
 *
 * Bands are tier-segregated (7-10 beginner, 10-18 explorer and up,
 * 18+ master), so each band's lowest tier is its entry tier: always
 * dealt, because the teach-first lesson gate rides on the first
 * dealt item and a fully gated band could never reach it — the
 * host hides the question until that topic's lesson is done.
 * Every higher tier is dealt only once tierUnlocked says the
 * player earned it in that topic — locked tiers never deal.
 *
 * Recording keys off the case outcome: only a first-try solve
 * (solved, zero wrong answers first) extends the streak. A solve
 * after a miss and a lose reveal both record a miss, resetting
 * the streak, so the 3-streak unlock is 3 consecutive first-try
 * picks, never 3 cumulative solves.
 */
import {
  emptyProgress,
  recordAnswer,
  tierUnlocked,
  TIER_ORDER,
  type LadderTier,
  type TopicProgress,
} from "../../game/envirothon/progression.ts";
import type { AgeGroup, ResultOutcome, UnitItem } from "../kit/types.ts";
import { SOIL_LAB_RECORDS, soilDealOrder } from "./items.ts";
import { toUnitItem } from "../kit/subject-item.ts";

export const SOIL_ENTRY_TIER: Record<AgeGroup, LadderTier> = {
  "7-10": "beginner",
  "10-18": "explorer",
  "18+": "master",
};

/** The band's dealt items: entry tier plus earned tiers, per topic. */
export function gatedItemsForGroup(
  group: AgeGroup,
  progressFor: (topicId: string) => TopicProgress | null,
): UnitItem[] {
  const entry = SOIL_ENTRY_TIER[group];
  return soilDealOrder(
    SOIL_LAB_RECORDS.filter((record) => {
      if (record.group !== group || !record.topicId || !record.tier) return false;
      if (record.tier === entry) return true;
      return tierUnlocked(progressFor(record.topicId) ?? emptyProgress(), record.tier);
    }),
  ).map(toUnitItem);
}

/** Tiers the player may see named as unlocked for one topic/band. */
export function unlockedTiersFor(progress: TopicProgress, group: AgeGroup): LadderTier[] {
  const entry = SOIL_ENTRY_TIER[group];
  return TIER_ORDER.filter((tier) => tier === entry || tierUnlocked(progress, tier));
}

/**
 * Record one finished case into topic progress. Returns the next
 * progress; the caller persists it through the progress store.
 */
export function recordSoilOutcome(
  progress: TopicProgress,
  tier: LadderTier,
  group: AgeGroup,
  outcome: ResultOutcome,
  topicId?: string,
): TopicProgress {
  const firstTry = outcome.kind === "solved" && outcome.wrongCount === 0;
  // The topic's question count at this tier caps the streak and
  // arms the 80% tier score (2 field-ready questions can still
  // earn Master; see progression.recordAnswer).
  const tierTotal = topicId
    ? SOIL_LAB_RECORDS.filter((r) => r.topicId === topicId && r.tier === tier && r.group === group).length
    : undefined;
  return recordAnswer(progress, tier, firstTry, {
    entryTier: tier === SOIL_ENTRY_TIER[group],
    tierTotal: tierTotal !== undefined && tierTotal > 0 ? tierTotal : undefined,
  });
}

/** True while some dealt tier for this band is still locked, so
 * the end screen must not claim the whole set is solved. */
export function soilHasLockedTiers(
  group: AgeGroup,
  progressFor: (topicId: string) => TopicProgress | null,
): boolean {
  return SOIL_LAB_RECORDS.some((record) => {
    if (record.group !== group || !record.topicId || !record.tier) return false;
    if (record.tier === SOIL_ENTRY_TIER[group]) return false;
    return !tierUnlocked(progressFor(record.topicId) ?? emptyProgress(), record.tier);
  });
}
