/**
 * Teach-first stage, shared by both Envirothon stations. The
 * shell's stage hook replaces the clue + answer cards with this:
 * the lesson renders first and no answer choice exists in the
 * tree until the learner finishes the lesson, which records
 * finishLesson through the progress port. A topic whose lesson
 * is already done on this device skips straight to the question.
 * Answers record through answerTier, then report to the shell
 * (onCorrect solves the item; onWrong feeds its lose path).
 * An expired station renders only its updating message — no
 * question, and progress is neither read for dealing nor erased.
 */
import { useState } from "react";
import { LessonCard, type LessonFilmMedia, type LessonTopic } from "./envirothon-lesson-card.tsx";
import { answerTier, finishLesson, loadProgress } from "../../game/envirothon/progress-port.ts";
import { envirothonProgressPort } from "../../game/envirothon/progress-store.ts";
import type { LadderTier, ProgressPort, TopicProgress } from "../../game/envirothon/progression.ts";

export interface StageAnswer {
  prompt: string;
  choices: string[];
  correct: string;
  derivation: string;
}

/** The gate decision, pure so tests drive it without a browser. */
export function stagePhase(progress: TopicProgress): "lesson" | "question" {
  return progress.lessonDone ? "question" : "lesson";
}

const btn = { minHeight: 44, minWidth: 44, padding: "8px 14px", borderRadius: 999 } as const;

export function LessonStage({ topic, topicId, tier, answer, why, reduced, solved, onCorrect, onWrong, banner, expiredMessage, port, filmMedia }: {
  topic: LessonTopic;
  /** Produced film for this topic, when one exists (pilot topics). */
  filmMedia?: LessonFilmMedia;
  topicId: string;
  tier: LadderTier;
  answer: StageAnswer;
  why: string;
  reduced: boolean;
  solved: boolean;
  onCorrect: () => void;
  onWrong: (value: string) => void;
  banner?: string;
  /** When set, the station is expired: message only, no question. */
  expiredMessage?: string;
  /** Injected in tests; defaults to the on-device store. */
  port?: ProgressPort;
}) {
  const store = port ?? envirothonProgressPort;
  const [phase, setPhase] = useState<"lesson" | "question">(() =>
    stagePhase(loadProgress(store, topicId)),
  );
  const [picked, setPicked] = useState<string | null>(null);
  if (expiredMessage) {
    return (
      <section aria-label="Station updating" style={{ textAlign: "left" }}>
        <p>{expiredMessage}</p>
      </section>
    );
  }
  if (phase === "lesson") {
    return (
      <div style={{ textAlign: "left" }}>
        <LessonCard topic={topic} tier={tier} reduced={reduced} banner={banner} filmMedia={filmMedia} />
        <button
          type="button"
          style={{ ...btn, marginTop: 12 }}
          onClick={() => {
            finishLesson(store, topicId);
            setPhase("question");
          }}
        >
          Finish lesson — start the question
        </button>
      </div>
    );
  }
  const pick = (choice: string) => {
    if (solved || picked === answer.correct) return;
    setPicked(choice);
    answerTier(store, topicId, tier, choice === answer.correct);
    if (choice === answer.correct) onCorrect();
    else onWrong(choice);
  };
  return (
    <section aria-label="Question" style={{ textAlign: "left" }}>
      {banner ? <p><strong>{banner}</strong></p> : null}
      <p>{why}</p>
      <p><strong>{answer.prompt}</strong></p>
      <div style={{ display: "grid", gap: 8 }}>
        {answer.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            style={{ ...btn, textAlign: "left" }}
            disabled={solved}
            aria-pressed={picked === choice}
            onClick={() => pick(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      {picked !== null && picked !== answer.correct && !solved && (
        <p role="status">Not quite — think about the lesson and try again.</p>
      )}
      {(solved || picked === answer.correct) && (
        <p role="status">You got it! {answer.derivation}</p>
      )}
    </section>
  );
}
