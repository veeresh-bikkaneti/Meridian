/**
 * Progress rules — pure state transitions, one job only.
 * Persistence is an injected port owned by the platform layer;
 * this module never touches storage, network or identity
 * (COPPA: on-device progress only, no PII fields exist here).
 * Mastery: lesson unlocks Beginner; >=80% at a tier (or 3 in a
 * row) unlocks the next; watch-time never gates; skip-ahead
 * after lesson; revisit lesson anytime without losing progress.
 */
import type { SoilTier } from "./types.ts";

export interface TopicProgress {
  lessonDone: boolean;
  practiceDone: boolean;
  /** Best score fraction per tier, 0..1. */
  tierBest: Partial<Record<SoilTier, number>>;
  streak: number;
}

export interface ProgressPort {
  load(topicId: string): TopicProgress | null;
  save(topicId: string, progress: TopicProgress): void;
}

export const TIER_ORDER: SoilTier[] = ["beginner", "explorer", "field", "master"];
export const MASTERY_FRACTION = 0.8;
export const STREAK_UNLOCK = 3;

export function emptyProgress(): TopicProgress {
  return { lessonDone: false, practiceDone: false, tierBest: {}, streak: 0 };
}

export function tierUnlocked(progress: TopicProgress, tier: SoilTier): boolean {
  if (!progress.lessonDone) return false;
  const idx = TIER_ORDER.indexOf(tier);
  if (idx === 0) return true;
  const prev = TIER_ORDER[idx - 1]!;
  return (progress.tierBest[prev] ?? 0) >= MASTERY_FRACTION || progress.streak >= STREAK_UNLOCK;
}

export function recordTierScore(
  progress: TopicProgress,
  tier: SoilTier,
  fraction: number,
): TopicProgress {
  const best = Math.max(progress.tierBest[tier] ?? 0, Math.min(1, Math.max(0, fraction)));
  return { ...progress, tierBest: { ...progress.tierBest, [tier]: best } };
}

/** One answered question: a correct pick extends the streak, a miss resets it. */
export function recordAnswer(progress: TopicProgress, correct: boolean): TopicProgress {
  return { ...progress, streak: correct ? progress.streak + 1 : 0 };
}
