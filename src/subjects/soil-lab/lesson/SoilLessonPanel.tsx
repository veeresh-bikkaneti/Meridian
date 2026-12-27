/** Soil lesson: covers checklist → film (pending, honest) → diagram →
 * narration → guided practice. Warm storybook style, ≥44px controls,
 * one voice at a time, progress saved on-device. Dark until flip. */
import { useEffect, useMemo, useRef, useState } from "react";
import { createLessonNarration, splitSentences, type NarrationState } from "../../../platform/audio/lesson-narration.ts";
import { browserEnvirothonProgressStore } from "../../../platform/storage/envirothon-progress.ts";
import { completeLesson, completePractice, emptyProgress } from "../../../game/envirothon/progression.ts";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import { SOIL_DIAGRAMS } from "./diagrams.ts";
import { SoilDiagram } from "./SoilDiagram.tsx";

const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer", padding: "8px 14px" } as const;

export function SoilLessonPanel({ topicId, reduced }: { topicId: string; reduced: boolean }) {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === topicId) ?? SOIL_LESSONS[0]!;
  const paragraphs = useMemo(() => [lesson.story, lesson.demo, lesson.workedExample], [lesson]);
  const sentences = useMemo(() => paragraphs.flatMap(splitSentences), [paragraphs]);
  const [open, setOpen] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [sentence, setSentence] = useState(-1);
  const [state, setState] = useState<NarrationState>("idle");
  const [notice, setNotice] = useState(false);
  const [done, setDone] = useState(false);
  const narration = useRef<ReturnType<typeof createLessonNarration> | null>(null);
  useEffect(() => () => narration.current?.stop(), []);
  const getNarration = () => (narration.current ??= createLessonNarration(sentences, setSentence, setState));
  const finish = (practice: boolean) => {
    const store = browserEnvirothonProgressStore();
    const current = store.load(lesson.topicId) ?? emptyProgress();
    const next = practice ? completePractice(completeLesson(current, Date.now())) : completeLesson(current, Date.now());
    store.save(lesson.topicId, next);
    setNotice(store.storageNotice());
    setDone(true);
  };
  const resetSoil = () => {
    if (!window.confirm("Start Soil over? This clears only your Soil progress on this device.")) return;
    const store = browserEnvirothonProgressStore();
    store.clearStation("soil");
    setDone(false); setNotice(store.storageNotice());
  };
  if (!open) return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
      <button type="button" style={btn} onClick={() => setOpen(true)}>📖 Learn first: {lesson.title}</button>
      <button type="button" style={btn} onClick={() => setSkipped(true)}>Skip lesson</button>
      {skipped ? <p role="status">Quick recap: {lesson.covers.map((c) => c.label).join("; ")}. You can open the lesson any time.</p> : null}
    </div>
  );
  let cursor = 0;
  return (
    <section aria-label={`Lesson: ${lesson.title}`} style={{ background: "linear-gradient(180deg,#fffbeb,#fef3c7)", border: "3px solid #d97706", borderRadius: 24, padding: 18, color: "#4a2c14" }}>
      <h3 style={{ marginTop: 0 }}>🌻 {lesson.title}</h3>
      <h4>What this lesson covers</h4>
      <ul>{lesson.covers.map((c) => <li key={c.concept}>✅ {c.label}</li>)}</ul>
      <div aria-label="Lesson film" style={{ background: "#451a03", color: "#fef3c7", borderRadius: 16, padding: 16 }}>
        <strong>🎬 Lesson film coming soon.</strong>
        <p>Wonder → Discover → Try It. The animated film for this topic is still being made, so here is the story to read and hear instead. No pretend film, promise.</p>
        <p>Transcript: {paragraphs.join(" ")}</p>
      </div>
      {paragraphs.map((paragraph) => {
        const parts = splitSentences(paragraph);
        const start = cursor; cursor += parts.length;
        return (
          <p key={paragraph} style={{ fontSize: 18, lineHeight: 1.6 }}>
            {parts.map((part, i) => (
              <span key={part} style={sentence === start + i ? { background: "#fde0478c", textDecoration: "underline", borderRadius: 4 } : undefined}>
                {part}{" "}
                <button type="button" style={{ ...btn, minHeight: 44 }} aria-label={`Read from: ${part}`} onClick={() => getNarration().play(start + i)}>🔊</button>{" "}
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
      {(SOIL_DIAGRAMS[lesson.topicId] ?? []).map((d) => <SoilDiagram key={d.id} data={d} reduced={reduced} />)}
      <h4>Try it with hints</h4>
      <p>{lesson.guidedPractice.prompt}</p>
      <p>Hint: {lesson.guidedPractice.hint}</p>
      <details><summary style={{ minHeight: 44 }}>Show the answer</summary><p>{lesson.guidedPractice.answer}</p></details>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" style={btn} onClick={() => finish(true)}>✅ Lesson done — start Beginner</button>
        <button type="button" style={btn} onClick={() => setOpen(false)}>Back to questions</button>
        <button type="button" style={btn} onClick={resetSoil}>Start Soil over</button>
      </div>
      {done ? <p role="status">Saved on this device. Beginner puzzles are unlocked; mastery unlocks the next tier.</p> : null}
      {notice ? <p role="status">This device would not save progress, so it is kept for this visit only.</p> : null}
    </section>
  );
}
