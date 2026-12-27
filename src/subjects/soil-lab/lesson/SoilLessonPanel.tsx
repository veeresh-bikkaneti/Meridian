/** Soil lesson, in rendered order: covers checklist → film →
 * story/teach paragraphs with narration → vocabulary → diagram →
 * guided practice → lesson/practice completion. Progress restores
 * on mount from the one session store; blocked storage keeps the
 * in-memory fallback and never claims a save that failed. */
import { useEffect, useMemo, useRef, useState } from "react";
import { createLessonNarration, splitSentences, type NarrationState } from "../../../platform/audio/lesson-narration.ts";
import { browserEnvirothonProgressStore } from "../../../platform/storage/envirothon-progress.ts";
import {
  completeLesson, completePractice, emptyProgress, highestMasteredTier,
  tierUnlocked, TIER_ORDER, type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import { SOIL_DIAGRAMS, diagramStepForSentence } from "./diagrams.ts";
import { SoilDiagram } from "./SoilDiagram.tsx";
import { SoilFilmPlayer } from "./SoilFilmPlayer.tsx";

const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer", padding: "8px 14px" } as const;

export function SoilLessonPanel({ topicId, reduced, onGateChange }: {
  topicId: string; reduced: boolean;
  /** Teach-first gate: called with whether this topic's lesson is done,
   * which is what unlocks the question in the host. */
  onGateChange?: (unlocked: boolean) => void;
}) {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === topicId) ?? SOIL_LESSONS[0]!;
  const paragraphs = useMemo(
    () => [lesson.story, lesson.demo, ...lesson.teach, lesson.workedExample], [lesson]);
  const sentences = useMemo(() => paragraphs.flatMap(splitSentences), [paragraphs]);
  const store = useMemo(() => browserEnvirothonProgressStore(), []);
  const [progress, setProgress] = useState<TopicProgress>(
    () => store.load(lesson.topicId) ?? emptyProgress());
  const [open, setOpen] = useState(() => !progress.lessonDone);
  const [sentence, setSentence] = useState(-1);
  const [state, setState] = useState<NarrationState>("idle");
  const [notice, setNotice] = useState(() => store.storageNotice());
  const [practiceRevealed, setPracticeRevealed] = useState(false);
  const narration = useRef<ReturnType<typeof createLessonNarration> | null>(null);
  const sentenceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => () => narration.current?.stop(), []);
  // Reopening refreshes from the store: quiz results saved while
  // the panel was closed must show, and lesson buttons must apply
  // to that latest progress, never a mount-time snapshot.
  useEffect(() => {
    if (open) setProgress(store.load(lesson.topicId) ?? emptyProgress());
  }, [open, store, lesson.topicId]);
  useEffect(() => {
    onGateChange?.(progress.lessonDone);
  }, [progress.lessonDone, onGateChange]);
  useEffect(() => {
    if (sentence >= 0) sentenceRefs.current[sentence]?.scrollIntoView(
      { block: "center", behavior: reduced ? "auto" : "smooth" });
  }, [sentence, reduced]);
  const getNarration = () => (narration.current ??= createLessonNarration(sentences, setSentence, setState));
  const save = (update: (latest: TopicProgress) => TopicProgress) => {
    const next = update(store.load(lesson.topicId) ?? emptyProgress());
    store.save(lesson.topicId, next);
    setProgress(next);
    setNotice(store.storageNotice());
  };
  const resetSoil = () => {
    if (!window.confirm("Start Soil over? This clears only your Soil progress on this device.")) return;
    store.clearStation("soil");
    setProgress(emptyProgress()); setNotice(store.storageNotice());
  };
  const diagrams = SOIL_DIAGRAMS[lesson.topicId] ?? [];
  const diagramStep = sentence < 0 || diagrams.length === 0 ? undefined
    : diagramStepForSentence(diagrams[0]!, sentences[sentence] ?? "");
  const unlocked = TIER_ORDER.filter((tier) => tierUnlocked(progress, tier));
  const stamp = highestMasteredTier(progress);
  if (!open) {
    const latest = store.load(lesson.topicId) ?? emptyProgress();
    const latestUnlocked = TIER_ORDER.filter((tier) => tierUnlocked(latest, tier));
    const latestStamp = highestMasteredTier(latest);
    return (
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
        <button type="button" style={btn} onClick={() => setOpen(true)}>📖 Learn first: {lesson.title}</button>
        {latest.lessonDone ? (
          <p role="status">Saved progress: lesson done{latest.practiceDone ? ", practice done" : ""};
            unlocked {latestUnlocked.join(", ") || "none yet"}{latestStamp ? `; stamp ${latestStamp}` : ""}.</p>
        ) : null}
      </div>
    );
  }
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
      <SoilFilmPlayer topicId={lesson.topicId} reduced={reduced} />
      {/* Sticky so the diagram step stays in view while the
          narration highlight moves through the text below. */}
      <div style={{ position: "sticky", top: 8, zIndex: 2, maxHeight: "52vh", overflowY: "auto", borderRadius: 20 }}>
        {diagrams.map((d) => <SoilDiagram key={d.id} data={d} reduced={reduced} activeStep={diagramStep} />)}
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
                style={sentence === start + i ? { background: "#fde0478c", textDecoration: "underline", borderRadius: 4 } : undefined}>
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
      <p aria-live="polite">{state === "unavailable" ? "No on-device voice is available here, so please read along — the words are all yours." : state === "playing" ? "Listening…" : state === "paused" ? "Paused." : ""}</p>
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
          {progress.practiceDone ? "✅ Practice done" : "✅ Practice done — start Beginner"}
        </button>
        {progress.lessonDone ? (
          <button type="button" style={btn}
            onClick={() => { narration.current?.stop(); setOpen(false); }}>Back to questions</button>
        ) : null}
        <button type="button" style={btn} onClick={resetSoil}>Start Soil over</button>
      </div>
      {progress.lessonDone && !notice ? (
        <p role="status">Saved on this device. Unlocked: {unlocked.join(", ")}.
          Answer Beginner puzzles to earn the next tier{stamp ? `; stamp ${stamp}` : ""}.</p>
      ) : null}
      {notice ? <p role="status">This device would not save progress, so it is kept for this visit only.</p> : null}
    </section>
  );
}
