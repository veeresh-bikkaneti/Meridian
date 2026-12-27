/**
 * Envirothon progress-port helpers — the one shared copy both
 * stations use to load, advance and save topic progress through
 * the injected ProgressPort. The ladder rules themselves live in
 * progression.ts; persistence is the platform adapter's job
 * (on-device only, no identity fields).
 */
import {
  completeLesson, completePractice, emptyProgress, recordAnswer,
  recordTierScore, type LadderTier, type ProgressPort,
  type TopicProgress,
} from "./progression.ts";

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
