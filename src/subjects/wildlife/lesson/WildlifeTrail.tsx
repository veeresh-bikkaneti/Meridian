/**
 * WildlifeTrail — the teach-first linear path: topic card →
 * "What this lesson covers" checklist → film hook (missing:
 * storyboard fallback, skip shows a recap card) → guided
 * practice → flow diagram → tier puzzles. Lesson completion
 * unlocks beginner; the shared progression engine owns the
 * ladder (≥80% or 3-in-a-row unlocks the next tier, earned
 * unlocks never re-lock, practice never counts, watch time
 * never gates). The next topic opens after the previous
 * lesson + beginner mastery. Revisit the lesson mid-quiz in
 * one tap without losing progress. Dark station: this trail
 * is reachable only through the lazy case config lead hook.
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
import {
  inMemoryProgressPort,
  progressFor,
  topicUnlocked,
  type ProgressPort,
} from "./progress.ts";
import { mediaForLesson } from "./media.ts";
import { Narration } from "./Narration.tsx";
import { FlowDiagram } from "./FlowDiagram.tsx";
import "./wildlife.css";

type Phase = "topics" | "lesson" | "quiz";

const TIER_LABEL: Record<LadderTier, string> = {
  beginner: "🌱 Beginner",
  explorer: "🌿 Explorer",
  "field-ready": "🌳 Field-ready",
  master: "🏆 Master",
};

export function WildlifeTrail({
  reduced,
  port = inMemoryProgressPort,
}: {
  reduced: boolean;
  port?: ProgressPort;
}) {
  const [phase, setPhase] = useState<Phase>("topics");
  const [topicId, setTopicId] = useState<string | null>(null);
  const [tier, setTier] = useState<LadderTier>("beginner");
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [skippedFilm, setSkippedFilm] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const lesson = topicId ? lessonForTopic(topicId) : null;
  const prose = lesson ? WILDLIFE_LESSON_PROSE[lesson.id] : null;
  const progress = topicId ? progressFor(port, topicId) : null;
  const questions = useMemo(
    () =>
      topicId
        ? WILDLIFE_RECORDS.filter(
            (r) => r.topicId === topicId && r.tier === tier,
          )
        : [],
    [topicId, tier],
  );
  const question = questions[qIndex] ?? null;

  const openTopic = (id: string) => {
    setTopicId(id);
    setPhase("lesson");
    setSkippedFilm(false);
    setShowRecap(false);
  };

  const finishLesson = () => {
    if (!topicId || !progress) return;
    port.save(topicId, completePractice(completeLesson(progress, Date.now())));
    refresh();
    setTier("beginner");
    setQIndex(0);
    setPicked(null);
    setCorrectCount(0);
    setPhase("quiz");
  };

  const answer = (choice: string) => {
    if (!topicId || !question || picked !== null) return;
    const right = choice === question.answer.correct;
    setPicked(choice);
    if (right) setCorrectCount((c) => c + 1);
    const current = progressFor(port, topicId);
    port.save(topicId, recordAnswer(current, tier, right));
    refresh();
  };

  const nextQuestion = () => {
    if (!topicId) return;
    if (qIndex + 1 < questions.length) {
      setQIndex(qIndex + 1);
      setPicked(null);
      return;
    }
    const fraction = questions.length ? correctCount / questions.length : 0;
    port.save(
      topicId,
      recordTierScore(progressFor(port, topicId), tier, fraction),
    );
    refresh();
    setPhase("topics");
    setTopicId(null);
  };

  if (phase === "topics" || !lesson || !prose || !progress) {
    return (
      <section className="wl-lesson" aria-label="Wildlife lesson trail">
        <h3>🦉 Wildlife Trail</h3>
        <p className="wl-note">
          Learn first, then play. Topics open one at a time, in order.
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
                        ? "✓ Lesson done — play or revisit"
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
        {media.film === "missing" && !showRecap && (
          <div className="wl-film-missing" role="note">
            <p>
              🎬 The animated film for this topic is still being made. Enjoy
              the story, diagram and narration below — nothing is locked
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
        <Narration text={lessonText} label={`${lesson.title} narration`} />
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
          🌱 Start Beginner puzzles
        </button>
      </section>
    );
  }

  // Quiz phase
  return (
    <section className="wl-lesson" aria-label={`${lesson.title} puzzles`}>
      <div className="wl-quiz-head">
        <h3>{lesson.title}</h3>
        <button type="button" className="wl-btn" onClick={() => setPhase("lesson")}>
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
                setTier(t);
                setQIndex(0);
                setPicked(null);
                setCorrectCount(0);
              }}
            >
              {TIER_LABEL[t]}
              {unlocked ? "" : " 🔒"}
            </button>
          );
        })}
      </div>
      <p className="wl-note">{prose.tiers[tier]}</p>
      {question ? (
        <div className="wl-question">
          <p className="wl-note">
            Puzzle {qIndex + 1} of {questions.length}
          </p>
          {clueSceneFor(question.id) && (
            <p className="wl-plate-alt">
              🖼️ {clueSceneFor(question.id)!.alt}
            </p>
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
                {qIndex + 1 < questions.length ? "Next puzzle →" : "Finish tier ✓"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="wl-note">No puzzles at this tier yet.</p>
      )}
    </section>
  );
}
