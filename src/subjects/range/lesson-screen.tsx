/**
 * Local Range lesson screen. Ports are injected. This file
 * does not touch storage, fetch, or an audio element.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { FieldPlate } from "../kit/FieldPlate.tsx";
import type { Lesson } from "../kit/lesson-schema.ts";
import { RANGE_RECORDS, RANGE_TOPIC_IDS } from "./items.ts";
import { lessonForTopic } from "./lessons.ts";
import { storyFor } from "./stories.ts";
import { flowFor } from "./flows.ts";
import { filmForTopic, captionWordCount } from "./films.ts";
import { plateFor } from "./plates.ts";
import {
  NARRATION_RATES,
  NO_LOCAL_VOICE_MESSAGE,
  blocksFromParagraphs,
  pickUsVoice,
  wordIndexFromChar,
  type NarrationBlock,
  type SpeechPort,
} from "./narration.ts";
import {
  advanceFlow,
  answerPractice,
  answerQuiz,
  continueToFilm,
  createSession,
  filmStep,
  finishLesson,
  finishPractice,
  flowDelta,
  flowStep,
  goMap,
  leaveRecap,
  memoryProgressPort,
  narrationBlocksStep,
  openTopic,
  pauseSessionNarration,
  replayFlow,
  returnToLesson,
  seekSessionNarration,
  setCertificateName,
  setSessionNarrationRate,
  skipFilm,
  startNarration,
  stopSessionNarration,
  tickNarration,
  toggleFilm,
  toggleFlow,
  topicUnlocked,
  type RangeSession,
  type SessionPorts,
} from "./session.ts";
import "./range.css";

let cachedPlateLoaders: Record<string, () => Promise<string>> | null = null;
function plateLoaders(): Record<string, () => Promise<string>> {
  if (!cachedPlateLoaders) {
    cachedPlateLoaders = import.meta.glob<string>("./plates/*.svg", {
      query: "?url",
      import: "default",
    });
  }
  return cachedPlateLoaders;
}

const TOKEN: Record<string, string> = {
  raindrop: "💧",
  seed: "🌱",
  animal: "🐄",
  forage: "🌾",
  boot: "🥾",
};

const FLOW_STEP_MS = 1600;

export function RangeLessonScreen({
  ports,
  speech,
  reduced = false,
}: {
  ports?: SessionPorts;
  speech?: SpeechPort;
  reduced?: boolean;
}) {
  const livePorts = useMemo<SessionPorts>(() => ports ?? { progress: memoryProgressPort() }, [ports]);
  const [session, setSession] = useState<RangeSession>(() => createSession(livePorts, reduced));
  const [plateSrc, setPlateSrc] = useState<string | undefined>(undefined);
  const topicId = RANGE_TOPIC_IDS[session.topicIndex] ?? RANGE_TOPIC_IDS[0];
  const lesson = lessonForTopic(topicId);
  const story = lesson ? storyFor(lesson.id) : null;
  const flow = flowFor(topicId);
  const film = filmForTopic(topicId);
  const blocks: NarrationBlock[] = story ? blocksFromParagraphs(story.paragraphs) : [];
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;
  const clock = useRef({ baseTime: 0, wall: 0 });
  const quizPool = RANGE_RECORDS.filter((record) => record.topicId === topicId && record.tier === session.quizTier);
  const quiz = quizPool[session.quizAnswered];
  const plate = quiz ? plateFor(quiz.id) : null;
  const act = (next: RangeSession) => setSession(next);
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") act(session.phase === "film" ? filmStep(session, 1) : narrationBlocksStep(session, blocks, 1));
    if (event.key === "ArrowLeft") act(session.phase === "film" ? filmStep(session, -1) : narrationBlocksStep(session, blocks, -1));
  };

  useEffect(() => {
    const file = plate?.file;
    if (!file) {
      setPlateSrc(undefined);
      return;
    }
    let cancelled = false;
    const loader = plateLoaders()[`./plates/${file}`];
    if (!loader) {
      setPlateSrc(undefined);
      return;
    }
    void loader().then((url) => {
      if (!cancelled) setPlateSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [plate?.file]);

  useEffect(() => {
    if (session.narration.phase !== "playing" || session.phase !== "lesson" || speech) return;
    clock.current = { baseTime: session.narration.time, wall: performance.now() };
    let frame = 0;
    const loop = (now: number) => {
      const elapsed = (now - clock.current.wall) / 1000;
      const time = clock.current.baseTime + elapsed * (session.narration.rate || 1);
      setSession((current) => tickNarration(current, blocksRef.current, time));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [session.narration.phase, session.phase, session.narration.rate, speech]);

  useEffect(() => {
    if (!speech || session.narration.phase !== "playing" || session.phase !== "lesson") return;
    const voice = pickUsVoice(speech.listVoices());
    const block = blocksRef.current[session.narration.blockIndex];
    if (!voice || !block) {
      setSession((current) => ({ ...stopSessionNarration(current), feedback: NO_LOCAL_VOICE_MESSAGE }));
      return;
    }
    const handle = speech.speak(
      { text: block.text, rate: session.narration.rate, voiceName: voice.name },
      {
        onBoundary(charIndex) {
          const wordIndex = wordIndexFromChar(block.text, charIndex);
          setSession((current) => {
            if (current.narration.phase !== "playing") return current;
            return {
              ...current,
              narration: {
                ...current.narration,
                wordIndex,
                highlight: wordIndex >= 0 ? "word" : "block",
              },
            };
          });
        },
        onEnd() {
          setSession((current) => {
            const nextIndex = current.narration.blockIndex + 1;
            if (nextIndex >= blocksRef.current.length) {
              return tickNarration(current, blocksRef.current, blocksRef.current.at(-1)?.end ?? 0);
            }
            return narrationBlocksStep(current, blocksRef.current, 1);
          });
        },
        onError() {
          setSession((current) => ({ ...stopSessionNarration(current), feedback: NO_LOCAL_VOICE_MESSAGE }));
        },
      },
    );
    return () => handle.cancel();
  }, [speech, session.narration.phase, session.narration.blockIndex, session.narration.rate, session.phase]);

  useEffect(() => {
    if (!session.flow.playing || session.reducedMotion) return;
    const id = window.setInterval(() => {
      setSession((current) => advanceFlow(current));
    }, FLOW_STEP_MS);
    return () => window.clearInterval(id);
  }, [session.flow.playing, session.flow.step, session.reducedMotion]);

  const duration = blocks.at(-1)?.end ?? 0;
  const seek = (time: number) => {
    const next = seekSessionNarration(session, blocks, time);
    clock.current = { baseTime: next.narration.time, wall: performance.now() };
    act(next);
  };

  return (
    <div className={reduced || session.reducedMotion ? "range-app range-reduced" : "range-app"} onKeyDown={onKey} tabIndex={0}>
      <div className="range-card">
        <h1>Range prairie</h1>
        <p className="range-note">Pip and Reed walk one prairie, topic by topic. Listen only if you tap.</p>
        <div className="range-row">
          <button type="button" className="range-hit" onClick={() => act(goMap(session))}>Map</button>
          <button type="button" className="range-hit" onClick={() => act(returnToLesson(session))}>Back to lesson</button>
          <button type="button" className="range-hit" aria-label="Listen to this lesson" aria-pressed={session.narration.phase === "playing"} onClick={() => act(session.narration.phase === "playing" ? pauseSessionNarration(session) : startNarration(session))}>
            {session.narration.phase === "playing" ? "Pause" : session.narration.phase === "paused" ? "Resume" : "Listen"}
          </button>
          <button type="button" className="range-hit" onClick={() => act(stopSessionNarration(session))}>Stop</button>
          {NARRATION_RATES.map((rate) => (
            <button key={rate} type="button" className="range-hit" aria-pressed={session.narration.rate === rate} onClick={() => act(setSessionNarrationRate(session, rate))}>{rate}×</button>
          ))}
        </div>
        {session.phase === "lesson" && (
          <label className="range-note">
            Place in the lesson
            <input
              className="range-hit"
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={Math.min(session.narration.time, duration || 1)}
              aria-label="Lesson place"
              onChange={(event) => seek(Number(event.target.value))}
            />
          </label>
        )}
        <p className="range-live" role="status">{session.feedback ?? statusLine(session)}</p>
      </div>
      {session.phase === "map" && (
        <div className="range-card">
          <h2>Choose a story</h2>
          {session.progress.map((_, index) => (
            <button key={index} type="button" className="range-hit" disabled={!topicUnlocked(session.progress, index)} onClick={() => act(openTopic(session, index))}>
              {index + 1}. {RANGE_TOPIC_IDS[index]?.replace("range:", "").replaceAll("-", " ")}
            </button>
          ))}
        </div>
      )}
      {session.phase === "checklist" && lesson && (
        <div className="range-card">
          <h2>What this lesson covers</h2>
          <ul>{lesson.covers.map((id) => <li key={id}>{coverLabel(lesson, id)}</li>)}</ul>
          <button type="button" className="range-hit" onClick={() => act(continueToFilm(session))}>Film</button>
        </div>
      )}
      {(session.phase === "film" || session.phase === "film-recap") && film && (
        <div className="range-card">
          <h2>{session.phase === "film-recap" ? "Quick recap" : "Film"}</h2>
          <p>{film.status === "owed" ? "The moving film is still being painted. The storyboard is ready." : film.status}</p>
          <p role="status">{film.cues[Math.min(session.film.step, film.cues.length - 1)]?.caption}</p>
          {session.film.pause && <p>Pause: {film.pauses[session.film.pause === "predict" ? 0 : 1].prompt}</p>}
          <div className="range-row">
            <button type="button" className="range-hit" onClick={() => act(toggleFilm(session))}>{session.film.playing ? "Pause film" : "Play film"}</button>
            <button type="button" className="range-hit" onClick={() => act(filmStep(session, -1))}>Previous</button>
            <button type="button" className="range-hit" onClick={() => act(filmStep(session, 1))}>Next</button>
            <button type="button" className="range-hit" onClick={() => act(skipFilm(session))}>Skip</button>
            {session.phase === "film-recap" && <button type="button" className="range-hit" onClick={() => act(leaveRecap(session))}>Continue</button>}
          </div>
          <p className="range-note">Captions on. Longest line {Math.max(...film.cues.map((cue) => captionWordCount(cue.caption)))} words.</p>
        </div>
      )}
      {session.phase === "lesson" && story && flow && (
        <div className="range-card">
          <h2>{lesson?.title}</h2>
          {story.paragraphs.map((paragraph, index) => (
            <p key={paragraph.heading} className={session.narration.blockIndex === index ? "range-step-on" : undefined}>
              <strong>{paragraph.heading}. </strong>
              {paragraph.body.split(/\s+/).map((word, wordIndex) => (
                <span key={`${index}-${wordIndex}`} className={session.narration.blockIndex === index && session.narration.wordIndex === wordIndex ? "range-word range-word-active" : "range-word"}>{word} </span>
              ))}
            </p>
          ))}
          <FlowView session={session} act={act} title={flow.title} steps={flow.steps.map((step) => step.caption)} tokens={flow.steps.map((step) => step.token)} />
          <button type="button" className="range-hit" onClick={() => act(finishLesson(session, livePorts, Date.now()))}>Guided practice</button>
        </div>
      )}
      {session.phase === "practice" && lesson && (
        <div className="range-card">
          <h2>Guided practice</h2>
          <p>{lesson.guidedPractice.workedExample}</p>
          <p>{lesson.guidedPractice.tryWithHints}</p>
          <button type="button" className="range-hit" onClick={() => act(answerPractice(session))}>Try the hint</button>
          <button type="button" className="range-hit" onClick={() => act(finishPractice(session, livePorts))}>Start beginner questions</button>
        </div>
      )}
      {session.phase === "quiz" && quiz && (
        <div className="range-card">
          <h2>{session.quizTier}</h2>
          {plate && plateSrc && (
            <FieldPlate src={plateSrc} labelSetup={plate.alt} labelSolved={plate.alt} phase="setup" reduced={reduced || session.reducedMotion} classPrefix="range" />
          )}
          <p>{quiz.answer.prompt}</p>
          {quiz.answer.choices.map((choice) => (
            <button key={choice} type="button" className="range-hit range-choice" onClick={() => act(answerQuiz(session, livePorts, choice === quiz.answer.correct, quiz.answer.derivation))}>{choice}</button>
          ))}
        </div>
      )}
      {session.phase === "certificate" && (
        <div className="range-card">
          <h2>Prairie certificate</h2>
          <p>You finished all seven stories. The name stays on this device.</p>
          <label>Name <input className="range-hit" value={session.certificateName} onChange={(event) => act(setCertificateName(session, livePorts, event.target.value))} /></label>
        </div>
      )}
    </div>
  );
}

function coverLabel(lesson: Lesson, id: string): string {
  const term = lesson.vocabulary.find((row) => row.conceptId === id)?.term;
  if (term) return term;
  return id.replaceAll("-", " ");
}

function FlowView({ session, act, title, steps, tokens }: { session: RangeSession; act: (next: RangeSession) => void; title: string; steps: string[]; tokens: string[] }) {
  const caption = steps[session.flow.step] ?? "";
  const token = TOKEN[tokens[session.flow.step] ?? "seed"] ?? "🌱";
  return (
    <div>
      <h2>{title}</h2>
      <p>Step {session.flow.step + 1} of {steps.length}</p>
      <p role="status">{caption}</p>
      <p className="range-track" aria-hidden="true">
        <span className="range-token" style={{ transform: `translateX(${session.flow.step * 48}px)` }}>{token}</span>
      </p>
      <ol>
        {steps.map((step, index) => <li key={step} className={index === session.flow.step ? "range-step-on" : undefined}>{step}</li>)}
      </ol>
      <div className="range-row">
        <button type="button" className="range-hit" onClick={() => act(toggleFlow(session))}>{session.flow.playing ? "Pause" : "Play"}</button>
        <button type="button" className="range-hit" onClick={() => act(flowDelta(session, -1))}>Previous</button>
        <button type="button" className="range-hit" onClick={() => act(flowDelta(session, 1))}>Next</button>
        <button type="button" className="range-hit" onClick={() => act(replayFlow(session))}>Replay</button>
        {steps.map((step, index) => (
          <button key={`${index}-${step}`} type="button" className="range-hit" aria-label={`Step ${index + 1}`} onClick={() => act(flowStep(session, index))}>{index + 1}</button>
        ))}
      </div>
    </div>
  );
}

function statusLine(session: RangeSession): string {
  if (session.narration.phase === "playing") return "Playing the lesson.";
  if (session.narration.phase === "paused") return "Paused.";
  if (session.narration.phase === "ended") return "The lesson reading ended.";
  if (session.audioOwner === "film") return "Film audio.";
  return "Ready.";
}
