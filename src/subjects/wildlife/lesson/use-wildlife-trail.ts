/**
 * Wildlife trail state — phase, topic, quiz session, retry
 * and media playback handling for WildlifeTrail, which stays
 * rendering only. A failed finished tier retries fresh on
 * return (only that tier clears, its streak resets, other
 * tiers/topics keep theirs); revisiting the lesson mid-quiz
 * preserves tier, question and answers. The film preview
 * claims the app voice channel when it plays, so narration
 * pauses, and narration starting pauses the film: one
 * source at a time.
 */
import { useMemo, useRef, useState } from "react";
import {
  completeLesson,
  completePractice,
  recordAnswer,
  recordTierScore,
  tierUnlocked,
  type LadderTier,
} from "../../../game/envirothon/progression.ts";
import { claimVoice, type VoiceClaim } from "../../../game/audio/voice-channel.ts";
import { WILDLIFE_RECORDS } from "../items.ts";
import { lessonForTopic } from "../lessons.ts";
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";
import {
  progressFor,
  resetStreakForRetry,
  resumeTier,
  tierMastered,
  topicUnlocked,
  type WildlifeProgressPort,
} from "./progress.ts";
import {
  advance,
  answerQuestion,
  prepareTierAttempt,
  retryTier,
  switchTier,
  tierNeedsRetry,
  tierFraction,
  type QuizQuestion,
  type QuizSession,
} from "./quiz-session.ts";

export type TrailPhase = "topics" | "lesson" | "quiz";

function questionsFor(topicId: string, tier: LadderTier): QuizQuestion[] {
  return WILDLIFE_RECORDS.filter(
    (r) => r.topicId === topicId && r.tier === tier,
  ).map((r) => ({ id: r.id, tier, correct: r.answer.correct }));
}

export function useWildlifeTrail(port: WildlifeProgressPort) {
  const [phase, setPhase] = useState<TrailPhase>("topics");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [session, setSession] = useState<QuizSession | null>(null);
  const [revisiting, setRevisiting] = useState(false);
  const [skippedFilm, setSkippedFilm] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [showFilm, setShowFilm] = useState(false);
  const [narrationFallback, setNarrationFallback] = useState(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);
  const filmRef = useRef<HTMLVideoElement | null>(null);
  const filmClaimRef = useRef<VoiceClaim | null>(null);

  const pauseFilm = () => {
    filmRef.current?.pause();
    filmClaimRef.current?.release();
    filmClaimRef.current = null;
  };

  /** Film started: take the channel so narration pauses. */
  const onFilmPlay = () => {
    filmClaimRef.current?.release();
    filmClaimRef.current = claimVoice("wildlife-film-preview", pauseFilm, {
      userInitiated: true,
    });
  };

  const onFilmPause = () => {
    filmClaimRef.current?.release();
    filmClaimRef.current = null;
  };

  // Enter a tier from saved answers. A failed finished tier
  // starts a fresh attempt: persist its cleared answers and
  // reset its streak, so a reload cannot resurrect the dead
  // end or carry failed-run credit into the retry.
  const enterTier = (id: string, resume: LadderTier) => {
    const saved = progressFor(port, id);
    const prepared = prepareTierAttempt(
      id,
      resume,
      questionsFor(id, resume),
      port.loadAnswered(id),
      tierMastered(saved, resume),
    );
    if (prepared.retried) {
      port.saveAnswered(id, prepared.session.answers);
      port.save(id, resetStreakForRetry(saved, resume));
      refresh();
    }
    setSession(prepared.session);
  };

  const lesson = topicId ? lessonForTopic(topicId) : null;
  const prose = lesson ? WILDLIFE_LESSON_PROSE[lesson.id] : null;
  const progress = topicId ? progressFor(port, topicId) : null;
  const tier = session?.tier ?? "beginner";
  const records = useMemo(
    () =>
      topicId
        ? WILDLIFE_RECORDS.filter(
            (r) => r.topicId === topicId && r.tier === tier,
          )
        : [],
    [topicId, tier],
  );
  const question = session ? (records[session.qIndex] ?? null) : null;
  const picked =
    session && question ? (session.answers[question.id] ?? null) : null;

  const openTopic = (id: string) => {
    pauseFilm();
    const saved = progressFor(port, id);
    setTopicId(id);
    setSkippedFilm(false);
    setShowRecap(false);
    setShowFilm(false);
    setNarrationFallback(false);
    setRevisiting(false);
    if (saved.lessonDone) {
      // Resume where the learner left off: their tier, their
      // first unanswered question, answers intact.
      enterTier(id, resumeTier(saved));
      setPhase("quiz");
    } else {
      setSession(null);
      setPhase("lesson");
    }
  };

  const finishLesson = () => {
    if (!topicId || !progress) return;
    pauseFilm();
    if (revisiting && session) {
      // Back to the quiz exactly as it was left: same tier,
      // same question, same answers. Nothing resets.
      setRevisiting(false);
      setPhase("quiz");
      return;
    }
    port.save(topicId, completePractice(completeLesson(progress, Date.now())));
    refresh();
    enterTier(topicId, resumeTier(progressFor(port, topicId)));
    setPhase("quiz");
  };

  const retryNow = () => {
    if (!topicId || !session) return;
    const prepared = retryTier(
      session,
      questionsFor(topicId, tier),
      tierMastered(progressFor(port, topicId), tier),
    );
    if (!prepared.retried) return;
    port.saveAnswered(topicId, prepared.session.answers);
    port.save(topicId, resetStreakForRetry(progressFor(port, topicId), tier));
    setSession(prepared.session);
    refresh();
  };

  const revisitLesson = () => {
    setRevisiting(true);
    setPhase("lesson");
  };

  const answer = (choice: string) => {
    if (!topicId || !question || !session || picked !== null) return;
    const outcome = answerQuestion(
      session,
      { id: question.id, tier, correct: question.answer.correct },
      choice,
    );
    setSession(outcome.session);
    if (outcome.recorded) {
      port.saveAnswered(topicId, outcome.session.answers);
      port.save(
        topicId,
        recordAnswer(progressFor(port, topicId), tier, outcome.right),
      );
      refresh();
    }
  };

  const nextQuestion = () => {
    if (!topicId || !session) return;
    if (session.qIndex + 1 < records.length) {
      setSession(advance(session, questionsFor(topicId, tier)));
      return;
    }
    port.save(
      topicId,
      recordTierScore(
        progressFor(port, topicId),
        tier,
        tierFraction(session, questionsFor(topicId, tier)),
      ),
    );
    refresh();
    pauseFilm();
    setPhase("topics");
    setTopicId(null);
    setSession(null);
  };

  const chooseTier = (nextTier: LadderTier) => {
    if (!session || !topicId) return;
    const next = switchTier(
      session,
      nextTier,
      questionsFor(topicId, nextTier),
      tierMastered(progressFor(port, topicId), nextTier),
    );
    if (next.answers !== session.answers) {
      // Landed on a failed finished tier: its fresh attempt
      // cleared only that tier's answers.
      port.saveAnswered(topicId, next.answers);
      port.save(
        topicId,
        resetStreakForRetry(progressFor(port, topicId), nextTier),
      );
      refresh();
    }
    setSession(next);
  };

  const skipFilm = () => {
    if (skippedFilm) return;
    setSkippedFilm(true);
    setShowRecap(true);
  };

  const needsRetry =
    session !== null &&
    tierNeedsRetry(
      questionsFor(session.topicId, tier),
      session.answers,
      progress ? tierMastered(progress, tier) : false,
    );

  return {
    phase,
    setPhase,
    topicId,
    session,
    revisiting,
    showRecap,
    showFilm,
    setShowFilm,
    narrationFallback,
    setNarrationFallback,
    filmRef,
    onFilmPlay,
    onFilmPause,
    lesson,
    prose,
    progress,
    tier,
    records,
    question,
    picked,
    needsRetry,
    topicUnlocked: (id: string) => topicUnlocked(port, id),
    progressForTopic: (id: string) => progressFor(port, id),
    tierUnlockedFor: (t: LadderTier) =>
      progress ? tierUnlocked(progress, t) : false,
    openTopic,
    finishLesson,
    retryNow,
    revisitLesson,
    answer,
    nextQuestion,
    chooseTier,
    skipFilm,
  };
}
