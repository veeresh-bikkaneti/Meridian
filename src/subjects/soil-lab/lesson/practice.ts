/** Guided-practice and certificate logic for the Soil lesson
 * panel — pure, so the interactive check and the station-complete
 * rule are unit-testable without rendering. Practice completes
 * only on a correct interactive attempt: there is no honor-click
 * path, and the hint/answer appear only after an attempt. */
import { highestMasteredTier, type TopicProgress } from "../../../game/envirothon/progression.ts";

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

/** Topics mastered (Master stamp) out of the station's topics. */
export function masteredTopicCount(
  progressByTopic: readonly (TopicProgress | null)[],
): number {
  return progressByTopic.filter(
    (p) => p !== null && highestMasteredTier(p) === "master",
  ).length;
}

/** The Soil certificate unlocks only when every topic is mastered
 * (lesson + practice done and the Master stamp earned). */
export function soilStationComplete(
  progressByTopic: readonly (TopicProgress | null)[],
): boolean {
  return (
    progressByTopic.length > 0 &&
    masteredTopicCount(progressByTopic) === progressByTopic.length
  );
}
