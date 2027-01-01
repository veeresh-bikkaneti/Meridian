/**
 * Envirothon progression — pure state transitions, one job only.
 * Teach-first ladder (owner voice 2026-12-22): lesson complete
 * unlocks Beginner; >=80% at a tier, or 3 correct in a row AT
 * that tier, unlocks the next tier only; an earned unlock never
 * re-locks; skip-ahead placement after the lesson; practice after
 * the lesson and never feeds streak/best; watch-time never gates;
 * no speed mastery, no leaderboard. Persistence is an injected
 * port owned by the platform layer — this module never touches
 * storage, network or identity (COPPA: on-device only, and no
 * PII field exists in this shape). Spaced revisit reuses the
 * review deck's intervals; there is no second schedule.
 */
import type { LadderTier } from "../../subjects/kit/lesson-schema.ts";
import { REVIEW_INTERVALS_DAYS } from "../review-deck.ts";

export type { LadderTier };

export interface TopicProgress {
  lessonDone: boolean;
  practiceDone: boolean;
  /** Best score fraction per tier, 0..1. */
  tierBest: Partial<Record<LadderTier, number>>;
  /** Answered/first-try counts per tier, for the 80% tier score.
   * Optional so progress saved before this field still parses. */
  tierAttempts?: Partial<Record<LadderTier, { seen: number; firstTry: number }>>;
  /** Current correct streak, scoped to streakTier only. */
  streak: number;
  /** Tier the current streak was earned in; null before any answer. */
  streakTier: LadderTier | null;
  /** Tiers earned by streak or placement. Append-only: never re-locks. */
  earnedUnlocks: LadderTier[];
  /** Index into REVIEW_INTERVALS_DAYS for the next revisit. */
  revisitStep: number;
  /** Epoch ms the topic is due for revisit; null until scheduled. */
  revisitDueAt: number | null;
  /** Read-more open choice, remembered per topic. Optional: older saves parse. */
  readMoreOpen?: boolean;
}

/**
 * Persistence port. topicId must be "<station>:<slug>" (kit schema
 * v1) so stations cannot collide in one store; bare station-local
 * slugs are mapped by the adapter, never stored as-is. The store
 * key is reserved here; the adapter + reset wiring land with the
 * first consumer (no speculative storage code).
 */
export const ENVIROTHON_PROGRESS_KEY = "meridian.envirothon-progress.v1";
export interface ProgressPort {
  load(topicId: string): TopicProgress | null;
  save(topicId: string, progress: TopicProgress): void;
}

export const TIER_ORDER: readonly LadderTier[] = ["beginner", "explorer", "field-ready", "master"];
export const MASTERY_FRACTION = 0.8;
export const STREAK_UNLOCK = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export function emptyProgress(): TopicProgress {
  return {
    lessonDone: false,
    practiceDone: false,
    tierBest: {},
    streak: 0,
    streakTier: null,
    earnedUnlocks: [],
    revisitStep: 0,
    revisitDueAt: null,
  };
}

export function completeLesson(progress: TopicProgress, nowMs?: number): TopicProgress {
  const clock = nowMs !== undefined && Number.isFinite(nowMs) ? nowMs : null;
  if (progress.lessonDone && (progress.revisitDueAt !== null || clock === null)) return progress;
  const revisitDueAt = progress.revisitDueAt ?? (clock === null ? null : clock + REVIEW_INTERVALS_DAYS[1] * DAY_MS);
  return { ...progress, lessonDone: true, revisitStep: Math.max(progress.revisitStep, 1), revisitDueAt };
}

export function practiceUnlocked(progress: TopicProgress): boolean {
  return progress.lessonDone;
}

export function completePractice(progress: TopicProgress): TopicProgress {
  if (!progress.lessonDone || progress.practiceDone) return progress;
  return { ...progress, practiceDone: true };
}

export function tierUnlocked(progress: TopicProgress, tier: LadderTier): boolean {
  if (!progress.lessonDone) return false;
  const idx = TIER_ORDER.indexOf(tier);
  if (idx === 0) return true;
  const prev = TIER_ORDER[idx - 1]!;
  return (progress.tierBest[prev] ?? 0) >= MASTERY_FRACTION || progress.earnedUnlocks.includes(tier);
}

function clampFraction(fraction: number): number | null {
  return Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : null;
}

function withBest(progress: TopicProgress, tier: LadderTier, fraction: number): TopicProgress {
  const best = Math.max(progress.tierBest[tier] ?? 0, fraction);
  return { ...progress, tierBest: { ...progress.tierBest, [tier]: best } };
}

export function recordTierScore(
  progress: TopicProgress,
  tier: LadderTier,
  fraction: number,
): TopicProgress {
  const clamped = clampFraction(fraction);
  if (clamped === null || !tierUnlocked(progress, tier)) return progress;
  return withBest(progress, tier, clamped);
}

/**
 * Skip-ahead placement check, after the lesson only: passing at a
 * tier earns that tier and records the score (so the next tier
 * unlocks by the usual 80% rule); failing earns nothing and never
 * re-locks Beginner.
 */
export function recordPlacement(
  progress: TopicProgress,
  tier: LadderTier,
  fraction: number,
): TopicProgress {
  const clamped = clampFraction(fraction);
  if (clamped === null || !progress.lessonDone || clamped < MASTERY_FRACTION) return progress;
  // Passing at a tier proves every tier up to it: earn them all,
  // so no locked tier ever sits below an unlocked one.
  const earned = [
    ...new Set([...progress.earnedUnlocks, ...TIER_ORDER.slice(0, TIER_ORDER.indexOf(tier) + 1)]),
  ];
  return withBest({ ...progress, earnedUnlocks: earned }, tier, clamped);
}

/**
 * One answered quiz question: a correct pick at an unlocked tier
 * extends that tier's streak (switching tier starts fresh — a
 * Beginner streak must never unlock Field-ready), so the unlock
 * needs 3 consecutive first-try picks, never 3 cumulative solves.
 * A miss always resets the streak — even at a tier the player has
 * not unlocked yet, or a miss-then-solve would still extend it —
 * but keeps every unlock earned. A correct pick at a locked tier
 * earns nothing, with one exception: `entryTier` marks the tier
 * the player's age band starts at (bands are tier-segregated, so
 * a 10-18 player starts at Explorer without a Beginner streak);
 * after the lesson that entry tier records like an unlocked one,
 * so its streak can earn the next tier. Practice answers are
 * never recorded here.
 */
export function recordAnswer(
  progress: TopicProgress,
  tier: LadderTier,
  correct: boolean,
  options?: { entryTier?: boolean; streakUnlock?: number; tierTotal?: number },
): TopicProgress {
  const recordable =
    tierUnlocked(progress, tier) || (options?.entryTier === true && progress.lessonDone);
  // Tier score: once the player has answered the tier's whole
  // question set, the first-try fraction feeds tierBest, so the
  // 80% rule can earn the next tier even where the set is smaller
  // than the 3-streak. Counts are cumulative across replays: a
  // miss, then first-try replay picks, lifts it back to 80%.
  let next = progress;
  const total = options?.tierTotal;
  if (recordable && total !== undefined && total > 0) {
    const prev = progress.tierAttempts?.[tier] ?? { seen: 0, firstTry: 0 };
    const attempts = { seen: prev.seen + 1, firstTry: prev.firstTry + (correct ? 1 : 0) };
    next = { ...progress, tierAttempts: { ...progress.tierAttempts, [tier]: attempts } };
    if (attempts.seen >= total)
      next = withBest(next, tier, attempts.firstTry / attempts.seen);
  }
  if (!correct) return { ...next, streak: 0, streakTier: tier };
  if (!recordable) return progress;
  const streak = progress.streakTier === tier ? progress.streak + 1 : 1;
  // Master has no next tier: its 3-streak earns the Master stamp
  // itself, recorded append-only so a later miss never drops it.
  const earnedTier = TIER_ORDER[TIER_ORDER.indexOf(tier) + 1] ?? tier;
  // A tier whose dealt pool is smaller than STREAK_UNLOCK (Soil
  // field-ready deals 2) passes its pool size, so a perfect tier
  // can always earn the next one — never an unreachable unlock.
  const needed = Math.max(1, Math.min(STREAK_UNLOCK, options?.streakUnlock ?? STREAK_UNLOCK));
  const earned =
    streak >= needed && !progress.earnedUnlocks.includes(earnedTier)
      ? [...progress.earnedUnlocks, earnedTier]
      : progress.earnedUnlocks;
  return { ...next, streak, streakTier: tier, earnedUnlocks: earned };
}

/** Field Journal stamp: highest mastered tier, derived, never stored. */
export function highestMasteredTier(progress: TopicProgress): LadderTier | null {
  if (!progress.lessonDone) return null;
  let stamp: LadderTier | null = null;
  for (const tier of TIER_ORDER) {
    const next = TIER_ORDER[TIER_ORDER.indexOf(tier) + 1];
    const mastered =
      (progress.tierBest[tier] ?? 0) >= MASTERY_FRACTION ||
      (next !== undefined && progress.earnedUnlocks.includes(next)) ||
      (tier === "master" && progress.earnedUnlocks.includes("master"));
    if (mastered) stamp = tier;
  }
  return stamp;
}

export function revisitDue(progress: TopicProgress, nowMs: number): boolean {
  return progress.revisitDueAt !== null && nowMs >= progress.revisitDueAt;
}

/** Spaced revisit outcome, mirroring the review deck's scheduling. */
export function recordRevisit(
  progress: TopicProgress,
  success: boolean,
  nowMs: number,
): TopicProgress {
  if (!progress.lessonDone || !Number.isFinite(nowMs) || !revisitDue(progress, nowMs)) return progress;
  const step = success
    ? Math.min(progress.revisitStep + 1, REVIEW_INTERVALS_DAYS.length - 1)
    : 0;
  return { ...progress, revisitStep: step, revisitDueAt: nowMs + REVIEW_INTERVALS_DAYS[step] * DAY_MS };
}
