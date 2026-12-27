/**
 * Teach-first lesson card shown before the question: what this
 * lesson covers, story, demo, vocabulary, guided practice, the
 * animated story-path flow, film hook chapters, and click-to-play
 * narration (read-along until the platform narrator lands).
 * Reduced motion: static steps, same captions, manual controls.
 * Controls are at least 44px; text carries every fact.
 */
import { useEffect, useRef, useState } from "react";
import type { TopicExtra } from "./topics.ts";
import { READ_ALONG_MESSAGE, type NarratorPort } from "./narration.ts";
import { ORAL_SUBSTITUTE_LABEL } from "./oral-label.ts";
const STEP_MS = 1800;
const btn = { minHeight: 44, minWidth: 44, padding: "8px 14px", borderRadius: 999 } as const;

export function LessonCard({ topic, tier, reduced, narrator }: {
  topic: TopicExtra;
  tier: "beginner" | "explorer" | "field-ready" | "master";
  reduced: boolean;
  narrator?: NarratorPort;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [block, setBlock] = useState(-1);
  const [showAnswer, setShowAnswer] = useState(false);
  const handle = useRef<{ stop(): void } | null>(null);
  const last = topic.flow.length - 1;
  useEffect(() => {
    if (!playing || reduced) return;
    const id = setInterval(() => setStep((s) => {
      if (s >= last) { setPlaying(false); return s; }
      return s + 1;
    }), STEP_MS);
    return () => clearInterval(id);
  }, [playing, reduced, last]);
  useEffect(() => () => handle.current?.stop(), []);
  const listen = () => {
    handle.current?.stop();
    const h = narrator?.speak(topic.narration, setBlock) ?? null;
    handle.current = h;
    if (!h) setBlock(0);
  };
  return (
    <section aria-label={`Lesson: ${topic.title}`} style={{ textAlign: "left" }}>
      <p><strong>{ORAL_SUBSTITUTE_LABEL}</strong></p>
      <h3>{topic.title}</h3>
      <p><strong>What this lesson covers</strong></p>
      <ul>{topic.covers.map((c) => <li key={c.concept}>{c.label}</li>)}</ul>
      {tier !== "beginner" && <p>{topic.mini[tier]}</p>}
      {topic.narration.map((text, i) => (
        <p key={i} style={{ background: i === block ? "#fde0478c" : undefined }}>{text}</p>
      ))}
      <button type="button" style={btn} onClick={listen}>Listen</button>
      {!narrator && <p>{READ_ALONG_MESSAGE}</p>}
      <div aria-live="polite">
        <p>Step {step + 1} of {topic.flow.length}: <strong>{topic.flow[step].title}</strong></p>
        <p>{topic.flow[step].caption}</p>
        <svg viewBox="0 0 320 40" role="img" aria-label="Story path" style={{ width: "100%", maxWidth: 420 }}>
          {topic.flow.map((s, i) => (
            <g key={s.title}>
              {i > 0 && <line x1={20 + (i - 1) * 70} y1={20} x2={20 + i * 70} y2={20} stroke="#888" strokeWidth={3} />}
              <circle cx={20 + i * 70} cy={20} r={i === step ? 14 : 10} fill={i === step ? "#f59e0b" : "#a7f3d0"} />
            </g>
          ))}
        </svg>
      </div>
      <div>
        <button type="button" style={btn} disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
        <button type="button" style={btn} disabled={step === last} onClick={() => setStep(step + 1)}>Next</button>
        {!reduced && (playing
          ? <button type="button" style={btn} onClick={() => setPlaying(false)}>Pause</button>
          : <button type="button" style={btn} onClick={() => { if (step === last) setStep(0); setPlaying(true); }}>Play</button>)}
        <button type="button" style={btn} onClick={() => { setStep(0); setPlaying(false); }}>Replay</button>
      </div>
      <p><strong>Film:</strong> Wonder — {topic.film.hook} Discover — {topic.film.discover} Try It — {topic.film.tryIt}</p>
      <button type="button" style={btn} onClick={() => setShowAnswer(!showAnswer)}>
        {showAnswer ? "Hide practice answer" : "Show practice answer"}
      </button>
      {showAnswer && <p>{topic.guidedAnswer}</p>}
    </section>
  );
}
