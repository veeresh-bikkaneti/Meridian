/**
 * Wildlife quiz session — pure run state for one topic.
 * Revisiting the lesson mid-quiz, switching tiers, or
 * reloading must never reset the run or re-credit an
 * answered question: answers are keyed by question id for
 * the whole topic, and only the first answer to a question
 * is recorded (streak and score credit happen once) within
 * one attempt. A finished tier below mastery is not a dead
 * end: returning to it (reopen, reload, tier switch) starts
 * a fresh attempt for that tier only — its answers clear,
 * other tiers and topics keep theirs. A tier still in
 * progress never clears, so revisit/reload mid-tier keeps
 * every answer and repeat answers earn nothing.
 */
import type { LadderTier } from "../../../game/envirothon/progression.ts";

export interface QuizQuestion {
  id: string;
  tier: LadderTier;
  correct: string;
}

export interface QuizSession {
  topicId: string;
  tier: LadderTier;
  qIndex: number;
  /** Picked choice per question id, across every tier. */
  answers: Readonly<Record<string, string>>;
  /** Question ids already credited in earlier sessions. */
  credited: ReadonlySet<string>;
}

export function startSession(
  topicId: string,
  tier: LadderTier,
  questions: readonly QuizQuestion[],
  priorAnswers: Readonly<Record<string, string>> = {},
): QuizSession {
  const answers: Record<string, string> = { ...priorAnswers };
  const credited = new Set(Object.keys(answers));
  return {
    topicId,
    tier,
    qIndex: firstUnanswered(questions, answers),
    answers,
    credited,
  };
}

/** First question with no answer yet; 0 when all are answered. */
export function firstUnanswered(
  questions: readonly QuizQuestion[],
  answers: Readonly<Record<string, string>>,
): number {
  const index = questions.findIndex((q) => !(q.id in answers));
  return index === -1 ? 0 : index;
}

export interface AnswerOutcome {
  session: QuizSession;
  /** True only for the first-ever answer to this question. */
  recorded: boolean;
  right: boolean;
}

/**
 * Answer the current question. A repeat answer (already in
 * this session or credited in an earlier one) changes
 * nothing and records nothing — no streak farming.
 */
export function answerQuestion(
  session: QuizSession,
  question: QuizQuestion,
  choice: string,
): AnswerOutcome {
  if (question.id in session.answers || session.credited.has(question.id)) {
    return {
      session,
      recorded: false,
      right: session.answers[question.id] === question.correct,
    };
  }
  return {
    session: {
      ...session,
      answers: { ...session.answers, [question.id]: choice },
      credited: new Set([...session.credited, question.id]),
    },
    recorded: true,
    right: choice === question.correct,
  };
}

/** Move to another tier, keeping every answer; resume at its first open question. */
export function switchTier(
  session: QuizSession,
  tier: LadderTier,
  questions: readonly QuizQuestion[],
  mastered = false,
): QuizSession {
  // Switching onto a failed finished tier starts its fresh
  // attempt; switching anywhere else keeps every answer.
  const answers = tierNeedsRetry(questions, session.answers, mastered)
    ? clearTierAnswers(session.answers, questions)
    : session.answers;
  return {
    ...session,
    tier,
    answers,
    credited: new Set(Object.keys(answers)),
    qIndex: firstUnanswered(questions, answers),
  };
}

/** Advance within the tier; answers and tier are untouched. */
export function advance(
  session: QuizSession,
  questions: readonly QuizQuestion[],
): QuizSession {
  return {
    ...session,
    qIndex: Math.min(session.qIndex + 1, Math.max(questions.length - 1, 0)),
  };
}

/** Correct fraction over this tier's questions, from recorded answers. */
export function tierFraction(
  session: QuizSession,
  questions: readonly QuizQuestion[],
): number {
  if (questions.length === 0) return 0;
  const right = questions.filter(
    (q) => session.answers[q.id] === q.correct,
  ).length;
  return right / questions.length;
}

/** Mastery bar shared with the progression ladder (>=80%). */
export const TIER_MASTERY_FRACTION = 0.8;

/** Every question in the tier has a recorded answer. */
export function tierFinished(
  questions: readonly QuizQuestion[],
  answers: Readonly<Record<string, string>>,
): boolean {
  return questions.length > 0 && questions.every((q) => q.id in answers);
}

/**
 * Finished below mastery and not already mastered (best score
 * or earned unlock): the tier may — must — be retried.
 */
export function tierNeedsRetry(
  questions: readonly QuizQuestion[],
  answers: Readonly<Record<string, string>>,
  mastered = false,
): boolean {
  if (mastered || !tierFinished(questions, answers)) return false;
  const right = questions.filter((q) => answers[q.id] === q.correct).length;
  return right / questions.length < TIER_MASTERY_FRACTION;
}

/** Answers with only this tier's questions removed. */
export function clearTierAnswers(
  answers: Readonly<Record<string, string>>,
  questions: readonly QuizQuestion[],
): Record<string, string> {
  const drop = new Set(questions.map((q) => q.id));
  return Object.fromEntries(
    Object.entries(answers).filter(([id]) => !drop.has(id)),
  );
}

export interface PreparedAttempt {
  session: QuizSession;
  /** True when a failed finished tier was cleared for retry. */
  retried: boolean;
}

/**
 * Enter a tier from saved answers (open topic, reload, lesson
 * finish): a failed finished tier starts fresh, anything else
 * resumes exactly where the learner left it.
 */
export function prepareTierAttempt(
  topicId: string,
  tier: LadderTier,
  questions: readonly QuizQuestion[],
  priorAnswers: Readonly<Record<string, string>> = {},
  mastered = false,
): PreparedAttempt {
  const retried = tierNeedsRetry(questions, priorAnswers, mastered);
  const answers = retried
    ? clearTierAnswers(priorAnswers, questions)
    : priorAnswers;
  return { session: startSession(topicId, tier, questions, answers), retried };
}

/**
 * Fresh attempt at the current tier from inside the run (the
 * retry button after a failed finish). Only this tier's
 * answers and credit clear; qIndex returns to the first
 * puzzle. A tier that does not need retry is returned as-is.
 */
export function retryTier(
  session: QuizSession,
  questions: readonly QuizQuestion[],
  mastered = false,
): PreparedAttempt {
  if (!tierNeedsRetry(questions, session.answers, mastered)) {
    return { session, retried: false };
  }
  const answers = clearTierAnswers(session.answers, questions);
  return {
    session: {
      ...session,
      qIndex: 0,
      answers,
      credited: new Set(Object.keys(answers)),
    },
    retried: true,
  };
}
