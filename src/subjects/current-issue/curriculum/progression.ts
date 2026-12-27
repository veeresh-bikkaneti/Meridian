/**
 * current-issue progression wiring: the shared Envirothon ladder is
 * the only progression logic (lesson unlocks Beginner, 80% or
 * 3-in-a-row unlocks only the next tier, unlocks never re-lock,
 * practice never feeds streak/best, watch time never gates).
 * Persistence is the injected ProgressPort; the on-device adapter
 * for meridian.envirothon-progress.v1 is an integrator request.
 */
import {
  completeLesson, completePractice, emptyProgress, recordAnswer,
  recordTierScore, tierUnlocked, TIER_ORDER,
  type ProgressPort, type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import type { LadderTier } from "../../kit/lesson-schema.ts";
import { CURRENT_ISSUE_TOPICS } from "./topics.ts";

export { TIER_ORDER, emptyProgress, tierUnlocked };
export type { ProgressPort, TopicProgress, LadderTier };

/** Linear topic order: no skip-ahead path in this station. */
export const TOPIC_ORDER: string[] = CURRENT_ISSUE_TOPICS.map((t) => t.topicId);

export function loadProgress(port: ProgressPort, topicId: string): TopicProgress {
  return port.load(topicId) ?? emptyProgress();
}
export function finishLesson(port: ProgressPort, topicId: string): TopicProgress {
  const next = completeLesson(loadProgress(port, topicId));
  port.save(topicId, next);
  return next;
}
export function finishPractice(port: ProgressPort, topicId: string): TopicProgress {
  const next = completePractice(loadProgress(port, topicId));
  port.save(topicId, next);
  return next;
}
export function answerTier(
  port: ProgressPort, topicId: string, tier: LadderTier, correct: boolean,
): TopicProgress {
  const next = recordAnswer(loadProgress(port, topicId), tier, correct);
  port.save(topicId, next);
  return next;
}
export function scoreTier(
  port: ProgressPort, topicId: string, tier: LadderTier, fraction: number,
): TopicProgress {
  const next = recordTierScore(loadProgress(port, topicId), tier, fraction);
  port.save(topicId, next);
  return next;
}
