/**
 * Wildlife quiz session — pure run state for one topic.
 * Revisiting the lesson mid-quiz, switching tiers, or
 * reloading must never reset the run or re-credit an
 * answered question: answers are keyed by question id for
 * the whole topic, and only the first answer to a question
 * is recorded (streak and score credit happen once).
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
): QuizSession {
  return {
    ...session,
    tier,
    qIndex: firstUnanswered(questions, session.answers),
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
