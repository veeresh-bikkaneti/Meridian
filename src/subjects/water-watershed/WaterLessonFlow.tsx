/**
 * Water lesson-first flow — checklist, film slot, illustrated
 * lesson with narration and flow diagram, guided practice, then
 * tier quizzes. Lessons unlock in order (teach-first linear play);
 * skipping previews practice but never marks a lesson done. Phase,
 * tier and quiz position (question index, answered choice, correct
 * count) persist through the progress port so a reload resumes
 * without letting a scored question be answered again.
 * Lazy component inside the Water folder with injected ports; the
 * shared shell hook is an integrator request (FW-11.7).
 * Dark: shell wiring is FW-11.7; released stays false until flip.
 */
import { useMemo, useRef, useState } from "react";
import {
  completeLesson, completePractice, emptyProgress, recordAnswer,
  recordTierScore, tierUnlocked, type ProgressPort, type TopicProgress,
} from "../../game/envirothon/progression.ts";
import { OUTLET_GRID, OUTLET_START, EAST_OUTLET, WEST_OUTLET } from "./answers.ts";
import { TIER_LABELS, TIER_ORDER, questionsFor } from "./course.ts";
import { diagramFor } from "./diagrams.ts";
import { FlowDiagram } from "./FlowDiagram.tsx";
import { LessonFilmPlayer, type LessonFilm } from "./film/LessonFilmPlayer.tsx";
import { WaterFilm } from "./film/WaterFilm.tsx";
import { WATER_LESSONS, type Tier, type WaterLesson } from "./lessons.ts";
import {
  cleanTeachText, pickUsVoice, sentenceIndexAt, sentencesOf, speechText,
  utteranceChunks, type SpeechPort,
} from "./narration.ts";
import type { WaterProgressPort, WaterResume } from "./progress-store.ts";
import { clueSceneFor } from "./scenes.ts";
import lessonPlate1 from "./film/plates/watershed-aerial.webp";
import lessonPlate2 from "./film/plates/wetland-cattails.webp";
import lessonPlate3 from "./film/plates/oxygen.webp";
import lessonPlate4 from "./film/plates/macro-mayfly.webp";
import lessonPlate5 from "./film/plates/platte-river.webp";
import lessonPlate6 from "./film/plates/ogallala-irrigation.webp";
import lessonPlate7 from "./film/plates/detective-field.webp";
import "./lesson-flow.css";

const LESSON_PLATES: Record<string, { src: string; alt: string }> = {
  "water-lesson-1": { src: lessonPlate1, alt: "A watershed seen from above, creeks joining into one river" },
  "water-lesson-2": { src: lessonPlate2, alt: "Cattails at the edge of a calm wetland" },
  "water-lesson-3": { src: lessonPlate3, alt: "Bubbles of oxygen rising through creek water" },
  "water-lesson-4": { src: lessonPlate4, alt: "A mayfly nymph under a creek stone" },
  "water-lesson-5": { src: lessonPlate5, alt: "The wide Platte River winding through Nebraska" },
  "water-lesson-6": { src: lessonPlate6, alt: "Irrigation watering a green field above the Ogallala" },
  "water-lesson-7": { src: lessonPlate7, alt: "Clear creek water rushing over mossy rocks, a stonefly nymph on a stone" },
};

export interface WaterLessonFlowProps {
  progressPort: ProgressPort & Partial<Pick<WaterProgressPort, "loadResume" | "saveResume">>;
  speechPort?: SpeechPort | null;
  films?: Record<string, LessonFilm | null>;
  reduced?: boolean;
  /** Starting lesson for the flow; defaults to the resume spot or lesson 1. */
  initialLessonId?: string;
}

type Phase = WaterResume["phase"];

const loadAll = (port: WaterLessonFlowProps["progressPort"]): Map<string, TopicProgress> =>
  new Map(WATER_LESSONS.map((l) => [l.topicId, port.load(l.topicId) ?? emptyProgress()]));

/** Teach-first linear play: lesson N opens once lesson N-1 is read
 *  and its guided practice is done. Lesson 1 is always open. */
export function lessonUnlocked(index: number, all: Map<string, TopicProgress>): boolean {
  if (index <= 0) return true;
  const prev = all.get(WATER_LESSONS[index - 1].topicId);
  return Boolean(prev?.lessonDone && prev?.practiceDone);
}

interface StartSpot {
  lesson: WaterLesson; phase: Phase; tier: Tier;
  qIndex: number; picked: string | null; correctCount: number;
}
const freshQuiz = { qIndex: 0, picked: null, correctCount: 0 };

function startSpot(props: WaterLessonFlowProps, all: Map<string, TopicProgress>): StartSpot {
  const port = props.progressPort;
  const candidates = props.initialLessonId
    ? WATER_LESSONS.filter((l) => l.id === props.initialLessonId)
    : WATER_LESSONS;
  let best: (StartSpot & { updatedAt: number }) | null = null;
  for (const [index, lesson] of WATER_LESSONS.entries()) {
    if (!candidates.includes(lesson) || !lessonUnlocked(index, all)) continue;
    const resume = port.loadResume?.(lesson.topicId);
    const progress = all.get(lesson.topicId) ?? emptyProgress();
    if (resume && resume.phase !== "checklist") {
      // A quiz resume only counts once practice really unlocked it.
      const phase = resume.phase === "quiz" && !progress.practiceDone ? "checklist" : resume.phase;
      if (phase !== "checklist" && (!best || resume.updatedAt > best.updatedAt)) {
        const total = questionsFor(lesson.id, resume.tier).length;
        const qIndex = Math.min(resume.qIndex ?? 0, Math.max(0, total - 1));
        best = {
          lesson, phase, tier: resume.tier, updatedAt: resume.updatedAt,
          qIndex,
          picked: phase === "quiz" ? resume.picked ?? null : null,
          correctCount: Math.min(resume.correctCount ?? 0, qIndex + 1),
        };
      }
    } else if (!port.loadResume && progress.practiceDone) {
      // Ports without resume storage still resume at the quiz.
      const tier = [...TIER_ORDER].reverse().find((t) => tierUnlocked(progress, t)) ?? "beginner";
      if (!best) best = { lesson, phase: "quiz", tier, updatedAt: 0, ...freshQuiz };
    }
  }
  if (best) return best;
  const firstOpen = WATER_LESSONS.find((l, i) => candidates.includes(l) && lessonUnlocked(i, all));
  return { lesson: firstOpen ?? WATER_LESSONS[0], phase: "checklist", tier: "beginner", ...freshQuiz };
}

/** The two-outlets height grid, answer-blind: heights, the rain's
 *  starting cell and the two named outlets — never the path. */
function OutletGrid(): React.ReactElement {
  const label = (row: number, col: number): string => {
    if (row === OUTLET_START.row && col === OUTLET_START.col) return " 🌧 rain starts here";
    if (row === WEST_OUTLET.row && col === WEST_OUTLET.col) return " west outlet";
    if (row === EAST_OUTLET.row && col === EAST_OUTLET.col) return " east outlet";
    return "";
  };
  return (
    <table className="ww-outlet-grid">
      <caption>Height grid — bigger numbers are higher ground. Water runs to the lowest neighbour.</caption>
      <tbody>
        {OUTLET_GRID.rows.map((cells, row) => (
          <tr key={row}>
            {cells.map((height, col) => (
              <td key={col} className={row === OUTLET_START.row && col === OUTLET_START.col
                ? "ww-outlet-start" : undefined}>
                {height}{label(row, col)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function WaterLessonFlow(props: WaterLessonFlowProps): React.ReactElement {
  const reduced = props.reduced ?? false;
  const [allProgress, setAllProgress] = useState(() => loadAll(props.progressPort));
  const [start] = useState(() => startSpot(props, allProgress));
  const [lessonId, setLessonId] = useState(start.lesson.id);
  const lesson: WaterLesson = WATER_LESSONS.find((l) => l.id === lessonId) ?? WATER_LESSONS[0];
  const progress = allProgress.get(lesson.topicId) ?? emptyProgress();
  const [phase, setPhase] = useState<Phase>(start.phase);
  const [tier, setTier] = useState<Tier>(start.tier);
  const [qIndex, setQIndex] = useState(start.qIndex);
  const [picked, setPicked] = useState<string | null>(start.picked);
  const [correctCount, setCorrectCount] = useState(start.correctCount);
  const [activePara, setActivePara] = useState(-1);
  const [activeSentence, setActiveSentence] = useState(-1);
  const [listening, setListening] = useState(false);
  const speechRun = useRef(0);

  const questions = useMemo(() => questionsFor(lesson.id, tier), [lesson.id, tier]);
  const question = questions[Math.min(qIndex, Math.max(0, questions.length - 1))];
  const diagram = diagramFor(lesson.id);
  const plate = LESSON_PLATES[lesson.id];
  const clue = question ? clueSceneFor(question.id) : null;

  const save = (next: TopicProgress) => {
    setAllProgress((all) => new Map(all).set(lesson.topicId, next));
    props.progressPort.save(lesson.topicId, next);
  };
  const saveResume = (next: Phase, nextTier: Tier, quiz = { qIndex, picked, correctCount },
    forLesson: WaterLesson = lesson) => {
    props.progressPort.saveResume?.(forLesson.topicId,
      { phase: next, tier: nextTier, updatedAt: Date.now(), ...quiz });
  };
  const goPhase = (next: Phase, nextTier: Tier = tier, forLesson: WaterLesson = lesson,
    quiz?: { qIndex: number; picked: string | null; correctCount: number }) => {
    setPhase(next);
    // Leaving the quiz keeps its position for the return trip; a
    // tier or lesson change starts fresh at question 1.
    saveResume(next, nextTier,
      quiz ?? (nextTier === tier && forLesson === lesson ? undefined : freshQuiz), forLesson);
  };
  const openLesson = (id: string) => {
    const index = WATER_LESSONS.findIndex((l) => l.id === id);
    if (!lessonUnlocked(index, allProgress)) return;
    stopSpeech();
    const next = WATER_LESSONS[index] ?? WATER_LESSONS[0];
    setLessonId(next.id);
    setQIndex(0); setPicked(null); setCorrectCount(0);
    goPhase("checklist", "beginner", next, freshQuiz);
    setTier("beginner");
  };
  const finishLesson = () => { save(completeLesson(progress, Date.now())); goPhase("practice"); };
  // Skipping is a preview only: it never marks the lesson done, so
  // practice stays unscored and the quiz stays locked until read.
  const skipLesson = () => { goPhase(phase === "recap" ? "practice" : "recap"); };

  function stopSpeech() {
    speechRun.current += 1;
    props.speechPort?.cancel();
    setListening(false); setActivePara(-1); setActiveSentence(-1);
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
        if (run === speechRun.current) {
          setListening(false); setActivePara(-1); setActiveSentence(-1);
        }
        return;
      }
      setActivePara(index);
      setActiveSentence(0);
      const text = speechText(cleanTeachText(lesson.teach[index]));
      const chunks = utteranceChunks(text);
      let chunkIndex = 0;
      let searchFrom = 0;
      const speakChunk = () => {
        if (run !== speechRun.current) return;
        if (chunkIndex >= chunks.length) { speakPara(index + 1); return; }
        const chunk = chunks[chunkIndex];
        const found = text.indexOf(chunk, searchFrom);
        const chunkStart = found >= 0 ? found : searchFrom;
        searchFrom = chunkStart + chunk.length;
        port.speak(chunk, voice, 1,
          (charIndex) => {
            if (run === speechRun.current) {
              setActiveSentence(sentenceIndexAt(text, chunkStart + charIndex));
            }
          },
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
    const nextCorrect = correctCount + (correct ? 1 : 0);
    if (correct) setCorrectCount(nextCorrect);
    save(recordAnswer(progress, tier, correct));
    // Persist the answered state with the score, so a reload shows
    // this feedback instead of offering the question again.
    saveResume("quiz", tier, { qIndex, picked: choice, correctCount: nextCorrect });
  };
  const nextQuestion = () => {
    setPicked(null);
    if (qIndex + 1 < questions.length) {
      setQIndex(qIndex + 1);
      saveResume("quiz", tier, { qIndex: qIndex + 1, picked: null, correctCount });
      return;
    }
    const fraction = questions.length ? correctCount / questions.length : 0;
    save(recordTierScore(progress, tier, fraction));
    setQIndex(0); setCorrectCount(0);
    saveResume("quiz", tier, freshQuiz);
  };

  return (
    <section className="ww-lesson" aria-label="Water and Watershed lessons">
      <h2>💧 Water &amp; Watershed</h2>
      <div aria-label="Lessons" role="group">
        {WATER_LESSONS.map((l, i) => {
          const unlocked = lessonUnlocked(i, allProgress);
          return (
            <button key={l.id} type="button" className="ww-lesson-btn"
              disabled={!unlocked} aria-pressed={l.id === lesson.id}
              onClick={() => openLesson(l.id)}>
              {l.topic}. {l.title}{unlocked ? "" : " 🔒"}
            </button>
          );
        })}
      </div>
      <p>
        Lesson {progress.lessonDone ? "done ✓" : "not done yet"} · Practice{" "}
        {progress.practiceDone ? "done ✓" : "not done yet"}
      </p>
      <p>Lessons unlock in order — finish one lesson and its practice to open the next.</p>

      {phase === "checklist" ? (
        <section className="ww-lesson-card">
          <h3>{lesson.title}</h3>
          <p><strong>What this lesson covers</strong></p>
          <ul className="ww-lesson-checklist">
            {lesson.covers.map((c) => <li key={c}>✓ {c.replace(/-/g, " ")}</li>)}
          </ul>
          <button type="button" className="ww-lesson-btn" onClick={() => goPhase("lesson")}>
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
          <p>{cleanTeachText(lesson.teach[0])}</p>
          <p>Skipping does not finish the lesson — the questions unlock after you read it.</p>
          <button type="button" className="ww-lesson-btn" onClick={() => goPhase("lesson")}>
            Read the lesson
          </button>
          <button type="button" className="ww-lesson-btn" onClick={skipLesson}>
            Preview practice
          </button>
        </section>
      ) : null}

      {phase === "lesson" ? (
        <section className="ww-lesson-card">
          <LessonFilmPlayer film={props.films?.[lesson.id] ?? null}
            title={lesson.title} reduced={reduced} onPlayStart={stopSpeech} />
          {plate ? (
            <figure className="ww-lesson-plate">
              <img src={plate.src} alt={plate.alt} loading="lazy" />
            </figure>
          ) : null}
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
              {sentencesOf(cleanTeachText(para)).map((sentence, s) => (
                <span key={s} className={i === activePara && s === activeSentence
                  ? "ww-lesson-word-active" : undefined}>
                  {sentence}{" "}
                </span>
              ))}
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
          {progress.lessonDone ? (
            <button type="button" className="ww-lesson-btn" onClick={() => {
              save(completePractice(progress)); goPhase("quiz", "beginner", lesson, freshQuiz); setTier("beginner"); setQIndex(0); setPicked(null); setCorrectCount(0);
            }}>Practice done — start Beginner questions</button>
          ) : (
            <button type="button" className="ww-lesson-btn" onClick={() => goPhase("lesson")}>
              Read the lesson to unlock the questions
            </button>
          )}
          <button type="button" className="ww-lesson-btn" onClick={() => goPhase("lesson")}>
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
                onClick={() => {
                  setTier(t); setQIndex(0); setPicked(null); setCorrectCount(0);
                  goPhase("quiz", t, lesson, freshQuiz);
                }}>
                {TIER_LABELS[t]}{tierUnlocked(progress, t) ? "" : " 🔒"}
              </button>
            ))}
          </div>
          <button type="button" className="ww-lesson-btn" onClick={() => goPhase("lesson")}>
            Revisit lesson
          </button>
          {question ? (
            <>
              <p>{question.answer.prompt}</p>
              {question.id === "water-watershed:watershed:two-outlets" ? <OutletGrid /> : null}
              {clue ? (
                <WaterFilm description={clue} itemId={question.id}
                  phase={picked !== null ? "solved" : "setup"} reduced={reduced} />
              ) : null}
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
