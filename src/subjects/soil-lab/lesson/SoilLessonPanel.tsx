/** Soil lesson, in rendered order: covers checklist → film →
 * animated diagram (sticky, synced to narration) → story/teach
 * paragraphs with narration → vocabulary → guided practice →
 * lesson/practice completion. Progress is read from the one
 * session store on every render and every update applies to the
 * latest stored value, so quiz progress can never be overwritten
 * by a stale lesson snapshot. The quiz stays blocked (case-config
 * quizGate) until the lesson is done; closing the panel never
 * opens it. Blocked storage keeps the in-memory fallback and
 * never claims a save that failed. */
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { createLessonNarration, splitSentences, type NarrationState } from "../../../platform/audio/lesson-narration.ts";
import { browserEnvirothonProgressStore } from "../../../platform/storage/envirothon-progress.ts";
import {
  completeLesson, completePractice, emptyProgress, highestMasteredTier,
  tierUnlocked, TIER_ORDER, type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import type { AgeGroup } from "../../kit/types.ts";
import { SOIL_ENTRY_TIER, soilTierLabel } from "../gameplay.ts";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import { SOIL_DIAGRAMS, diagramStepForSentence } from "./diagrams.ts";
import { SoilDiagram } from "./SoilDiagram.tsx";
import { SOIL_FILM_KEYFRAME } from "../media/lesson-films.ts";
import { SOIL_PLATE_ASSETS } from "../film/SoilFilm.tsx";

// Lazy: the film player (and its plate imports) load on demand,
// never in the entry chunk — as its header promises.
const SoilFilmPlayer = lazy(() =>
  import("./SoilFilmPlayer.tsx").then((m) => ({ default: m.SoilFilmPlayer })),
);

const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer", padding: "8px 14px" } as const;

export function SoilLessonPanel({ topicId, reduced, band, onProgressChange }: {
  topicId: string; reduced: boolean; band: AgeGroup; onProgressChange?: () => void;
}) {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === topicId) ?? SOIL_LESSONS[0]!;
  const paragraphs = useMemo(
    () => [lesson.story, lesson.demo, ...lesson.teach, lesson.workedExample], [lesson]);
  const sentences = useMemo(() => paragraphs.flatMap(splitSentences), [paragraphs]);
  const store = useMemo(() => browserEnvirothonProgressStore(), []);
  const [, setTick] = useState(0);
  // Latest stored progress, every render: quiz answers recorded
  // while this panel was closed show up here, never overwritten.
  const progress: TopicProgress = store.load(lesson.topicId) ?? emptyProgress();
  const [open, setOpen] = useState(() => !progress.lessonDone);
  const [sentence, setSentence] = useState(-1);
  const [state, setState] = useState<NarrationState>("idle");
  const [practiceRevealed, setPracticeRevealed] = useState(false);
  const narration = useRef<ReturnType<typeof createLessonNarration> | null>(null);
  const sentenceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => () => narration.current?.stop(), []);
  useEffect(() => {
    if (sentence >= 0) sentenceRefs.current[sentence]?.scrollIntoView(
      { block: "center", behavior: reduced ? "auto" : "smooth" });
  }, [sentence, reduced]);
  const getNarration = () => (narration.current ??= createLessonNarration(sentences, setSentence, setState));
  const save = (update: (latest: TopicProgress) => TopicProgress) => {
    const latest = store.load(lesson.topicId) ?? emptyProgress();
    store.save(lesson.topicId, update(latest));
    setTick((t) => t + 1);
    onProgressChange?.();
  };
  const closePanel = () => { narration.current?.stop(); setOpen(false); };
  const resetSoil = () => {
    if (!window.confirm("Start Soil over? This clears only your Soil progress on this device.")) return;
    narration.current?.stop();
    store.clearStation("soil");
    setTick((t) => t + 1);
    onProgressChange?.();
  };
  const diagrams = SOIL_DIAGRAMS[lesson.topicId] ?? [];
  const diagramStep = diagramStepForSentence(
    sentence >= 0 ? sentences[sentence] : undefined, diagrams[0]);
  const plateSrc = SOIL_PLATE_ASSETS[SOIL_FILM_KEYFRAME[lesson.topicId.replace(/^soil:/, "")] ?? ""];
  const unlocked = TIER_ORDER.filter((tier) => TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(SOIL_ENTRY_TIER[band]) && tierUnlocked(progress, tier));
  const stamp = highestMasteredTier(progress);
  const entryLabel = soilTierLabel(SOIL_ENTRY_TIER[band]);
  const notice = store.storageNotice();
  if (!open) return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
      <button type="button" style={btn} onClick={() => { setTick((t) => t + 1); setOpen(true); }}>📖 Learn first: {lesson.title}</button>
      {progress.lessonDone ? (
        <p role="status">Saved progress: lesson done{progress.practiceDone ? ", practice done" : ""};
          unlocked {unlocked.join(", ") || "none yet"}{stamp ? `; stamp ${stamp}` : ""}.</p>
      ) : (
        <p role="status">Finish this lesson to open the puzzle — it stays locked until then.</p>
      )}
    </div>
  );
  let cursor = 0;
  return (
    <section aria-label={`Lesson: ${lesson.title}`}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return;
        if (e.key === "ArrowRight") getNarration().seek(sentence + 1);
        if (e.key === "ArrowLeft") getNarration().seek(Math.max(0, sentence - 1));
      }}
      style={{ background: "linear-gradient(180deg,#fffbeb,#fef3c7)", border: "3px solid #d97706", borderRadius: 24, padding: 18, color: "#4a2c14" }}>
      <h3 style={{ marginTop: 0 }}>🌻 {lesson.title}</h3>
      <h4>What this lesson covers</h4>
      <ul>{lesson.covers.map((c) => <li key={c.concept}>✅ {c.label}</li>)}</ul>
      <Suspense fallback={<p role="status">Loading the lesson film…</p>}>
        <SoilFilmPlayer topicId={lesson.topicId} reduced={reduced} />
      </Suspense>
      {/* Diagram stays in view while narration scrolls the text. */}
      <div style={{ position: "sticky", top: 8, zIndex: 2, borderRadius: 20, margin: "12px 0" }}>
        {diagrams.map((d, i) => (
          <SoilDiagram key={d.id} data={d} reduced={reduced} plateSrc={plateSrc}
            activeStep={i === 0 ? diagramStep : undefined} />
        ))}
      </div>
      {paragraphs.map((paragraph, pIndex) => {
        const parts = splitSentences(paragraph);
        const start = cursor; cursor += parts.length;
        return (
          <p key={`${pIndex}-${paragraph.slice(0, 24)}`} style={{ fontSize: 18, lineHeight: 1.6 }}>
            <button type="button" style={{ ...btn, minHeight: 44 }} aria-label={`Read paragraph ${pIndex + 1} aloud`}
              onClick={() => getNarration().play(start)}>🔊</button>{" "}
            {parts.map((part, i) => (
              <span key={`${start + i}-${part.slice(0, 16)}`}
                ref={(el) => { sentenceRefs.current[start + i] = el; }}
                style={{ scrollMarginTop: 430, ...(sentence === start + i ? { background: "#fde0478c", textDecoration: "underline", borderRadius: 4 } : {}) }}>
                {part}{" "}
              </span>
            ))}
          </p>
        );
      })}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} aria-label="Narration controls">
        <button type="button" style={btn} onClick={() => getNarration().play(0)}>▶ Listen</button>
        <button type="button" style={btn} onClick={() => getNarration().pause()}>⏸ Pause</button>
        <button type="button" style={btn} onClick={() => getNarration().resume()}>▶ Resume</button>
        <button type="button" style={btn} onClick={() => getNarration().stop()}>⏹ Stop</button>
        <button type="button" style={btn} onClick={() => getNarration().seek(Math.max(0, sentence - 1))}>← Sentence</button>
        <button type="button" style={btn} onClick={() => getNarration().seek(sentence + 1)}>Sentence →</button>
        <label>Seek <input type="range" min={0} max={Math.max(0, sentences.length - 1)} value={Math.max(0, sentence)} aria-label="Narration position" onChange={(e) => getNarration().seek(Number(e.target.value))} style={{ minHeight: 44 }} /></label>
      </div>
      <p aria-live="polite">{state === "unavailable" ? "No on-device voice is available here, so please read along — the words are all yours." : state === "waiting" ? "Finding a voice on this device…" : state === "playing" ? "Listening…" : state === "paused" ? "Paused." : ""}</p>
      <h4>Words to know</h4>
      <ul>{lesson.vocabulary.map((v) => <li key={v.term}><strong>{v.term}</strong> — {v.plain}</li>)}</ul>
      <h4>Try it with hints</h4>
      <p>{lesson.guidedPractice.prompt}</p>
      <p>Hint: {lesson.guidedPractice.hint}</p>
      <details onToggle={(e) => setPracticeRevealed((e.target as HTMLDetailsElement).open)}>
        <summary style={{ minHeight: 44 }}>Show the answer</summary><p>{lesson.guidedPractice.answer}</p>
      </details>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" style={btn} disabled={progress.lessonDone}
          onClick={() => save((latest) => completeLesson(latest, Date.now()))}>
          {progress.lessonDone ? "✅ Lesson done" : "✅ I read the lesson"}
        </button>
        <button type="button" style={btn} disabled={!progress.lessonDone || !practiceRevealed || progress.practiceDone}
          onClick={() => save((latest) => completePractice(latest))}>
          {progress.practiceDone ? "✅ Practice done" : `✅ Practice done — start ${entryLabel}`}
        </button>
        <button type="button" style={btn} onClick={closePanel}>
          {progress.lessonDone ? "Back to questions" : "Close lesson (puzzle stays locked)"}
        </button>
        <button type="button" style={btn} onClick={resetSoil}>Start Soil over</button>
      </div>
      {progress.lessonDone && !notice ? (
        <p role="status">Saved on this device. Unlocked: {unlocked.join(", ")}.
          Answer {entryLabel} puzzles to earn the next tier{stamp ? `; stamp ${stamp}` : ""}.</p>
      ) : null}
      {notice ? <p role="status">This device would not save progress, so it is kept for this visit only.</p> : null}
    </section>
  );
}
