/**
 * Soil gameplay wiring: progression enforced at deal time, at the
 * quiz gate, and at record time. Content (items.ts) stays a pure
 * roster — it sits in the content layer and cannot import
 * progression — so the gates live here, beside the case config.
 *
 * Teach-first: a topic's quiz stays blocked until its lesson is
 * done (quizBlockedFor, wired as the case config's quizGate); the
 * lesson panel is the only thing shown for a blocked topic, and
 * skipping or closing it never opens the quiz.
 *
 * Bands are tier-segregated (7-10 beginner, 10-18 explorer and up,
 * 18+ master), so each band's lowest tier is its entry tier. Every
 * higher tier is dealt only once tierUnlocked says the player
 * earned it in that topic — locked tiers never deal.
 *
 * Recording keys off the case outcome: only a first-try solve
 * extends the streak; a miss-then-solve and a lose reveal reset
 * it. The streak needed is capped by the tier's dealt pool in the
 * band (field-ready deals 2 per topic at 10-18, so 2 consecutive
 * first-try picks earn Master there — a perfect tier can always
 * earn the next one, and Master is reachable on a perfect pass).
 * A miss in a 3-question tier is recovered by replaying the set:
 * the end line says so instead of claiming everything is solved
 * while tiers remain locked.
 */
import {
  emptyProgress,
  recordAnswer,
  tierUnlocked,
  STREAK_UNLOCK,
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

export const soilTierLabel = (tier: LadderTier): string =>
  tier === "field-ready" ? "Field-ready" : tier[0]!.toUpperCase() + tier.slice(1);

/** True while the topic's lesson is unfinished: no quiz yet. */
export function quizBlockedFor(progress: TopicProgress | null): boolean {
  return !(progress?.lessonDone && progress?.practiceDone);
}

/** Questions dealt for one topic/tier/band — the streak cap. */
export function soilTierPoolSize(topicId: string, tier: LadderTier, group: AgeGroup): number {
  return SOIL_LAB_RECORDS.filter(
    (r) => r.topicId === topicId && r.tier === tier && r.group === group,
  ).length;
}

/** Consecutive first-try picks that earn the next tier here. */
export function streakNeededFor(topicId: string, tier: LadderTier, group: AgeGroup): number {
  const pool = soilTierPoolSize(topicId, tier, group);
  return Math.max(1, Math.min(STREAK_UNLOCK, pool || STREAK_UNLOCK));
}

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
 * End-of-set line: never "you solved all" while a dealt band still
 * has locked tiers — name the replay path that earns them instead.
 */
export function soilEndLine(
  group: AgeGroup,
  progressFor: (topicId: string) => TopicProgress | null,
): string | null {
  const entryIdx = TIER_ORDER.indexOf(SOIL_ENTRY_TIER[group]);
  const locked = new Set<LadderTier>();
  for (const record of SOIL_LAB_RECORDS) {
    if (record.group !== group || !record.topicId || !record.tier) continue;
    if (TIER_ORDER.indexOf(record.tier) <= entryIdx) continue;
    const progress = progressFor(record.topicId) ?? emptyProgress();
    if (!tierUnlocked(progress, record.tier)) locked.add(record.tier);
  }
  if (locked.size === 0) return null;
  const names = [...locked].map(soilTierLabel).join(" and ");
  const verb = locked.size === 1 ? "is" : "are";
  const pronoun = locked.size === 1 ? "it" : "them";
  return `You finished this set! ${names} ${verb} still locked — play again and string first-try picks together to earn ${pronoun}.`;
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
  return recordAnswer(progress, tier, firstTry, {
    entryTier: tier === SOIL_ENTRY_TIER[group],
    streakUnlock: topicId ? streakNeededFor(topicId, tier, group) : STREAK_UNLOCK,
    tierTotal: topicId ? soilTierPoolSize(topicId, tier, group) || undefined : undefined,
  });
}

/**
 * Honest result-note text: a blocked save is never claimed saved,
 * and a pre-lesson pick never claims the streak grew.
 */
export function soilProgressNoteText(args: {
  storageNotice: boolean;
  lessonDone: boolean;
  firstTry: boolean;
  streakNeeded: number;
  unlocked: readonly LadderTier[];
}): string {
  const saved = args.storageNotice
    ? "🌱 Soil progress is kept for this visit only — this device would not save it."
    : "🌱 Soil progress saved on this device.";
  if (!args.lessonDone) {
    return `${saved} Finish the lesson first — picks before it do not grow the streak yet.`;
  }
  const streak = args.firstTry
    ? `First-try pick — streak grows; ${args.streakNeeded} in a row earns the next tier.`
    : `That one resets the streak — ${args.streakNeeded} first-try picks in a row earn the next tier. Play again to rebuild it.`;
  return `${saved} ${streak} Unlocked tiers: ${args.unlocked.join(", ")}.`;
}
