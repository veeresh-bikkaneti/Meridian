/**
 * WildlifeTrail — the teach-first linear path: topic card →
 * "What this lesson covers" checklist → film hook (missing:
 * honest note, skip shows a recap card) → guided practice →
 * flow diagram → tier puzzles with their storybook plates.
 * Lesson completion unlocks beginner; the shared progression
 * engine owns the ladder (≥80% or 3-in-a-row unlocks the
 * next tier, earned unlocks never re-lock, practice never
 * counts, watch time never gates). The next topic opens
 * after the previous lesson + beginner mastery. Progress
 * persists on-device (progress.ts), so a reload resumes at
 * the learner's topic and tier. Revisit the lesson mid-quiz
 * in one tap: tier, question and answers are preserved, and
 * a repeat answer never earns streak credit twice
 * (quiz-session.ts). A finished tier below mastery retries
 * fresh on return — only that tier's answers clear and its
 * streak resets; other tiers/topics keep theirs. Dark station: this trail is the only
 * play surface, reachable through the case config stage
 * slot in the lazy chunk.
 */
import { useMemo, useState } from "react";
import {
  completeLesson,
  completePractice,
  recordAnswer,
  recordTierScore,
  tierUnlocked,
  TIER_ORDER,
  type LadderTier,
} from "../../../game/envirothon/progression.ts";
import { WILDLIFE_RECORDS } from "../items.ts";
import { WILDLIFE_LESSONS, lessonForTopic } from "../lessons.ts";
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";
import { clueSceneFor } from "../scenes.ts";
import { WildlifeFilm } from "../film/WildlifeFilm.tsx";
import {
  persistentProgressPort,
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
import { mediaForLesson } from "./media.ts";
import { Narration } from "./Narration.tsx";
import { RecordedNarration } from "./RecordedNarration.tsx";
import type { NarrationVoicePort } from "./voice-port.ts";
import { FlowDiagram } from "./FlowDiagram.tsx";
import "./wildlife.css";

type Phase = "topics" | "lesson" | "quiz";

const TIER_LABEL: Record<LadderTier, string> = {
  beginner: "🌱 Beginner",
  explorer: "🌿 Explorer",
  "field-ready": "🌳 Field-ready",
  master: "🏆 Master",
};

function questionsFor(topicId: string, tier: LadderTier): QuizQuestion[] {
  return WILDLIFE_RECORDS.filter(
    (r) => r.topicId === topicId && r.tier === tier,
  ).map((r) => ({ id: r.id, tier, correct: r.answer.correct }));
}

export function WildlifeTrail({
  reduced,
  port = persistentProgressPort,
  voice = null,
}: {
  reduced: boolean;
  port?: WildlifeProgressPort;
  voice?: NarrationVoicePort | null;
}) {
  const [phase, setPhase] = useState<Phase>("topics");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [session, setSession] = useState<QuizSession | null>(null);
  const [revisiting, setRevisiting] = useState(false);
  const [skippedFilm, setSkippedFilm] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [showFilm, setShowFilm] = useState(false);
  const [narrationFallback, setNarrationFallback] = useState(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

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
    setPhase("topics");
    setTopicId(null);
    setSession(null);
  };

  if (phase === "topics" || !lesson || !prose || !progress) {
    return (
      <section className="wl-lesson" aria-label="Wildlife lesson trail">
        <h3>🦉 Wildlife Trail</h3>
        <p className="wl-note">
          Learn first, then play. Topics open one at a time, in order.
          Your place is saved on this device.
        </p>
        <ol className="wl-topics">
          {WILDLIFE_LESSONS.map((l, i) => {
            const unlocked = topicUnlocked(port, l.topicId);
            const p = progressFor(port, l.topicId);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  className="wl-topic-card"
                  disabled={!unlocked}
                  onClick={() => openTopic(l.topicId)}
                >
                  <span className="wl-topic-num">{i + 1}</span>
                  <span className="wl-topic-title">{l.title}</span>
                  <span className="wl-topic-state">
                    {!unlocked
                      ? "🔒 Finish the topic before this one"
                      : p.lessonDone
                        ? `✓ Lesson done — continue at ${TIER_LABEL[resumeTier(p)]}`
                        : "▶ Start the lesson"}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  if (phase === "lesson") {
    const media = mediaForLesson(lesson.id);
    const lessonText = `${prose.hook} ${prose.story} ${prose.demo} ${prose.recap}`;
    return (
      <section className="wl-lesson" aria-label={lesson.title}>
        <button type="button" className="wl-btn" onClick={() => setPhase("topics")}>
          ← All topics
        </button>
        <h3>{lesson.title}</h3>
        <h4>What this lesson covers</h4>
        <ul className="wl-covers">
          {lesson.covers.map((concept) => (
            <li key={concept}>✓ {concept.replace(/-/g, " ")}</li>
          ))}
        </ul>
        <p className="wl-hook">{prose.hook}</p>
        {media.film === "present" && media.videoPath && !showFilm && (
          <div className="wl-film-missing" role="note">
            <p>🎬 Watch this topic come alive, then read and listen below.</p>
            <button type="button" className="wl-btn" onClick={() => setShowFilm(true)}>
              ▶ Watch the film
            </button>
          </div>
        )}
        {media.film === "present" && media.videoPath && showFilm && (
          <video
            className="wl-film"
            controls
            autoPlay
            playsInline
            preload="none"
            src={media.videoPath}
            aria-label={`${lesson.title} film`}
          >
            <track kind="captions" src={media.captionsVtt} srcLang="en" label="English" default />
          </video>
        )}
        {media.film === "missing" && !showRecap && (
          <div className="wl-film-missing" role="note">
            <p>
              🎬 The animated film for this topic is still being made. Enjoy
              the story, diagram and words below — nothing is locked
              behind the film.
            </p>
            <button
              type="button"
              className="wl-btn"
              onClick={() => {
                if (!skippedFilm) {
                  setSkippedFilm(true);
                  setShowRecap(true);
                }
              }}
            >
              Skip the film
            </button>
          </div>
        )}
        {showRecap && (
          <div className="wl-recap" role="note">
            <strong>Quick recap:</strong> {prose.recap}
          </div>
        )}
        {narrationFallback ? (
          <Narration text={lessonText} label={`${lesson.title} narration`} voice={voice} />
        ) : (
          <RecordedNarration
            text={lessonText}
            label={`${lesson.title} narration`}
            media={media}
            onUnavailable={() => setNarrationFallback(true)}
          />
        )}
        <h4>Words to know</h4>
        <dl className="wl-vocab">
          {lesson.vocabulary.map((term) => (
            <div key={term.conceptId}>
              <dt>{term.term}</dt>
              <dd>{term.plainMeaning}</dd>
            </div>
          ))}
        </dl>
        <h4>Watch how it connects</h4>
        <FlowDiagram steps={prose.diagram} reduced={reduced} title={lesson.title} />
        <h4>Guided practice</h4>
        <p>
          <strong>Worked example.</strong> {lesson.guidedPractice.workedExample}
        </p>
        <p>
          <strong>Try it with hints.</strong> {lesson.guidedPractice.tryWithHints}
        </p>
        <p className="wl-note">
          Practice is untimed and never counts toward mastery. Skipping media
          is never punished.
        </p>
        <button type="button" className="wl-btn wl-btn-big" onClick={finishLesson}>
          {revisiting
            ? "↩ Back to your puzzles"
            : `${TIER_LABEL[resumeTier(progress)]} puzzles`}
        </button>
      </section>
    );
  }

  // Quiz phase
  const plate = question ? clueSceneFor(question.id) : null;
  return (
    <section className="wl-lesson" aria-label={`${lesson.title} puzzles`}>
      <div className="wl-quiz-head">
        <h3>{lesson.title}</h3>
        <button type="button" className="wl-btn" onClick={revisitLesson}>
          📖 Revisit lesson
        </button>
      </div>
      <div className="wl-tiers" role="group" aria-label="Choose a tier">
        {TIER_ORDER.map((t) => {
          const unlocked = tierUnlocked(progress, t);
          return (
            <button
              key={t}
              type="button"
              className={t === tier ? "wl-btn wl-btn-active" : "wl-btn"}
              disabled={!unlocked}
              onClick={() => {
                if (session && topicId) {
                  const next = switchTier(
                    session,
                    t,
                    questionsFor(topicId, t),
                    tierMastered(progressFor(port, topicId), t),
                  );
                  if (next.answers !== session.answers) {
                    // Landed on a failed finished tier: its fresh
                    // attempt cleared only that tier's answers.
                    port.saveAnswered(topicId, next.answers);
                    port.save(
                      topicId,
                      resetStreakForRetry(progressFor(port, topicId), t),
                    );
                    refresh();
                  }
                  setSession(next);
                }
              }}
            >
              {TIER_LABEL[t]}
              {unlocked ? "" : " 🔒"}
            </button>
          );
        })}
      </div>
      <p className="wl-note">{prose.tiers[tier]}</p>
      {question && session ? (
        <div className="wl-question">
          <p className="wl-note">
            Puzzle {session.qIndex + 1} of {records.length}
          </p>
          {plate && (
            <div className="wl-plate">
              <WildlifeFilm
                description={plate}
                phase={picked !== null ? "solved" : "setup"}
                reduced={reduced}
              />
            </div>
          )}
          <p className="wl-prompt">{question.answer.prompt}</p>
          <div className="wl-choices">
            {question.answer.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                className="wl-choice"
                disabled={picked !== null}
                onClick={() => answer(choice)}
              >
                {choice}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className="wl-feedback" aria-live="polite">
              <p>
                {picked === question.answer.correct
                  ? "🎉 Yes! "
                  : `Good try — the answer is ${question.answer.correct}. `}
                {question.answer.derivation}
              </p>
              <button type="button" className="wl-btn wl-btn-big" onClick={nextQuestion}>
                {session.qIndex + 1 < records.length ? "Next puzzle →" : "Finish tier ✓"}
              </button>
              {session.qIndex + 1 >= records.length &&
                tierNeedsRetry(
                  questionsFor(session.topicId, tier),
                  session.answers,
                  tierMastered(progress, tier),
                ) && (
                  <>
                    <p className="wl-note">
                      This tier needs a little more practice — try it again
                      whenever you are ready. Your other topics stay saved.
                    </p>
                    <button type="button" className="wl-btn wl-btn-big" onClick={retryNow}>
                      ↻ Try this tier again
                    </button>
                  </>
                )}
            </div>
          )}
        </div>
      ) : (
        <p className="wl-note">No puzzles at this tier yet.</p>
      )}
    </section>
  );
}
