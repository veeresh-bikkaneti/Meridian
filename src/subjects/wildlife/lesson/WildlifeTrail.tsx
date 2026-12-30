/**
 * WildlifeTrail — the teach-first linear path: topic card →
 * short lesson first (key point, then brief points, read
 * aloud by the device voice) → "What this lesson covers"
 * checklist → film preview hook (labelled dark preview: the
 * opening scene loops under the narration, the full film is
 * still owed) → animated workflow diagram → guided practice
 * → the full version under a "Read more" disclosure (the
 * recorded voice reads that prose) → tier puzzles with
 * their storybook plates. State, retry and playback handling live in
 * use-wildlife-trail.ts; this file renders. Lesson
 * completion unlocks beginner; the shared progression
 * engine owns the ladder. Progress and narration position
 * persist on-device, so a reload resumes at the learner's
 * topic, tier and listening place. Dark station: this
 * trail is the only play surface, reachable through the
 * case config stage slot in the lazy chunk.
 */
import { useState } from "react";
import { TIER_ORDER, type LadderTier } from "../../../game/envirothon/progression.ts";
import { WILDLIFE_LESSONS } from "../lessons.ts";
import { clueSceneFor } from "../scenes.ts";
import { WildlifeFilm } from "../film/WildlifeFilm.tsx";
import {
  persistentProgressPort,
  resumeTier,
  type WildlifeProgressPort,
} from "./progress.ts";
import { mediaForLesson, WILDLIFE_FILM_PREVIEW_NOTE } from "./media.ts";
import { Narration } from "./Narration.tsx";
import { RecordedNarration } from "./RecordedNarration.tsx";
import type { NarrationVoicePort } from "./voice-port.ts";
import { FlowDiagram } from "./FlowDiagram.tsx";
import {
  WILDLIFE_DIAGRAM_STEPS,
  WILDLIFE_WORKFLOW_DIAGRAMS,
} from "./diagram-steps.ts";
import {
  WILDLIFE_SHORT_LESSONS,
  shortNarrationParagraphs,
} from "./short-lesson.ts";
import { picturesForLesson, type LessonPicture } from "./pictures.ts";
import { useWildlifeTrail } from "./use-wildlife-trail.ts";
import "./wildlife.css";

const TIER_LABEL: Record<LadderTier, string> = {
  beginner: "🌱 Beginner",
  explorer: "🌿 Explorer",
  "field-ready": "🌳 Field-ready",
  master: "🏆 Master",
};


/** One key-idea picture: lazy, captioned, motion pausable. */
function LessonPictureFigure({ pic, reduced }: { pic: LessonPicture; reduced: boolean }) {
  const [paused, setPaused] = useState(false);
  const still = reduced || paused;
  return (
    <figure className="wl-picture">
      {still && pic.motion ? (
        <p className="wl-picture-paused" role="img" aria-label={pic.alt}>
          ⏸ {pic.alt}
        </p>
      ) : (
        <img src={pic.src} alt={pic.alt} loading="lazy" decoding="async" />
      )}
      <figcaption>
        {pic.caption} <span className="wl-picture-source">({pic.source}; {pic.license})</span>
      </figcaption>
      {pic.motion && !reduced && (
        <button type="button" className="wl-btn" aria-pressed={paused}
          onClick={() => setPaused((v) => !v)}>
          {paused ? "▶ Play motion" : "⏸ Pause motion"}
        </button>
      )}
    </figure>
  );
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
  const trail = useWildlifeTrail(port);
  // Which topic's "Read more" disclosure is open, for
  // aria-expanded; the native details/summary owns toggling.
  const [fullOpenFor, setFullOpenFor] = useState<string | null>(null);
  const { lesson, prose, progress, tier, records, question, picked, session } =
    trail;

  if (trail.phase === "topics" || !lesson || !prose || !progress) {
    return (
      <section className="wl-lesson" aria-label="Wildlife lesson trail">
        <h3>🦉 Wildlife Trail</h3>
        <p className="wl-note">
          Learn first, then play. Topics open one at a time, in order.
          Your place is saved on this device.
        </p>
        <ol className="wl-topics">
          {WILDLIFE_LESSONS.map((l, i) => {
            const unlocked = trail.topicUnlocked(l.topicId);
            const p = trail.progressForTopic(l.topicId);
            return (
              <li key={l.id}>
                <button
                  type="button"
                  className="wl-topic-card"
                  disabled={!unlocked}
                  onClick={() => trail.openTopic(l.topicId)}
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

  if (trail.phase === "lesson") {
    const media = mediaForLesson(lesson.id);
    const short = WILDLIFE_SHORT_LESSONS[lesson.id]!;
    const workflow = WILDLIFE_WORKFLOW_DIAGRAMS[lesson.id]!;
    const paragraphs = [
      { label: "Wonder", text: prose.hook },
      { label: "Story", text: prose.story },
      { label: "Try it", text: prose.demo },
      { label: "Recap", text: prose.recap },
    ];
    return (
      <section className="wl-lesson" aria-label={lesson.title}>
        <button
          type="button"
          className="wl-btn"
          onClick={() => trail.setPhase("topics")}
        >
          ← All topics
        </button>
        <h3>{lesson.title}</h3>
        <div className="wl-short">
          <h4>⭐ The short version — start here</h4>
          <p className="wl-note">
            The key point first, then one idea at a time. This
            version teaches everything the puzzles ask. Your
            device voice reads it aloud; the recorded voice
            reads the full version under “Read more” below.
          </p>
          <Narration
            paragraphs={shortNarrationParagraphs(short)}
            label={`${lesson.title} short version narration (device voice)`}
            voice={voice}
          />
        </div>
        <div className="wl-pictures">
          {picturesForLesson(lesson.id).slice(0, 2).map((pic) => (
            <LessonPictureFigure key={pic.src} pic={pic} reduced={reduced} />
          ))}
        </div>
        <h4>What this lesson covers</h4>
        <ul className="wl-covers">
          {lesson.covers.map((concept) => (
            <li key={concept}>✓ {concept.replace(/-/g, " ")}</li>
          ))}
        </ul>
        {media.film === "present" && media.videoPath && !trail.showFilm && (
          <div className="wl-film-missing" role="note">
            <p>🎬 {WILDLIFE_FILM_PREVIEW_NOTE}</p>
            <button
              type="button"
              className="wl-btn"
              onClick={() => trail.setShowFilm(true)}
            >
              ▶ Watch the preview
            </button>
          </div>
        )}
        {media.film === "present" && media.videoPath && trail.showFilm && (
          <>
            <video
              ref={trail.filmRef}
              className="wl-film"
              controls
              autoPlay
              playsInline
              preload="none"
              src={media.videoPath}
              aria-label={`${lesson.title} film preview (opening scene loops under the narration)`}
              onPlay={trail.onFilmPlay}
              onPause={trail.onFilmPause}
              onEnded={trail.onFilmPause}
            >
              <track
                kind="captions"
                src={media.captionsVtt}
                srcLang="en"
                label="English"
                default
              />
            </video>
            <p className="wl-note">{WILDLIFE_FILM_PREVIEW_NOTE}</p>
          </>
        )}
        {media.film === "missing" && !trail.showRecap && (
          <div className="wl-film-missing" role="note">
            <p>
              🎬 The animated film for this topic is still being made. Enjoy
              the story, diagram and words below — nothing is locked
              behind the film.
            </p>
            <button type="button" className="wl-btn" onClick={trail.skipFilm}>
              Skip the film
            </button>
          </div>
        )}
        {trail.showRecap && (
          <div className="wl-recap" role="note">
            <strong>Quick recap:</strong> {prose.recap}
          </div>
        )}
        <h4>Watch how it connects</h4>
        <FlowDiagram
          workflow={workflow}
          reduced={reduced}
          title={lesson.title}
          stepNarrationParagraphs={WILDLIFE_DIAGRAM_STEPS[lesson.id]!.map(
            (s) => s.narrationParagraph,
          )}
        />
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
        <details
          key={lesson.id}
          className="wl-full"
          onToggle={(e) =>
            setFullOpenFor(e.currentTarget.open ? lesson.id : null)
          }
        >
          <summary
            className="wl-full-summary"
            aria-expanded={fullOpenFor === lesson.id}
          >
            📖 Read more — the full version (recorded voice)
          </summary>
          <p className="wl-hook">{prose.hook}</p>
          {trail.narrationFallback ? (
            <>
              <p className="wl-note">
                The recording could not play on this device, so
                your device voice reads the full version instead.
              </p>
              <Narration
                paragraphs={paragraphs}
                label={`${lesson.title} full version narration (device voice)`}
                voice={voice}
              />
            </>
          ) : (
            <RecordedNarration
              lessonId={lesson.id}
              paragraphs={paragraphs}
              label={`${lesson.title} full version narration (recorded voice)`}
              media={media}
              positions={port}
              onUnavailable={() => trail.setNarrationFallback(true)}
            />
          )}
          <div className="wl-pictures">
            {picturesForLesson(lesson.id).slice(2).map((pic) => (
              <LessonPictureFigure key={pic.src} pic={pic} reduced={reduced} />
            ))}
          </div>
          <h4>Words to know</h4>
          <dl className="wl-vocab">
            {lesson.vocabulary.map((term) => (
              <div key={term.conceptId}>
                <dt>{term.term}</dt>
                <dd>{term.plainMeaning}</dd>
              </div>
            ))}
          </dl>
        </details>
        <button
          type="button"
          className="wl-btn wl-btn-big"
          onClick={trail.finishLesson}
        >
          {trail.revisiting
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
        <button type="button" className="wl-btn" onClick={trail.revisitLesson}>
          📖 Revisit lesson
        </button>
      </div>
      <div className="wl-tiers" role="group" aria-label="Choose a tier">
        {TIER_ORDER.map((t) => {
          const unlocked = trail.tierUnlockedFor(t);
          return (
            <button
              key={t}
              type="button"
              className={t === tier ? "wl-btn wl-btn-active" : "wl-btn"}
              disabled={!unlocked}
              onClick={() => trail.chooseTier(t)}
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
                onClick={() => trail.answer(choice)}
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
              <button
                type="button"
                className="wl-btn wl-btn-big"
                onClick={trail.nextQuestion}
              >
                {session.qIndex + 1 < records.length
                  ? "Next puzzle →"
                  : "Finish tier ✓"}
              </button>
              {session.qIndex + 1 >= records.length && trail.needsRetry && (
                <>
                  <p className="wl-note">
                    This tier needs a little more practice — try it again
                    whenever you are ready. Your other topics stay saved.
                  </p>
                  <button
                    type="button"
                    className="wl-btn wl-btn-big"
                    onClick={trail.retryNow}
                  >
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
