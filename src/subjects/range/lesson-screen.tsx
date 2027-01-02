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
import { flowFor, visibleCause } from "./flows.ts";
import { filmForTopic, captionWordCount, filmHookModel, filmLoadRequest, type FilmMediaPort } from "./films.ts";
import { plateFor } from "./plates.ts";
import {
  NARRATION_RATES,
  NO_LOCAL_VOICE_MESSAGE,
  blocksFromParagraphs,
  driveSpeech,
  emptySpeechEngine,
  noteSpeechBoundary,
  pickUsVoice,
  wordIndexFromChar,
  type NarrationBlock,
  type SpeechEngine,
  type SpeechPort,
} from "./narration.ts";
import {
  advanceFilm,
  advanceFlow,
  answerPractice,
  answerQuiz,
  applyReducedMotion,
  attachFilmMedia,
  chooseFilmPause,
  continueAfterMiss,
  continueToFilm,
  createSession,
  filmStep,
  finishLesson,
  finishPractice,
  flowDelta,
  flowStep,
  goMap,
  isPrimaryQuizClick,
  leaveRecap,
  lessonKeysMove,
  memoryProgressPort,
  narrationBlocksStep,
  openTopic,
  pauseSessionNarration,
  replayFlow,
  returnToLesson,
  seekSessionNarration,
  setCertificateName,
  setFilmRate,
  setSessionNarrationRate,
  skipFilm,
  startNarration,
  stopSessionNarration,
  tickNarration,
  toggleFilm,
  toggleFilmCaptions,
  toggleFilmTranscript,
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

const FLOW_STEP_MS = 1600;

function browserReduced(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function RangeLessonScreen({
  ports,
  speech,
  filmMedia,
  reduced = false,
}: {
  ports?: SessionPorts;
  speech?: SpeechPort;
  filmMedia?: FilmMediaPort;
  reduced?: boolean;
}) {
  const livePorts = useMemo<SessionPorts>(() => ports ?? { progress: memoryProgressPort() }, [ports]);
  const [systemReduced, setSystemReduced] = useState(browserReduced);
  const motionOff = reduced || systemReduced;
  const [session, setSession] = useState<RangeSession>(() => createSession(livePorts, reduced || browserReduced()));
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
  const speechEngine = useRef<SpeechEngine>(emptySpeechEngine());
  const quizPool = RANGE_RECORDS.filter((record) => record.topicId === topicId && record.tier === session.quizTier);
  const quiz = quizPool[session.quizAnswered];
  const plate = quiz ? plateFor(quiz.id) : null;
  const act = (next: RangeSession) => setSession(next);
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!lessonKeysMove(event.target)) return;
    if (event.key === "ArrowRight") act(session.phase === "film" ? filmStep(session, 1) : narrationBlocksStep(session, blocks, 1));
    if (event.key === "ArrowLeft") act(session.phase === "film" ? filmStep(session, -1) : narrationBlocksStep(session, blocks, -1));
  };

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setSystemReduced(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    setSession((current) => applyReducedMotion(current, motionOff));
  }, [motionOff]);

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
    if (!speech || session.phase !== "lesson") {
      if (speechEngine.current.mode !== "idle") {
        speech?.cancel();
        speechEngine.current = emptySpeechEngine();
      }
      return;
    }
    const voice = pickUsVoice(speech.listVoices());
    const block = blocksRef.current[session.narration.blockIndex];
    if (session.narration.phase === "playing" && (!voice || !block)) {
      speech.cancel();
      speechEngine.current = emptySpeechEngine();
      setSession((current) => ({ ...stopSessionNarration(current), feedback: NO_LOCAL_VOICE_MESSAGE }));
      return;
    }
    const spoken = block;
    speechEngine.current = driveSpeech(speech, speechEngine.current, session.narration, block, voice?.name ?? null, {
      onBoundary(charIndex) {
        speechEngine.current = noteSpeechBoundary(speechEngine.current, charIndex);
        if (!spoken) return;
        const wordIndex = wordIndexFromChar(spoken.text, charIndex);
        setSession((current) => {
          if (current.narration.phase !== "playing") return current;
          return { ...current, narration: { ...current.narration, wordIndex, highlight: wordIndex >= 0 ? "word" : "block" } };
        });
      },
      onEnd() {
        speechEngine.current = emptySpeechEngine();
        setSession((current) => {
          const nextIndex = current.narration.blockIndex + 1;
          if (nextIndex >= blocksRef.current.length) {
            return tickNarration(current, blocksRef.current, blocksRef.current.at(-1)?.end ?? 0);
          }
          return narrationBlocksStep(current, blocksRef.current, 1);
        });
      },
      onError() {
        speechEngine.current = emptySpeechEngine();
        setSession((current) => ({ ...stopSessionNarration(current), feedback: NO_LOCAL_VOICE_MESSAGE }));
      },
    });
  }, [speech, session.narration.phase, session.narration.blockIndex, session.narration.rate, session.narration.time, session.phase]);

  useEffect(() => {
    if (!session.flow.playing || session.reducedMotion) return;
    const id = window.setInterval(() => {
      setSession((current) => advanceFlow(current));
    }, FLOW_STEP_MS);
    return () => window.clearInterval(id);
  }, [session.flow.playing, session.flow.step, session.reducedMotion]);

  useEffect(() => {
    if (!session.film.playing || session.reducedMotion || session.film.pause) return;
    const id = window.setInterval(() => {
      setSession((current) => advanceFilm(current));
    }, FLOW_STEP_MS);
    return () => window.clearInterval(id);
  }, [session.film.playing, session.film.step, session.film.pause, session.reducedMotion]);

  useEffect(() => {
    if (!film || session.phase !== "film") return;
    const path = filmLoadRequest(session.film.playing, session.film.mediaRequested, film.slug);
    if (!path) return;
    let cancelled = false;
    const finish = (url: string | null) => {
      if (!cancelled) setSession((current) => attachFilmMedia(current, url));
    };
    if (!filmMedia) {
      finish(null);
      return;
    }
    void filmMedia.load(path).then(finish);
    return () => {
      cancelled = true;
    };
  }, [film, filmMedia, session.phase, session.film.playing, session.film.mediaRequested]);

  const duration = blocks.at(-1)?.end ?? 0;
  const seek = (time: number) => {
    const next = seekSessionNarration(session, blocks, time);
    clock.current = { baseTime: next.narration.time, wall: performance.now() };
    act(next);
  };

  return (
    <div className={motionOff || session.reducedMotion ? "range-app range-reduced" : "range-app"} onKeyDown={onKey} tabIndex={0}>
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
        <FilmView session={session} act={act} film={film} reduced={motionOff} />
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
          <FlowView session={session} act={act} flow={flow} />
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
            <FieldPlate src={plateSrc} labelSetup={plate.alt} labelSolved={plate.alt} phase="setup" reduced={motionOff || session.reducedMotion} classPrefix="range" />
          )}
          <p>{quiz.answer.prompt}</p>
          {quiz.answer.choices.map((choice) => (
            <button key={choice} type="button" className="range-hit range-choice" onClick={(event) => {
              if (!isPrimaryQuizClick(event.detail) || session.quizHold) return;
              act(answerQuiz(session, livePorts, choice === quiz.answer.correct, quiz.answer.derivation));
            }}>{choice}</button>
          ))}
          {session.quizHold && <button type="button" className="range-hit" onClick={() => act(continueAfterMiss(session, livePorts))}>Continue</button>}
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

function FilmPlayer({ src, rate, vtt }: { src: string | null; rate: number; vtt: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    if (ref.current) ref.current.playbackRate = rate;
  }, [rate, src]);
  const track = vtt ? `data:text/vtt;charset=utf-8,${encodeURIComponent(vtt)}` : "";
  return (
    <video ref={ref} className="range-film-player" playsInline preload="none" src={src ?? undefined}>
      {track ? <track kind="captions" srcLang="en" label="English" src={track} default /> : null}
    </video>
  );
}

function coverLabel(lesson: Lesson, id: string): string {
  const term = lesson.vocabulary.find((row) => row.conceptId === id)?.term;
  if (term) return term;
  return id.replaceAll("-", " ");
}

function FlowView({ session, act, flow }: { session: RangeSession; act: (next: RangeSession) => void; flow: NonNullable<ReturnType<typeof flowFor>> }) {
  const cause = visibleCause(flow, session.flow.step);
  const count = flow.steps.length;
  const still = session.reducedMotion;
  const ring = (index: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return { x: 320 + Math.cos(angle) * 168, y: 128 + Math.sin(angle) * 78 };
  };
  const edge = (index: number) => {
    const a = ring(index);
    const b = ring((index + 1) % count);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    return `M ${a.x} ${a.y} Q ${320 + (mx - 320) * 0.42} ${128 + (my - 128) * 0.42} ${b.x} ${b.y}`;
  };
  const label = flow.nodes[cause.index]?.label ?? flow.steps[cause.index]!.title;
  return (
    <div className={still ? "range-flow range-flow-still" : "range-flow"}>
      <h2>{flow.title}</h2>
      <svg className="range-scene" viewBox="0 0 640 300" role="img" aria-label={cause.caption}>
        <defs>
          <marker id="range-cycle-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#1d4f3a" />
          </marker>
        </defs>
        <rect width="640" height="300" rx="16" fill="#f6e7c8" />
        {flow.steps.map((step, index) => (
          <path
            key={`${step.title}-arrow`}
            d={edge(index)}
            fill="none"
            stroke={index === cause.index ? "#1d4f3a" : "#8a7355"}
            strokeWidth={index === cause.index ? 7 : 4}
            strokeLinecap="round"
            markerEnd="url(#range-cycle-arrow)"
            className={!still && index === cause.index ? "range-cycle-live" : undefined}
          />
        ))}
        {flow.steps.map((step, index) => {
          const point = ring(index);
          const on = index === cause.index;
          return <circle key={`${step.title}-node`} cx={point.x} cy={point.y} r={on ? 16 : 11} fill={on ? "#f0c14a" : "#fff7e8"} stroke="#1d4f3a" strokeWidth="3" />;
        })}
        <text x="320" y="286" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1c2a22">{label}</text>
      </svg>
      <p>Cause {cause.index + 1} of {count}</p>
      <p role="status">{cause.caption}</p>
      <div className="range-row">
        <button type="button" className="range-hit" onClick={() => act(toggleFlow(applyReducedMotion(session, session.reducedMotion)))}>{session.flow.playing ? "Pause" : "Play"}</button>
        <button type="button" className="range-hit" onClick={() => act(flowDelta(session, -1))}>Previous</button>
        <button type="button" className="range-hit" onClick={() => act(flowDelta(session, 1))}>Next</button>
        <button type="button" className="range-hit" onClick={() => act(replayFlow(session))}>Replay</button>
        {flow.steps.slice(0, cause.index + 1).map((step, index) => (
          <button key={`${index}-${step.title}`} type="button" className="range-hit" aria-label={`Step ${index + 1}`} onClick={() => act(flowStep(session, index))}>{index + 1}</button>
        ))}
      </div>
    </div>
  );
}

function FilmView({ session, act, film, reduced }: { session: RangeSession; act: (next: RangeSession) => void; film: NonNullable<ReturnType<typeof filmForTopic>>; reduced: boolean }) {
  const hook = filmHookModel(film, session.film, reduced || session.reducedMotion);
  const pause = session.film.pause;
  return (
    <div className={hook.reducedStill ? "range-card range-storyboard range-flow-still" : "range-card range-storyboard"}>
      <h2>{session.phase === "film-recap" ? "Quick recap" : "Film"}</h2>
      <p>{film.status === "owed" ? "The moving film is still being painted. The storyboard is ready." : film.status}</p>
      <ol className="range-frames">
        {hook.frames.map((frame) => <li key={frame}>{frame}</li>)}
      </ol>
      {hook.caption ? <p role="status">{hook.caption}</p> : <p role="status">Captions are off.</p>}
      <FilmPlayer src={hook.mediaUrl} rate={hook.rate} vtt={hook.vtt} />
      {hook.transcript ? <p className="range-note">{hook.transcript}</p> : null}
      {hook.mediaUrl ? <p className="range-note">Film file {hook.mediaUrl}</p> : null}
      {pause && (
        <div>
          <p>{hook.prompt}</p>
          <div className="range-row">
            {hook.choices.map((choice) => (
              <button key={choice} type="button" className="range-hit" onClick={() => act(chooseFilmPause(session, choice))}>{choice}</button>
            ))}
          </div>
        </div>
      )}
      <div className="range-row">
        <button type="button" className="range-hit" onClick={() => act(toggleFilm(applyReducedMotion(session, reduced || session.reducedMotion)))}>{session.film.playing ? "Pause film" : "Play film"}</button>
        <button type="button" className="range-hit" onClick={() => act(filmStep(session, -1))}>Previous</button>
        <button type="button" className="range-hit" onClick={() => act(filmStep(session, 1))}>Next</button>
        <button type="button" className="range-hit" onClick={() => act(skipFilm(session))}>Skip</button>
        <button type="button" className="range-hit" aria-pressed={session.film.captionsOn} onClick={() => act(toggleFilmCaptions(session))}>Captions</button>
        <button type="button" className="range-hit" aria-pressed={session.film.transcriptOpen} onClick={() => act(toggleFilmTranscript(session))}>Transcript</button>
        {NARRATION_RATES.map((rate) => (
          <button key={`film-${rate}`} type="button" className="range-hit" aria-pressed={session.film.rate === rate} onClick={() => act(setFilmRate(session, rate))}>{rate}×</button>
        ))}
        {session.phase === "film-recap" && <button type="button" className="range-hit" onClick={() => act(leaveRecap(session))}>Continue</button>}
      </div>
      <p className="range-note">Longest line {Math.max(...film.cues.map((cue) => captionWordCount(cue.caption)))} words.</p>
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
