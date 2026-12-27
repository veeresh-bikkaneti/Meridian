/**
 * Case outcome + teach-first gate wiring for SubjectCase, kept out
 * of the already-large shell component: binding how the case ended
 * into the resultExtra hook, and the quiz gate a lesson lead opens
 * by reporting completion.
 */
import { useCallback, useState } from "react";
import type { AgeGroup, ResultOutcome, SubjectCaseConfig, UnitItem } from "../kit/types.ts";

/**
 * Bind the outcome into resultExtra once, so the solved result and
 * lose-reveal sections render it through the plain post-solve call
 * shape — the standing-text contract every subject's act 3 relies
 * on — while the hook still receives the outcome: solved with the
 * wrong count, or revealed after the second distinct wrong answer.
 */
export function useResultExtra(
  hook: SubjectCaseConfig["resultExtra"],
  loseRevealed: boolean,
  wrongCount: number,
): ((item: UnitItem, reduced: boolean, band: AgeGroup) => ReturnType<NonNullable<typeof hook>>) | undefined {
  if (!hook) return undefined;
  return (item, reduced, band) =>
    hook(item, reduced, band, {
      kind: loseRevealed ? "revealed" : "solved",
      wrongCount,
    } satisfies ResultOutcome);
}

/**
 * Teach-first quiz gate: blocked while the subject's quizGate says
 * so for the current item; the lead (lesson) calls onLeadChange
 * after recording completion, which re-reads the gate.
 */
export function useQuizGate(
  quizGate: SubjectCaseConfig["quizGate"],
  item: UnitItem | null,
  band: AgeGroup,
): { quizBlocked: boolean; onLeadChange: () => void } {
  const [, setGateTick] = useState(0);
  const onLeadChange = useCallback(() => setGateTick((t) => t + 1), []);
  return { quizBlocked: Boolean(item && quizGate?.(item, band)), onLeadChange };
}
