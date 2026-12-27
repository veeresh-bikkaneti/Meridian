/** Forest beta walk: one linear teach-first path across seven topics.
 * Lesson checklist, story, animated cause-and-effect flow, click-to-play
 * narration with sentence highlighting, guided practice, then tiered
 * quiz driven only by the shared progression module. Progress persists
 * on device through the platform storage port under the reserved
 * Envirothon key. No film field exists yet, so the written lesson and
 * storyboard stand in honestly; nothing autoplays. */
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import {
  completeLesson, completePractice, emptyProgress, recordAnswer, recordTierScore,
  tierUnlocked, TIER_ORDER, ENVIROTHON_PROGRESS_KEY,
  type LadderTier, type TopicProgress,
} from "../../../game/envirothon/progression.ts";
import { getStorageItem, setStorageItem } from "../../../platform/storage/browser-storage.ts";
import { claimVoice } from "../../../game/audio/voice-channel.ts";
import { FOREST_LESSONS } from "../lessons.ts";
import { FOREST_LESSON_PROSE } from "../lesson-prose.ts";
import { FOREST_CRUISER_RECORDS } from "../items.ts";
import { expandSpoken, pickUsVoice, sentenceChunks } from "./narration.ts";
import "./forest.css";

const ProgressSchema = z.record(z.string(), z.object({
  lessonDone: z.boolean(), practiceDone: z.boolean(),
  tierBest: z.record(z.string(), z.number()), streak: z.number(),
  streakTier: z.string().nullable(), earnedUnlocks: z.array(z.string()),
  revisitStep: z.number(), revisitDueAt: z.number().nullable(),
}));
const progressKey = { key: ENVIROTHON_PROGRESS_KEY, schema: ProgressSchema, fallback: {} as Record<string, TopicProgress> };

function loadAll(): Record<string, TopicProgress> {
  return getStorageItem(progressKey) as Record<string, TopicProgress>;
}

export function ForestBeta({ reduced }: { reduced: boolean }) {
  const [all, setAll] = useState<Record<string, TopicProgress>>(loadAll);
  const [topicIdx, setTopicIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tier, setTier] = useState<LadderTier>("beginner");
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [speakIdx, setSpeakIdx] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const [note, setNote] = useState("");
  const claimRef = useRef<{ release: () => void } | null>(null);

  const lesson = FOREST_LESSONS[topicIdx]!;
  const prose = FOREST_LESSON_PROSE[lesson.id]!;
  const progress = all[lesson.topicId] ?? emptyProgress();
  const prevMastered = topicIdx === 0 || (() => {
    const prev = all[FOREST_LESSONS[topicIdx - 1]!.topicId];
    return !!prev && tierUnlocked(prev, "master") && (prev.tierBest.master ?? 0) >= 0.8;
  })();
  const questions = useMemo(
    () => FOREST_CRUISER_RECORDS.filter((r) => r.topicId === lesson.topicId && r.tier === tier),
    [lesson.topicId, tier],
  );
  const paragraphs = [prose.hook, prose.story, prose.demo, prose.recap];

  const save = (next: TopicProgress) => {
    const updated = { ...all, [lesson.topicId]: next };
    setAll(updated);
    setStorageItem(progressKey, updated);
  };
  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    claimRef.current?.release(); claimRef.current = null; setSpeakIdx(-1);
  };
  useEffect(() => stopSpeech, [topicIdx]);

  useEffect(() => {
    if (!playing || reduced) return;
    const id = window.setInterval(() => {
      setStep((s) => { if (s >= prose.flow.length - 1) { setPlaying(false); return s; } return s + 1; });
    }, 2200);
    return () => window.clearInterval(id);
  }, [playing, reduced, prose.flow.length]);

  const speak = (from = 0) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setNote("The words are right here — read along with me."); return;
    }
    const voice = pickUsVoice(window.speechSynthesis.getVoices());
    if (!voice) { setNote("No on-device US voice here — the words are right here to read along."); return; }
    stopSpeech();
    claimRef.current = claimVoice("forest-lesson", () => window.speechSynthesis.cancel(), { userInitiated: true });
    let started = false;
    paragraphs.slice(from).forEach((para, i) => {
      for (const chunk of sentenceChunks(expandSpoken(para))) {
        const utter = new SpeechSynthesisUtterance(chunk);
        utter.voice = voice as SpeechSynthesisVoice; utter.lang = "en-US"; utter.rate = speed;
        utter.onstart = () => { started = true; setSpeakIdx(from + i); };
        utter.onend = () => { if (from + i === paragraphs.length - 1) stopSpeech(); };
        window.speechSynthesis.speak(utter);
      }
    });
    window.setTimeout(() => { if (!started) { stopSpeech(); setNote("The words are right here — read along with me."); } }, 5000);
  };

  const answer = (choice: string) => {
    const q = questions[qIdx]; if (!q || picked) return;
    const right = choice === q.answer.correct;
    setPicked(choice);
    const nextScore = { right: score.right + (right ? 1 : 0), total: score.total + 1 };
    setScore(nextScore);
    let next = recordAnswer(progress, tier, right);
    if (nextScore.total >= questions.length) next = recordTierScore(next, tier, nextScore.right / questions.length);
    save(next);
  };

  if (!prevMastered) return <section className="forest-beta"><h2>🌲 {lesson.title}</h2><p>Master the topic before this one to open this part of the walk.</p></section>;

  return (
    <section className="forest-beta" aria-label="Forest walk lesson">
      <div aria-label="Forest topics" className="forest-topics">
        {FOREST_LESSONS.map((l, i) => (
          <button key={l.id} type="button" aria-current={i === topicIdx} onClick={() => { setTopicIdx(i); setStep(0); setQIdx(0); setPicked(null); setScore({ right: 0, total: 0 }); }}>
            {i + 1}. {l.title}
          </button>
        ))}
      </div>
      <h2>🌲 {lesson.title}</h2>
      <h3>What this lesson covers</h3>
      <ul>{prose.checklist.map((c) => <li key={c}>✅ {c}</li>)}</ul>
      <div className="forest-narration">
        <button type="button" onClick={() => speak(0)}>🔊 Listen to this lesson</button>
        <button type="button" onClick={() => window.speechSynthesis?.pause()}>Pause</button>
        <button type="button" onClick={() => window.speechSynthesis?.resume()}>Resume</button>
        <button type="button" onClick={stopSpeech}>Stop</button>
        <label>Speed <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          <option value={0.75}>0.75×</option><option value={1}>1×</option><option value={1.25}>1.25×</option>
        </select></label>
        {note && <p role="status">{note}</p>}
      </div>
      {paragraphs.map((p, i) => (
        <p key={i} className={i === speakIdx ? "forest-speaking" : undefined} aria-current={i === speakIdx || undefined}>{p}</p>
      ))}
      <h3>Words to know</h3>
      <ul>{lesson.vocabulary.map((v) => <li key={v.conceptId}><strong>{v.term}</strong> — {v.plainMeaning}</li>)}</ul>
      <div className="forest-flow" aria-label={`${lesson.title} animated flow`}>
        <h3>{prose.flow[step]!.title}</h3>
        <div className="forest-flow-track" aria-hidden="true">
          {prose.flow.map((f, i) => <span key={f.title} className={i <= step ? "forest-dot forest-dot-on" : "forest-dot"}>🌳</span>)}
        </div>
        <p>Step {step + 1} of {prose.flow.length}: {prose.flow[step]!.caption}</p>
        <ol className="forest-sr">{prose.flow.map((f) => <li key={f.title}>{f.title}: {f.caption}</li>)}</ol>
        <div className="forest-controls">
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
          <button type="button" disabled={step >= prose.flow.length - 1} onClick={() => setStep(step + 1)}>Next</button>
          <button type="button" onClick={() => { if (step >= prose.flow.length - 1) setStep(0); setPlaying(true); }}>Play</button>
          <button type="button" onClick={() => setPlaying(false)}>Pause</button>
          <button type="button" onClick={() => { setStep(0); setPlaying(true); }}>Replay</button>
          {prose.flow.map((f, i) => <button key={f.title} type="button" aria-label={`Go to step ${i + 1}: ${f.title}`} onClick={() => setStep(i)}>{i + 1}</button>)}
        </div>
      </div>
      <details><summary>Film storyboard (film coming later)</summary>
        <ol>{prose.storyboard.map((s) => <li key={s}>{s}</li>)}</ol>
      </details>
      <p>{lesson.guidedPractice.workedExample}</p>
      <p>{lesson.guidedPractice.tryWithHints}</p>
      {!progress.lessonDone && <button type="button" onClick={() => save(completePractice(completeLesson(progress, Date.now())))}>I finished the lesson and practice</button>}
      {progress.lessonDone && (
        <div className="forest-quiz">
          <div className="forest-controls" role="tablist" aria-label="Difficulty tiers">
            {TIER_ORDER.map((t) => (
              <button key={t} type="button" disabled={!tierUnlocked(progress, t)}
                onClick={() => { setTier(t); setQIdx(0); setPicked(null); setScore({ right: 0, total: 0 }); }}>
                {t}{tierUnlocked(progress, t) ? "" : " 🔒"}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })}>Back to the lesson</button>
          {questions[qIdx] ? (
            <>
              <p>{questions[qIdx]!.answer.prompt}</p>
              <div className="forest-controls">
                {questions[qIdx]!.answer.choices.map((c) => (
                  <button key={c} type="button" disabled={!!picked} onClick={() => answer(c)}>{c}</button>
                ))}
              </div>
              {picked && <p role="status">{picked === questions[qIdx]!.answer.correct ? "✅ " : "🌱 Kind hint: "}{questions[qIdx]!.answer.derivation}</p>}
              {picked && qIdx < questions.length - 1 && <button type="button" onClick={() => { setQIdx(qIdx + 1); setPicked(null); }}>Next question</button>}
              {picked && qIdx >= questions.length - 1 && <p>Trail score: {score.right} of {questions.length}. Earn 80% or 3 in a row to open the next tier.</p>}
            </>
          ) : <p>No questions at this tier yet.</p>}
        </div>
      )}
    </section>
  );
}
