/** Soil lesson, in rendered order: narration Play + story first
 * (few buttons above the story), then the plain short take and
 * covers checklist, film, collapsed diagrams, deeper reading,
 * vocabulary, interactive guided practice, and completion. The
 * guided practice completes only on a correct interactive
 * attempt — there is no honor-click practice button, and the
 * hint/answer appear only after an attempt. When every Soil
 * topic is mastered, the station certificate shows here with an
 * optional on-device name (never stored or sent). Progress is
 * read from the one session store on every render and every
 * update applies to the latest stored value, so quiz progress
 * can never be overwritten by a stale lesson snapshot. The quiz
 * stays blocked (case-config quizGate) until the lesson and
 * practice are done; closing the panel never opens it. Blocked
 * storage keeps the in-memory fallback and never claims a save
 * that failed. */
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type SyntheticEvent } from "react";
import {
  createLessonNarration, createRecordedLessonNarration, loadNarrationManifest,
  splitSentences, type NarrationManifest, type NarrationState,
  type RecordedNarrationHandle,
} from "../../../platform/audio/lesson-narration.ts";
import { browserEnvirothonProgressStore, saveReadMoreOpen } from "../../../platform/storage/envirothon-progress.ts";
import {
  completeLesson, completePractice, emptyProgress,
  tierUnlocked, TIER_ORDER, type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import type { AgeGroup } from "../../kit/types.ts";
import { certificateLines } from "../../kit/coursework-helpers.ts";
import { SOIL_ENTRY_TIER, soilTierLabel } from "../gameplay.ts";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import { SOIL_DIAGRAMS, diagramStepForSentence } from "./diagrams.ts";
import { SoilDiagram } from "./SoilDiagram.tsx";
import { evaluatePracticeAttempt, masteredTopicCount, soilStamp, soilStationComplete } from "./practice.ts";
import { SOIL_FILM_KEYFRAME } from "../media/lesson-films.ts";
import { SOIL_PLATE_ASSETS } from "../film/SoilFilm.tsx";

// Lazy: the film player (and its plate imports) load on demand,
// never in the entry chunk — as its header promises.
const SoilFilmPlayer = lazy(() =>
  import("./SoilFilmPlayer.tsx").then((m) => ({ default: m.SoilFilmPlayer })),
);

const btn = { minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21", background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer", padding: "8px 14px" } as const;
const summaryStyle = { minHeight: 44, display: "flex", alignItems: "center", cursor: "pointer", fontWeight: 800 } as const;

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
  const stationProgress = SOIL_LESSONS.map((l) => store.load(l.topicId));
  const mastered = masteredTopicCount(stationProgress);
  const stationDone = soilStationComplete(stationProgress);
  const [open, setOpen] = useState(() => !progress.lessonDone);
  const [sentence, setSentence] = useState(-1);
  const [state, setState] = useState<NarrationState>("idle");
  const [manifest, setManifest] = useState<NarrationManifest | null>(null);
  const [wordAt, setWordAt] = useState({ paragraph: -1, word: -1, sentence: -1 });
  const [savedAt, setSavedAt] = useState<number | null>(
    () => store.loadNarrationPosition(lesson.topicId));
  const [attempt, setAttempt] = useState<{ topicId: string; picked: string } | null>(null);
  const [certName, setCertName] = useState("");
  // Starts collapsed: short take + film come sooner; Play and
  // Read-from-here open it so highlight/controls are visible.
  const [readMoreOpen, setReadMoreOpen] = useState(() => progress.readMoreOpen ?? false);
  const narration = useRef<ReturnType<typeof createLessonNarration> | null>(null);
  const recorded = useRef<RecordedNarrationHandle | null>(null);
  const sentenceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const paragraphRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  useEffect(() => () => { narration.current?.stop(); recorded.current?.leave(); }, []);
  // Recorded narration for this topic, same-origin; device speech
  // stays the fallback until (or unless) the manifest loads.
  useEffect(() => {
    let live = true;
    const slug = lesson.topicId.replace(/^soil:/, "");
    const base = import.meta.env.BASE_URL ?? "/";
    void loadNarrationManifest(`${base}media/soil/${slug}-lesson.narration.json`)
      .then((loaded) => { if (live) setManifest(loaded); });
    return () => { live = false; };
  }, [lesson.topicId]);
  useEffect(() => {
    if (wordAt.paragraph >= 0) paragraphRefs.current[wordAt.paragraph]?.scrollIntoView(
      { block: "center", behavior: reduced ? "auto" : "smooth" });
  }, [wordAt.paragraph, reduced]);
  useEffect(() => {
    if (sentence >= 0) sentenceRefs.current[sentence]?.scrollIntoView(
      { block: "center", behavior: reduced ? "auto" : "smooth" });
  }, [sentence, reduced]);
  const getNarration = () => (narration.current ??= createLessonNarration(sentences, setSentence, setState));
  const getRecorded = (loaded: NarrationManifest) =>
    (recorded.current ??= createRecordedLessonNarration(
    loaded,
    {
      onPosition: (paragraph, word, sentenceIndex) =>
        setWordAt({ paragraph, word, sentence: sentenceIndex }),
      onState: setState,
      onSavePosition: (seconds) => {
        store.saveNarrationPosition(lesson.topicId, seconds);
        setSavedAt(seconds);
      },
    },
    {
      initialPosition: store.loadNarrationPosition(lesson.topicId),
      baseUrl: import.meta.env.BASE_URL ?? "/",
    },
  ));
  const readFrom = (paragraph: number) => {
    setReadMoreOpen(true);
    if (manifest) { narration.current?.stop(); getRecorded(manifest).seekParagraph(paragraph); }
    else getNarration().play(paragraphs.slice(0, paragraph)
      .reduce((count, text) => count + splitSentences(text).length, 0));
  };
  const retryManifest = async (): Promise<NarrationManifest | null> => {
    if (manifest) return manifest;
    const slug = lesson.topicId.replace(/^soil:/, "");
    const base = import.meta.env.BASE_URL ?? "/";
    const loaded = await loadNarrationManifest(`${base}media/soil/${slug}-lesson.narration.json`);
    if (loaded) setManifest(loaded);
    return loaded;
  };
  const toggleNarration = () => {
    // Playing opens the full story: the word highlight and the
    // Read-from-here buttons live inside it, so a closed details
    // hid the very controls narration promises (blackbox FAIL).
    setReadMoreOpen(true);
    if (!manifest) {
      // First load may have raced/failed: retry on the tap so the
      // recorded voice, not silent device speech, is what plays.
      void retryManifest().then((loaded) => {
        if (loaded) { narration.current?.stop(); getRecorded(loaded).toggle(); }
        else if (state === "playing") getNarration().pause();
        else if (state === "paused") getNarration().resume();
        else getNarration().play(0);
      });
      return;
    }
    narration.current?.stop(); getRecorded(manifest).toggle();
  };
  const stopNarration = () => { recorded.current?.stop(); narration.current?.stop(); };
  const pauseNarration = () => { recorded.current?.pause(); narration.current?.pause(); };
  const save = (update: (latest: TopicProgress) => TopicProgress) => {
    const latest = store.load(lesson.topicId) ?? emptyProgress();
    store.save(lesson.topicId, update(latest));
    setTick((t) => t + 1);
    onProgressChange?.();
  };
  const closePanel = () => { pauseNarration(); setOpen(false); };
  const onReadMoreToggle = (e: SyntheticEvent<HTMLDetailsElement>) => {
    const openNow = e.currentTarget.open;
    setReadMoreOpen(openNow);
    saveReadMoreOpen(store, lesson.topicId, openNow);
  };
  const resetSoil = () => {
    if (!window.confirm("Start Soil over? This clears only your Soil progress on this device.")) return;
    recorded.current?.leave(); recorded.current = null;
    narration.current?.stop();
    store.clearStation("soil");
    setSavedAt(null); setWordAt({ paragraph: -1, word: -1, sentence: -1 });
    setAttempt(null); setCertName("");
    setTick((t) => t + 1);
    onProgressChange?.();
  };
  const diagrams = SOIL_DIAGRAMS[lesson.topicId] ?? [];
  const currentSentence = manifest && wordAt.paragraph >= 0
    ? manifest.blocks[wordAt.paragraph]?.sentences?.[wordAt.sentence]?.text
    : sentence >= 0 ? sentences[sentence] : undefined;
  const plateSrc = SOIL_PLATE_ASSETS[SOIL_FILM_KEYFRAME[lesson.topicId.replace(/^soil:/, "")] ?? ""];
  const unlocked = TIER_ORDER.filter((tier) => TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(SOIL_ENTRY_TIER[band]) && tierUnlocked(progress, tier));
  const stamp = soilStamp(progress);
  const entryLabel = soilTierLabel(SOIL_ENTRY_TIER[band]);
  const notice = store.storageNotice();
  const picked = attempt?.topicId === lesson.topicId ? attempt.picked : null;
  const practiceResult = evaluatePracticeAttempt(
    lesson.guidedPractice.choices, lesson.guidedPractice.answer, picked);
  const pickPractice = (choice: string) => {
    setAttempt({ topicId: lesson.topicId, picked: choice });
    // Practice completes only on a correct interactive attempt.
    if (choice === lesson.guidedPractice.answer)
      save((latest) => completePractice(latest));
  };
  const certificate = stationDone ? (
    <div aria-label="Soil station certificate"
      style={{ border: "3px solid #d97706", borderRadius: 16, padding: 16, margin: "12px 0", background: "#fffbeb", textAlign: "center" }}>
      <label style={{ display: "block", fontWeight: 700 }}>
        Your name for the certificate (optional, stays on this device)
        <input type="text" value={certName} maxLength={40}
          onChange={(e) => setCertName(e.target.value)}
          style={{ display: "block", margin: "8px auto", minHeight: 44, minWidth: 220, borderRadius: 12, border: "2px solid #7c4a21", padding: "8px 12px", fontSize: 18 }} />
      </label>
      {certificateLines(certName, "Soil Lab").map((line, i) => (
        <p key={line} style={{ margin: "6px 0", fontWeight: i === 1 ? 800 : 600, fontSize: i === 1 ? 24 : 18 }}>{line}</p>
      ))}
      <p role="status">🎉 Every Soil topic mastered. Next station: Water &amp; Watershed.</p>
    </div>
  ) : (
    <p role="status">🏅 Certificate: master all {SOIL_LESSONS.length} Soil topics ({mastered} of {SOIL_LESSONS.length} mastered so far).</p>
  );
  if (!open) return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
      <button type="button" style={btn} onClick={() => { setTick((t) => t + 1); setOpen(true); }}>📖 Learn first: {lesson.title}</button>
      {progress.lessonDone ? (
        <p role="status">Saved progress: lesson done{progress.practiceDone ? ", practice done" : ""};
          unlocked {unlocked.join(", ") || "none yet"}{stamp ? `; stamp ${stamp}` : ""}.</p>
      ) : (
        <p role="status">Finish this lesson and its guided practice to open the puzzle — it stays locked until then.</p>
      )}
      {stationDone ? certificate : null}
    </div>
  );
  let cursor = 0;
  return (
    <section aria-label={`Lesson: ${lesson.title}`}
      onKeyDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return;
        if (e.key === "ArrowRight") {
          if (manifest) getRecorded(manifest).fastForward();
          else getNarration().seek(sentence + 1);
        }
        if (e.key === "ArrowLeft") {
          if (manifest) getRecorded(manifest).rewind();
          else getNarration().seek(Math.max(0, sentence - 1));
        }
      }}
      style={{ background: "linear-gradient(180deg,#fffbeb,#fef3c7)", border: "3px solid #d97706", borderRadius: 24, padding: 18, paddingBottom: 120, scrollMarginBottom: 120, color: "#4a2c14" }}>
      <h3 style={{ marginTop: 0 }}>🌻 {lesson.title}</h3>
      <p role="status">🎯 Next action: {progress.lessonDone ? progress.practiceDone ? "answer the puzzles" : "try the guided practice" : "press Play or read the story, then tap I read the lesson"}.</p>
      <p role="status">📍 Progress: lesson {progress.lessonDone ? "done ✅" : "not done"} · practice {progress.practiceDone ? "done ✅" : "not done"} · section {Math.max(1, Math.min(wordAt.paragraph + 1, paragraphs.length))} of {paragraphs.length}</p>
      {/* Narration first: Play and the story sit near the top, so
          only these four controls stand above the story. */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} aria-label="Narration controls">
        <button type="button" style={btn}
          aria-label={state === "playing" ? "Pause narration" : "Play narration"}
          onClick={toggleNarration}>
          {state === "playing" ? "⏸ Pause" : savedAt && state !== "ended" ? "▶ Resume" : "▶ Play"}
        </button>
        <button type="button" style={btn} aria-label="Back 10 seconds"
          onClick={() => { if (manifest) getRecorded(manifest).rewind(); else getNarration().seek(Math.max(0, sentence - 1)); }}>
          ⏪ 10s
        </button>
        <button type="button" style={btn} aria-label="Fast-forward 10 seconds"
          onClick={() => { if (manifest) getRecorded(manifest).fastForward(); else getNarration().seek(sentence + 1); }}>
          ⏩ 10s
        </button>
        <button type="button" style={btn} aria-label="Stop narration" onClick={stopNarration}>⏹ Stop</button>
      </div>
      {currentSentence ? (
        <p aria-label="Narration captions" style={{ fontSize: 18, fontWeight: 600 }}>
          {currentSentence}
        </p>
      ) : null}
      {savedAt && state !== "playing" && state !== "ended" ? (
        <p role="status">Saved on this device at {Math.floor(savedAt / 60)}:
          {String(Math.floor(savedAt % 60)).padStart(2, "0")} — Play resumes there.</p>
      ) : null}
      <p aria-live="polite">{state === "unavailable" ? "No on-device voice is available here, so please read along — the words are all yours." : state === "waiting" ? "Finding a voice on this device…" : state === "playing" ? "Listening…" : state === "paused" ? "Paused." : ""}</p>
      <details open={readMoreOpen} onToggle={onReadMoreToggle}>
        <summary style={summaryStyle}>
          Read more — the full story in short sections
        </summary>
      {paragraphs.map((paragraph, pIndex) => {
        const parts = splitSentences(paragraph);
        const start = cursor; cursor += parts.length;
        const block = manifest?.blocks[pIndex];
        const isCurrent = wordAt.paragraph === pIndex;
        return (
          <p key={`${pIndex}-${paragraph.slice(0, 24)}`}
            ref={(el) => { paragraphRefs.current[pIndex] = el; }}
            aria-current={isCurrent ? "true" : undefined}
            style={{ fontSize: 18, lineHeight: 1.6, scrollMarginTop: 24, borderRadius: 12,
              padding: "6px 8px",
              ...(isCurrent ? { background: "#fde68a66", outline: "2px solid #d97706" } : {}) }}>
            <button type="button" style={{ ...btn, minHeight: 44 }}
              aria-label={`Read from paragraph ${pIndex + 1}`}
              onClick={() => readFrom(pIndex)}>🔊 Read from here</button>{" "}
            {block ? block.words.map((word, wIndex) => (
              <span key={`${wIndex}-${word.text}`}
                style={isCurrent && wordAt.word === wIndex
                  ? { background: "#f59e0b", color: "#451a03", borderRadius: 4, fontWeight: 700 }
                  : undefined}>
                {word.text}{" "}
              </span>
            )) : parts.map((part, i) => (
              <span key={`${start + i}-${part.slice(0, 16)}`}
                ref={(el) => { sentenceRefs.current[start + i] = el; }}
                style={{ scrollMarginTop: 24, ...(sentence === start + i ? { background: "#fde0478c", textDecoration: "underline", borderRadius: 4 } : {}) }}>
                {part}{" "}
              </span>
            ))}
          </p>
        );
      })}
      </details>
      <h4>⚡ Quick take — the short version</h4>
      <ol>{lesson.shortTake.map((line, i) => <li key={line}>{i + 1}. {line}</li>)}</ol>
      <h4>What this lesson covers</h4>
      <ol>{lesson.covers.map((c, i) => <li key={c.concept}>{i + 1}. {c.label}</li>)}</ol>
      <Suspense fallback={<p role="status">Loading the lesson film…</p>}>
        <SoilFilmPlayer topicId={lesson.topicId} reduced={reduced} />
      </Suspense>
      {/* Diagrams come after the story, collapsed until opened:
          in flow, never sticky over the controls below them. */}
      <details>
        <summary style={summaryStyle}>🗺️ Diagrams — tap to open</summary>
        <div style={{ display: "grid", gap: 12, margin: "12px 0" }}>
          {diagrams.map((d) => (
            <SoilDiagram key={d.id} data={d} reduced={reduced} plateSrc={plateSrc}
              activeStep={diagramStepForSentence(currentSentence, d)} />
          ))}
        </div>
      </details>
      <h4>{lesson.deepDive.title}</h4>
      {lesson.deepDive.paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 32)} style={{ fontSize: 18, lineHeight: 1.6 }}>{paragraph}</p>
      ))}
      <details>
        <summary style={summaryStyle}>🏆 Master note — the deeper read</summary>
        <p style={{ fontSize: 18, lineHeight: 1.6 }}>{lesson.masterNote}</p>
      </details>
      <h4>Words to know</h4>
      <ul>{[...lesson.vocabulary, ...lesson.moreWords].slice(0, 5).map((v) => <li key={v.term}><strong>{v.term}</strong> — {v.plain}</li>)}</ul>
      {[...lesson.vocabulary, ...lesson.moreWords].length > 5 ? (
        <details>
          <summary style={summaryStyle}>More words</summary>
          <ul>{[...lesson.vocabulary, ...lesson.moreWords].slice(5).map((v) => <li key={v.term}><strong>{v.term}</strong> — {v.plain}</li>)}</ul>
        </details>
      ) : null}
      <h4>Try it — guided practice</h4>
      <p>{lesson.guidedPractice.prompt}</p>
      {progress.practiceDone ? (
        <p role="status">✅ Practice done — answer: {lesson.guidedPractice.answer}. Start {entryLabel} puzzles when you are ready.</p>
      ) : (
        <>
          {!progress.lessonDone ? (
            <p role="status">Tap “I read the lesson” below first, then pick an answer here.</p>
          ) : null}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="group" aria-label="Guided practice choices">
            {lesson.guidedPractice.choices.map((choice) => (
              <button key={choice} type="button" disabled={!progress.lessonDone}
                aria-pressed={picked === choice}
                style={{ ...btn, ...(picked === choice
                  ? practiceResult?.correct
                    ? { background: "#bbf7d0", borderColor: "#166534" }
                    : { background: "#fecaca", borderColor: "#991b1b" }
                  : {}) }}
                onClick={() => pickPractice(choice)}>
                {choice}
              </button>
            ))}
          </div>
          {practiceResult ? (
            <p role="status" aria-live="polite">{practiceResult.feedback}</p>
          ) : null}
          {practiceResult?.showHint ? <p>Hint: {lesson.guidedPractice.hint}</p> : null}
          {practiceResult?.showAnswer ? <p>Answer: {lesson.guidedPractice.answer}</p> : null}
        </>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" style={btn} disabled={progress.lessonDone}
          onClick={() => save((latest) => completeLesson(latest, Date.now()))}>
          {progress.lessonDone ? "✅ Lesson done" : "✅ I read the lesson"}
        </button>
        <button type="button" style={btn} onClick={closePanel}>
          {progress.lessonDone && progress.practiceDone ? "Back to questions" : "Close lesson (puzzle stays locked)"}
        </button>
        <button type="button" style={btn} onClick={resetSoil}>Start Soil over</button>
      </div>
      {progress.lessonDone && !notice ? (
        <p role="status">Saved on this device. Unlocked: {unlocked.join(", ") || "none yet"}.
          Answer {entryLabel} puzzles to earn the next tier{stamp ? `; stamp ${stamp}` : ""}.</p>
      ) : null}
      {certificate}
      {notice ? <p role="status">This device would not save progress, so it is kept for this visit only.</p> : null}
    </section>
  );
}
