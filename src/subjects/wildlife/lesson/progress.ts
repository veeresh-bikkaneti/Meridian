/**
 * Wildlife progress wiring — the shared progression engine
 * (src/game/envirothon/progression.ts) is the only ladder;
 * this module adds the linear topic path on top and the
 * injected persistence port. The platform storage key
 * registry is integrator-owned, so until the shared adapter
 * for ENVIROTHON_PROGRESS_KEY lands, the default port is
 * in-memory (session only) and the integrator dependency is
 * listed in the PR. No second key, no second ladder, no PII.
 */
import {
  emptyProgress,
  tierUnlocked,
  type ProgressPort,
  type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import { WILDLIFE_TOPIC_ORDER } from "../lessons.ts";

export type { ProgressPort, TopicProgress };
export { emptyProgress, tierUnlocked };

const memory = new Map<string, TopicProgress>();

/** Session-only port until the integrator storage adapter lands. */
export const inMemoryProgressPort: ProgressPort = {
  load: (topicId) => memory.get(topicId) ?? null,
  save: (topicId, progress) => {
    memory.set(topicId, progress);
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
