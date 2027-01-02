/** Guided-practice and certificate logic for the Soil lesson
 * panel — pure, so the interactive check and the station-complete
 * rule are unit-testable without rendering. Practice completes
 * only on a correct interactive attempt: there is no honor-click
 * path, and the hint/answer appear only after an attempt. */
import {
  highestMasteredTier, MASTERY_FRACTION,
  type LadderTier, type TopicProgress,
} from "../../../game/envirothon/progression.ts";

export interface PracticeResult {
  correct: boolean;
  /** Feedback shown after the attempt. */
  feedback: string;
  /** Hint is revealed only after a wrong attempt. */
  showHint: boolean;
  /** Answer is revealed only after a correct attempt. */
  showAnswer: boolean;
}

export function evaluatePracticeAttempt(
  choices: readonly string[],
  answer: string,
  picked: string | null,
): PracticeResult | null {
  if (picked === null || !choices.includes(picked)) return null;
  if (picked === answer)
    return {
      correct: true,
      feedback: "✅ Correct — that is the guided-practice answer.",
      showHint: false,
      showAnswer: true,
    };
  return {
    correct: false,
    feedback: "Not yet — use the hint and try again.",
    showHint: true,
    showAnswer: false,
  };
}

/**
 * Soil-local Master mastery: lesson and practice done, plus a
 * recorded Master score at the 80% bar. `earnedUnlocks` holding
 * "master" is NOT evidence — the field-ready streak earns that
 * entry merely to unlock Master, so counting it fired the
 * certificate on unlock with zero Master answers (council
 * Act-On). A real Master streak still counts: Soil recording
 * passes the tier pool size (1-2 Master questions per topic), so
 * answering the whole Master pool first-try records
 * tierBest.master = 1, durably — unlike the transient streak,
 * which a later miss resets. Shared progression semantics for
 * other stations are untouched.
 */
export function soilTopicMastered(progress: TopicProgress | null): boolean {
  return (
    progress !== null &&
    progress.lessonDone &&
    progress.practiceDone &&
    (progress.tierBest.master ?? 0) >= MASTERY_FRACTION
  );
}

/**
 * Stamp shown for a Soil topic: the shared stamp, except Master
 * is claimed only on Soil mastery evidence above. Master merely
 * unlocked means field-ready was mastered to earn it, so the
 * stamp reads field-ready until Master itself is mastered.
 */
export function soilStamp(progress: TopicProgress): LadderTier | null {
  if (soilTopicMastered(progress)) return "master";
  const stamp = highestMasteredTier(progress);
  return stamp === "master" ? "field-ready" : stamp;
}

/** Topics mastered (Master evidence above) out of the station's topics. */
export function masteredTopicCount(
  progressByTopic: readonly (TopicProgress | null)[],
): number {
  return progressByTopic.filter(soilTopicMastered).length;
}

/** The Soil certificate unlocks only when every topic is mastered
 * (lesson + practice done and a Master score at the bar). */
export function soilStationComplete(
  progressByTopic: readonly (TopicProgress | null)[],
): boolean {
  return (
    progressByTopic.length > 0 &&
    masteredTopicCount(progressByTopic) === progressByTopic.length
  );
}
