/**
 * Teach-first lesson card, shared by both Envirothon stations
 * (shared-ui layer: a .tsx under src/game would be a feature
 * area the stations may not import across):
 * what the lesson covers, the story steps with a token that moves
 * along the path as steps advance, click-to-play on-device
 * narration with pause/stop, the lesson film when one is produced
 * (captions on, block-level follow-along highlighting; otherwise
 * the coming-soon script), and guided practice. Reduced motion:
 * static steps, same captions, manual controls, no auto-advance.
 * Controls are at least 44px; text carries every fact.
 */
import { useEffect, useRef, useState } from "react";
import type { LadderTier } from "../../game/envirothon/progression.ts";
import {
  READ_ALONG_MESSAGE,
  createDeviceNarrator,
  type NarrationHandle,
  type NarratorPort,
} from "../../game/envirothon/narrator.ts";

/** A produced lesson film: video, captions, measured block timings. */
export interface LessonFilmMedia {
  videoUrl: string;
  captionsUrl: string;
  /** Measured narration blocks; highlighting is block-level only. */
  blocks: { start: number; end: number }[];
}

/** The lesson shape both stations' topic sidecars already carry. */
export interface LessonTopic {
  slug?: string;
  title: string;
  covers: { concept: string; label: string }[];
  story: string;
  demo: string;
  recap: string;
  guidedAnswer: string;
  mini: Record<"explorer" | "field-ready" | "master", string>;
  flow: { title: string; caption: string }[];
  film: { hook: string; discover: string; tryIt: string };
  narration: string[];
}

const STEP_MS = 1800;
const btn = { minHeight: 44, minWidth: 44, padding: "8px 14px", borderRadius: 999 } as const;

export function LessonCard({ topic, tier, reduced, banner, narrator, filmMedia }: {
  topic: LessonTopic;
  tier: LadderTier;
  reduced: boolean;
  /** Station label shown above the lesson (Field Plan's oral label). */
  banner?: string;
  /** Injected in tests; defaults to the on-device narrator. */
  narrator?: NarratorPort | null;
  /** Produced film for this topic, when one exists (pilot topics). */
  filmMedia?: LessonFilmMedia;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [block, setBlock] = useState(-1);
  const [speaking, setSpeaking] = useState<"idle" | "speaking" | "paused">("idle");
  const [showAnswer, setShowAnswer] = useState(false);
  const [readAlong, setReadAlong] = useState(false);
  const handle = useRef<NarrationHandle | null>(null);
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
  const voice = narrator === undefined ? createDeviceNarrator() : narrator;
  const listen = () => {
    handle.current?.stop();
    const h = voice?.speak(topic.narration, setBlock) ?? null;
    handle.current = h;
    setSpeaking(h ? "speaking" : "idle");
    setReadAlong(!h);
    if (!h) setBlock(0);
  };
  const stopSpeaking = () => {
    handle.current?.stop();
    handle.current = null;
    setSpeaking("idle");
    setBlock(-1);
  };
  const tokenX = topic.flow.length > 1 ? 20 + step * (280 / last) : 160;
  return (
    <section aria-label={`Lesson: ${topic.title}`} style={{ textAlign: "left" }}>
      {banner ? <p><strong>{banner}</strong></p> : null}
      <h3>{topic.title}</h3>
      <p><strong>What this lesson covers</strong></p>
      <ul>{topic.covers.map((c) => <li key={c.concept}>{c.label}</li>)}</ul>
      <p>{topic.story}</p>
      <p>{topic.demo}</p>
      {tier !== "beginner" && <p>{topic.mini[tier]}</p>}
      {topic.narration.map((text, i) => (
        <p key={i} style={{ background: i === block ? "#fde0478c" : undefined }}>{text}</p>
      ))}
      <div>
        <button type="button" style={btn} onClick={listen}>Listen</button>
        {speaking === "speaking" && (
          <button type="button" style={btn} onClick={() => { handle.current?.pause(); setSpeaking("paused"); }}>
            Pause narration
          </button>
        )}
        {speaking === "paused" && (
          <button type="button" style={btn} onClick={() => { handle.current?.resume(); setSpeaking("speaking"); }}>
            Keep listening
          </button>
        )}
        {speaking !== "idle" && (
          <button type="button" style={btn} onClick={stopSpeaking}>Stop narration</button>
        )}
      </div>
      {(!voice || readAlong) && <p>{READ_ALONG_MESSAGE}</p>}
      <div aria-live="polite">
        <p>Step {step + 1} of {topic.flow.length}: <strong>{topic.flow[step].title}</strong></p>
        <p>{topic.flow[step].caption}</p>
        <svg viewBox="0 0 320 56" role="img" aria-label={`Story path, step ${step + 1}: ${topic.flow[step].title}`} style={{ width: "100%", maxWidth: 420 }}>
          {topic.flow.map((s, i) => {
            const x = topic.flow.length > 1 ? 20 + i * (280 / last) : 160;
            return (
              <g key={s.title}>
                {i > 0 && <line x1={20 + (i - 1) * (280 / last)} y1={28} x2={x} y2={28} stroke="#888" strokeWidth={3} />}
                <circle cx={x} cy={28} r={10} fill={i <= step ? "#a7f3d0" : "#e5e7eb"} />
                <text x={x} y={52} textAnchor="middle" fontSize={9}>{s.title}</text>
              </g>
            );
          })}
          <circle
            cx={tokenX}
            cy={28}
            r={7}
            fill="#f59e0b"
            stroke="#92400e"
            strokeWidth={2}
            style={reduced ? undefined : { transition: "cx 600ms ease" }}
          />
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
      <p>{topic.recap}</p>
      {filmMedia ? (
        <video
          controls
          playsInline
          preload="none"
          src={filmMedia.videoUrl}
          aria-label={`Lesson film: ${topic.title}`}
          style={{ width: "100%", maxWidth: 640, borderRadius: 12 }}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setBlock(filmMedia.blocks.findIndex((b) => t >= b.start && t < b.end));
          }}
          onEnded={() => setBlock(-1)}
        >
          <track kind="captions" src={filmMedia.captionsUrl} srcLang="en" label="English" default />
        </video>
      ) : (
        <p>
          <strong>Film coming soon — the script:</strong> Wonder — {topic.film.hook}{" "}
          Discover — {topic.film.discover} Try It — {topic.film.tryIt}
        </p>
      )}
      <button type="button" style={btn} onClick={() => setShowAnswer(!showAnswer)}>
        {showAnswer ? "Hide practice answer" : "Show practice answer"}
      </button>
      {showAnswer && <p>{topic.guidedAnswer}</p>}
    </section>
  );
}
