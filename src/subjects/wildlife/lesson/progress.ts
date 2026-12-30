/**
 * Wildlife progress wiring — the shared progression engine
 * (src/game/envirothon/progression.ts) is the only ladder;
 * this module adds the linear topic path on top and the
 * persistence adapter. Progress persists on-device through
 * the platform storage port (src/platform/storage) under the
 * reserved ENVIROTHON_PROGRESS_KEY, so a reload resumes the
 * learner at their topic and tier. The stored envelope is
 * versioned and validated on read: corrupt, off-schema or
 * blocked storage falls back to an empty envelope (plus an
 * in-memory mirror for the session), never a crash and
 * never a second key. No PII field exists in this shape.
 *
 * Integrator request (out of this station's fence): register
 * ENVIROTHON_PROGRESS_KEY in src/platform/storage/keys.ts and
 * ratify this envelope ({version, topics, answered}) as the
 * shared Envirothon store shape, so sibling stations merge
 * into the same document instead of clobbering it. Until
 * then the key def lives here, keyed by the reserved
 * constant, and writes preserve unknown topics already in
 * the document.
 */
import { z } from "zod";
import {
  emptyProgress,
  tierUnlocked,
  ENVIROTHON_PROGRESS_KEY,
  TIER_ORDER,
  type LadderTier,
  type ProgressPort,
  type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import { createBrowserStoragePort } from "../../../platform/storage/browser-storage.ts";
import type {
  StorageBackend,
  StorageKeyDef,
} from "../../../platform/storage/storage.ts";
import { WILDLIFE_TOPIC_ORDER } from "../lessons.ts";
import { TIER_MASTERY_FRACTION } from "./quiz-session.ts";

export type { ProgressPort, TopicProgress };
export { emptyProgress, tierUnlocked, ENVIROTHON_PROGRESS_KEY };

/**
 * The station port: the shared ProgressPort plus the set of
 * question ids already credited per topic, so repeating an
 * answered question (revisit, tier switch, reload) can never
 * farm streak credit twice.
 */
export interface WildlifeProgressPort extends ProgressPort {
  /** Picked choice per credited question id for this topic. */
  loadAnswered(topicId: string): Record<string, string>;
  saveAnswered(
    topicId: string,
    answers: Readonly<Record<string, string>>,
  ): void;
  /** Saved narration position in seconds for this topic, if any. */
  loadNarrationPosition(topicId: string): number | null;
  saveNarrationPosition(topicId: string, seconds: number): void;
}

const tierSchema = z.enum(["beginner", "explorer", "field-ready", "master"]);

const topicProgressSchema: z.ZodType<TopicProgress> = z.object({
  lessonDone: z.boolean(),
  practiceDone: z.boolean(),
  tierBest: z.partialRecord(tierSchema, z.number().min(0).max(1)),
  streak: z.number().int().min(0).max(1000),
  streakTier: tierSchema.nullable(),
  earnedUnlocks: z.array(tierSchema).max(4),
  revisitStep: z.number().int().min(0).max(100),
  revisitDueAt: z.number().finite().nullable(),
});

export interface EnvirothonProgressEnvelope {
  version: 1;
  topics: Record<string, TopicProgress>;
  answered: Record<string, Record<string, string>>;
  /** Listening position in seconds per topic; absent in old envelopes. */
  narrationPositions?: Record<string, number>;
}

const envelopeSchema: z.ZodType<EnvirothonProgressEnvelope> = z.object({
  version: z.literal(1),
  topics: z.record(z.string().max(120), topicProgressSchema),
  answered: z.record(
    z.string().max(120),
    z.record(z.string().max(160), z.string().max(200)),
  ),
  narrationPositions: z
    .record(z.string().max(120), z.number().min(0).max(3600))
    .optional(),
});

export const envirothonProgressKeyDef: StorageKeyDef<EnvirothonProgressEnvelope> =
  {
    key: ENVIROTHON_PROGRESS_KEY,
    schema: envelopeSchema,
    fallback: { version: 1, topics: {}, answered: {} },
  };

/** Validate an unknown stored value; anything off-schema is empty. */
export function parseProgressEnvelope(
  value: unknown,
): EnvirothonProgressEnvelope {
  const result = envelopeSchema.safeParse(value);
  return result.success
    ? result.data
    : { version: 1, topics: {}, answered: {} };
}

/**
 * Persistent adapter over the platform storage port. The
 * backend seam is for tests; production uses the browser
 * local-storage backend, which fails soft when storage is
 * blocked. An in-memory mirror keeps the session working
 * even when every write is refused.
 */
export function createPersistentProgressPort(
  backend?: StorageBackend,
): WildlifeProgressPort {
  const storage = createBrowserStoragePort(backend ? { backend } : {});
  let mirror: EnvirothonProgressEnvelope | null = null;

  const read = (): EnvirothonProgressEnvelope => {
    if (!mirror) {
      mirror = parseProgressEnvelope(storage.getItem(envirothonProgressKeyDef));
    }
    return mirror;
  };
  const write = (next: EnvirothonProgressEnvelope): void => {
    mirror = next;
    storage.setItem(envirothonProgressKeyDef, next);
  };

  return {
    load: (topicId) => read().topics[topicId] ?? null,
    save: (topicId, progress) => {
      const current = read();
      write({ ...current, topics: { ...current.topics, [topicId]: progress } });
    },
    loadAnswered: (topicId) => ({ ...(read().answered[topicId] ?? {}) }),
    saveAnswered: (topicId, answers) => {
      const current = read();
      write({
        ...current,
        answered: { ...current.answered, [topicId]: { ...answers } },
      });
    },
    loadNarrationPosition: (topicId) =>
      read().narrationPositions?.[topicId] ?? null,
    saveNarrationPosition: (topicId, seconds) => {
      const current = read();
      write({
        ...current,
        narrationPositions: {
          ...current.narrationPositions,
          [topicId]: seconds,
        },
      });
    },
  };
}

/** The default port: persisted on-device, reload-safe. */
export const persistentProgressPort: WildlifeProgressPort =
  createPersistentProgressPort();

const memoryTopics = new Map<string, TopicProgress>();
const memoryAnswered = new Map<string, Record<string, string>>();
const memoryNarrationPositions = new Map<string, number>();

/** Session-only port for tests and injected harnesses. */
export const inMemoryProgressPort: WildlifeProgressPort = {
  load: (topicId) => memoryTopics.get(topicId) ?? null,
  save: (topicId, progress) => {
    memoryTopics.set(topicId, progress);
  },
  loadAnswered: (topicId) => ({ ...(memoryAnswered.get(topicId) ?? {}) }),
  saveAnswered: (topicId, answers) => {
    memoryAnswered.set(topicId, { ...answers });
  },
  loadNarrationPosition: (topicId) =>
    memoryNarrationPositions.get(topicId) ?? null,
  saveNarrationPosition: (topicId, seconds) => {
    memoryNarrationPositions.set(topicId, seconds);
  },
};

export function progressFor(
  port: ProgressPort,
  topicId: string,
): TopicProgress {
  return port.load(topicId) ?? emptyProgress();
}

/** Beginner mastered = >=80% best or explorer earned by streak. */
export function beginnerMastered(progress: TopicProgress): boolean {
  return tierUnlocked(progress, "explorer");
}

/**
 * Linear path: topic 1 open first; the next topic opens after
 * the previous lesson is complete and its beginner tier is
 * mastered. Earlier topics stay open for review. No
 * skip-ahead placement bypasses untaught material.
 */
export function topicUnlocked(
  port: ProgressPort,
  topicId: string,
): boolean {
  const index = WILDLIFE_TOPIC_ORDER.indexOf(topicId);
  if (index <= 0) return index === 0;
  const previous = progressFor(port, WILDLIFE_TOPIC_ORDER[index - 1]!);
  return previous.lessonDone && beginnerMastered(previous);
}

/**
 * Where a returning learner resumes inside a topic: the
 * first unlocked tier not yet mastered, or Master when every
 * tier is mastered. Beginner before the lesson is done.
 */
export function resumeTier(progress: TopicProgress): LadderTier {
  if (!progress.lessonDone) return "beginner";
  for (const tier of TIER_ORDER) {
    if (!tierUnlocked(progress, tier)) break;
    if (!tierMastered(progress, tier)) return tier;
  }
  return "master";
}

/**
 * A tier counts as mastered when its best score clears the
 * ladder bar or the next tier was earned by streak (Master:
 * its own stamp). A mastered tier is never cleared for retry.
 */
export function tierMastered(progress: TopicProgress, tier: LadderTier): boolean {
  const next = TIER_ORDER[TIER_ORDER.indexOf(tier) + 1];
  return (
    (progress.tierBest[tier] ?? 0) >= TIER_MASTERY_FRACTION ||
    (next !== undefined && progress.earnedUnlocks.includes(next)) ||
    (tier === "master" && progress.earnedUnlocks.includes("master"))
  );
}

/**
 * Starting a fresh attempt at a failed tier resets that
 * tier's streak, so credit from the failed run cannot carry
 * into the retry. Unlocks and best scores never re-lock; a
 * streak earned at another tier is untouched.
 */
export function resetStreakForRetry(
  progress: TopicProgress,
  tier: LadderTier,
): TopicProgress {
  if (progress.streakTier !== tier || progress.streak === 0) return progress;
  return { ...progress, streak: 0 };
}
