/**
 * Progress rules — pure state transitions, one job only.
 * Persistence is an injected port owned by the platform layer;
 * this module never touches storage, network or identity
 * (COPPA: on-device progress only, no PII fields exist here).
 * Mastery: lesson unlocks Beginner; >=80% at a tier (or 3 in a
 * row AT that tier) unlocks the next tier only; an earned unlock
 * never re-locks on a later miss (rock review, 2026-12-24);
 * watch-time never gates; skip-ahead after lesson; revisit
 * lesson anytime without losing progress.
 */
import type { SoilTier } from "./types.ts";

export interface TopicProgress {
  lessonDone: boolean;
  practiceDone: boolean;
  /** Best score fraction per tier, 0..1. */
  tierBest: Partial<Record<SoilTier, number>>;
  /** Current correct streak, scoped to streakTier only. */
  streak: number;
  /** Tier the current streak was earned in; null before any answer. */
  streakTier: SoilTier | null;
  /** Tiers unlocked by a streak. Earned unlocks never re-lock. */
  streakUnlocked: SoilTier[];
}

export interface ProgressPort {
  load(topicId: string): TopicProgress | null;
  save(topicId: string, progress: TopicProgress): void;
}

export const TIER_ORDER: SoilTier[] = ["beginner", "explorer", "field", "master"];
export const MASTERY_FRACTION = 0.8;
export const STREAK_UNLOCK = 3;

export function emptyProgress(): TopicProgress {
  return {
    lessonDone: false,
    practiceDone: false,
    tierBest: {},
    streak: 0,
    streakTier: null,
    streakUnlocked: [],
  };
}

export function tierUnlocked(progress: TopicProgress, tier: SoilTier): boolean {
  if (!progress.lessonDone) return false;
  const idx = TIER_ORDER.indexOf(tier);
  if (idx === 0) return true;
  const prev = TIER_ORDER[idx - 1]!;
  // A streak unlocks only the tier after the one it was earned in,
  // and once earned it is kept: streakUnlocked is the record, so a
  // later miss (streak back to 0) never re-locks the tier. The ??
  // guards progress saved before these fields existed.
  return (
    (progress.tierBest[prev] ?? 0) >= MASTERY_FRACTION ||
    (progress.streakUnlocked ?? []).includes(tier)
  );
}

export function recordTierScore(
  progress: TopicProgress,
  tier: SoilTier,
  fraction: number,
): TopicProgress {
  const best = Math.max(progress.tierBest[tier] ?? 0, Math.min(1, Math.max(0, fraction)));
  return { ...progress, tierBest: { ...progress.tierBest, [tier]: best } };
}

/**
 * One answered question at a tier: a correct pick extends that
 * tier's streak (switching tier starts a fresh streak — a Beginner
 * streak must never unlock Field), a miss resets the streak but
 * keeps every unlock already earned. Reaching STREAK_UNLOCK at a
 * tier earns the next tier, permanently.
 */
export function recordAnswer(
  progress: TopicProgress,
  tier: SoilTier,
  correct: boolean,
): TopicProgress {
  const streakUnlocked = progress.streakUnlocked ?? [];
  if (!correct) return { ...progress, streak: 0, streakTier: tier, streakUnlocked };
  const streak = progress.streakTier === tier ? progress.streak + 1 : 1;
  const next = TIER_ORDER[TIER_ORDER.indexOf(tier) + 1];
  const earned =
    streak >= STREAK_UNLOCK && next && !streakUnlocked.includes(next)
      ? [...streakUnlocked, next]
      : streakUnlocked;
  return { ...progress, streak, streakTier: tier, streakUnlocked: earned };
}
