/**
 * Water lesson-first flow — checklist, film slot, illustrated
 * lesson with narration and flow diagram, guided practice, then
 * tier quizzes. Lazy component inside the Water folder with
 * injected ports; the shared shell hook is an integrator request
 * (FW-11.7), so this mounts in tests and, later, the shell.
 * Dark: never rendered in production while released is false.
 */
import { useMemo, useRef, useState } from "react";
import {
  completeLesson, completePractice, emptyProgress, recordAnswer,
  recordTierScore, tierUnlocked, type ProgressPort, type TopicProgress,
} from "../../game/envirothon/progression.ts";
import { TIER_LABELS, TIER_ORDER, questionsFor } from "./course.ts";
import { diagramFor } from "./diagrams.ts";
import { FlowDiagram } from "./FlowDiagram.tsx";
import { LessonFilmPlayer, type LessonFilm } from "./film/LessonFilmPlayer.tsx";
import { WATER_LESSONS, type Tier, type WaterLesson } from "./lessons.ts";
import {
  pickUsVoice, sentenceIndexAt, speechText, utteranceChunks, type SpeechPort,
} from "./narration.ts";
import "./lesson-flow.css";

export interface WaterLessonFlowProps {
  progressPort: ProgressPort;
  speechPort?: SpeechPort | null;
  films?: Record<string, LessonFilm | null>;
  reduced?: boolean;
  /** Test-only mount starts at a lesson; production never mounts this. */
  initialLessonId?: string;
}

type Phase = "checklist" | "lesson" | "practice" | "quiz" | "recap";

export function WaterLessonFlow(props: WaterLessonFlowProps): React.ReactElement {
  const reduced = props.reduced ?? false;
  const [lessonId, setLessonId] = useState(props.initialLessonId ?? WATER_LESSONS[0].id);
  const lesson: WaterLesson = WATER_LESSONS.find((l) => l.id === lessonId) ?? WATER_LESSONS[0];
  const [phase, setPhase] = useState<Phase>("checklist");
  const [progress, setProgress] = useState<TopicProgress>(
    () => props.progressPort.load(lesson.topicId) ?? emptyProgress());
  const [tier, setTier] = useState<Tier>("beginner");
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [skippedOnce, setSkippedOnce] = useState(false);
  const [activePara, setActivePara] = useState(-1);
  const [listening, setListening] = useState(false);
  const speechRun = useRef(0);

  const questions = useMemo(() => questionsFor(lesson.id, tier), [lesson.id, tier]);
  const question = questions[Math.min(qIndex, Math.max(0, questions.length - 1))];
  const diagram = diagramFor(lesson.id);

  const save = (next: TopicProgress) => {
    setProgress(next);
    props.progressPort.save(lesson.topicId, next);
  };
  const openLesson = (id: string) => {
    stopSpeech();
    const next = WATER_LESSONS.find((l) => l.id === id) ?? WATER_LESSONS[0];
    setLessonId(next.id);
    setProgress(props.progressPort.load(next.topicId) ?? emptyProgress());
    setPhase("checklist"); setQIndex(0); setPicked(null); setCorrectCount(0);
  };
  const finishLesson = () => { save(completeLesson(progress, Date.now())); setPhase("practice"); };
  const skipLesson = () => {
    if (!skippedOnce) { setSkippedOnce(true); setPhase("recap"); return; }
    save(completeLesson(progress, Date.now())); setPhase("practice");
  };

  function stopSpeech() {
    speechRun.current += 1;
    props.speechPort?.cancel();
    setListening(false); setActivePara(-1);
  }
  const listen = (fromPara = 0) => {
    const port = props.speechPort;
    if (!port) return;
    stopSpeech();
    const run = speechRun.current;
    const voice = pickUsVoice(port.voices());
    setListening(true);
    const speakPara = (index: number) => {
      if (run !== speechRun.current || index >= lesson.teach.length) {
        if (run === speechRun.current) { setListening(false); setActivePara(-1); }
        return;
      }
      setActivePara(index);
      const text = speechText(lesson.teach[index]);
      const chunks = utteranceChunks(text);
      let chunkIndex = 0;
      const speakChunk = () => {
        if (run !== speechRun.current) return;
        if (chunkIndex >= chunks.length) { speakPara(index + 1); return; }
        port.speak(chunks[chunkIndex], voice, 1,
          (charIndex) => { void sentenceIndexAt(text, charIndex); },
          () => { chunkIndex += 1; speakChunk(); });
      };
      speakChunk();
    };
    speakPara(fromPara);
  };

  const answer = (choice: string) => {
    if (!question || picked !== null) return;
    setPicked(choice);
    const correct = choice === question.answer.correct;
    if (correct) setCorrectCount(correctCount + 1);
    save(recordAnswer(progress, tier, correct));
  };
  const nextQuestion = () => {
    setPicked(null);
    if (qIndex + 1 < questions.length) { setQIndex(qIndex + 1); return; }
    const fraction = questions.length ? correctCount / questions.length : 0;
    save(recordTierScore(progress, tier, fraction));
    setQIndex(0); setCorrectCount(0);
  };

  return (
    <section className="ww-lesson" aria-label="Water and Watershed lessons">
      <h2>💧 Water &amp; Watershed</h2>
      <div aria-label="Lessons" role="group">
        {WATER_LESSONS.map((l) => (
          <button key={l.id} type="button" className="ww-lesson-btn"
            aria-pressed={l.id === lesson.id} onClick={() => openLesson(l.id)}>
            {l.topic}. {l.title}
          </button>
        ))}
      </div>
      <p>
        Lesson {progress.lessonDone ? "done ✓" : "not done yet"} · Practice{" "}
        {progress.practiceDone ? "done ✓" : "not done yet"}
      </p>

      {phase === "checklist" ? (
        <section className="ww-lesson-card">
          <h3>{lesson.title}</h3>
          <p><strong>What this lesson covers</strong></p>
          <ul className="ww-lesson-checklist">
            {lesson.covers.map((c) => <li key={c}>✓ {c.replace(/-/g, " ")}</li>)}
          </ul>
          <button type="button" className="ww-lesson-btn" onClick={() => setPhase("lesson")}>
            Start the lesson
          </button>
          <button type="button" className="ww-lesson-btn" onClick={skipLesson}>
            Skip lesson
          </button>
        </section>
      ) : null}

      {phase === "recap" ? (
        <section className="ww-lesson-card" aria-label="Quick recap">
          <h3>Quick recap</h3>
          <p>{lesson.teach[0]}</p>
          <button type="button" className="ww-lesson-btn" onClick={() => setPhase("lesson")}>
            Read the lesson
          </button>
          <button type="button" className="ww-lesson-btn" onClick={skipLesson}>
            Continue to practice
          </button>
        </section>
      ) : null}

      {phase === "lesson" ? (
        <section className="ww-lesson-card">
          <LessonFilmPlayer film={props.films?.[lesson.id] ?? null}
            title={lesson.title} reduced={reduced} onPlayStart={stopSpeech} />
          <h3>Words to know</h3>
          <ul>
            {lesson.vocabulary.map((v) => (
              <li key={v.conceptId}><strong>{v.term}</strong> — {v.plainMeaning}</li>
            ))}
          </ul>
          {props.speechPort ? (
            <div>
              <button type="button" className="ww-lesson-btn" onClick={() => listen(0)}>
                🔊 Listen
              </button>
              {listening ? (
                <>
                  <button type="button" className="ww-lesson-btn"
                    onClick={() => props.speechPort?.pause()}>Pause</button>
                  <button type="button" className="ww-lesson-btn"
                    onClick={() => props.speechPort?.resume()}>Resume</button>
                  <button type="button" className="ww-lesson-btn" onClick={stopSpeech}>Stop</button>
                </>
              ) : null}
            </div>
          ) : (
            <p>Reading aloud is not available here — the words below tell the whole story.</p>
          )}
          {lesson.teach.map((para, i) => (
            <p key={para.slice(0, 24)}
              className={`ww-lesson-para${i === activePara ? " ww-lesson-para-active" : ""}`}>
              {para.replace(/^(Beginner|Explorer|Field and master): /, "").replace(/^./, (c) => c.toUpperCase())}{" "}
              {props.speechPort ? (
                <button type="button" className="ww-lesson-btn"
                  aria-label={`Listen from paragraph ${i + 1}`} onClick={() => listen(i)}>
                  ▶
                </button>
              ) : null}
            </p>
          ))}
          {diagram ? <FlowDiagram diagram={diagram} reduced={reduced} /> : null}
          <button type="button" className="ww-lesson-btn" onClick={finishLesson}>
            I read the lesson — try practice
          </button>
          <button type="button" className="ww-lesson-btn" onClick={skipLesson}>Skip</button>
        </section>
      ) : null}

      {phase === "practice" ? (
        <section className="ww-lesson-card">
          <h3>Guided practice</h3>
          <p>{lesson.guidedPractice.workedExample}</p>
          <p>{lesson.guidedPractice.tryWithHints}</p>
          <button type="button" className="ww-lesson-btn" onClick={() => {
            save(completePractice(progress)); setPhase("quiz");
          }}>Practice done — start Beginner questions</button>
          <button type="button" className="ww-lesson-btn" onClick={() => setPhase("lesson")}>
            Back to lesson
          </button>
        </section>
      ) : null}

      {phase === "quiz" ? (
        <section className="ww-lesson-card">
          <h3>{lesson.title} questions</h3>
          <div>
            {TIER_ORDER.map((t) => (
              <button key={t} type="button" className="ww-lesson-btn"
                disabled={!tierUnlocked(progress, t)} aria-pressed={tier === t}
                onClick={() => { setTier(t); setQIndex(0); setPicked(null); setCorrectCount(0); }}>
                {TIER_LABELS[t]}{tierUnlocked(progress, t) ? "" : " 🔒"}
              </button>
            ))}
          </div>
          <button type="button" className="ww-lesson-btn" onClick={() => setPhase("lesson")}>
            Revisit lesson
          </button>
          {question ? (
            <>
              <p>{question.answer.prompt}</p>
              {question.answer.choices.map((choice) => (
                <button key={choice} type="button" className="ww-lesson-btn ww-lesson-choice"
                  disabled={picked !== null} onClick={() => answer(choice)}>
                  {choice}
                </button>
              ))}
              {picked !== null ? (
                <div className="ww-lesson-feedback" role="status">
                  <p>{picked === question.answer.correct ? "🎉 Correct!" : "Good try — here is why."}</p>
                  <p>{question.answer.derivation}</p>
                  <button type="button" className="ww-lesson-btn" onClick={nextQuestion}>
                    {qIndex + 1 < questions.length ? "Next question" : "Finish this tier"}
                  </button>
                </div>
              ) : null}
            </>
          ) : <p>No questions at this tier yet.</p>}
        </section>
      ) : null}
    </section>
  );
}

/** Test-only mount export; production shell wiring is FW-11.7. */
export const WaterLessonFlowTestMount = WaterLessonFlow;
