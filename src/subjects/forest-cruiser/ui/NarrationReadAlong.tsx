/** Recorded-narration read-along (owner direction 2026-12-29):
 * visible labelled play/pause, fast-forward, speed, read from any
 * paragraph or word, current word highlighted and current
 * paragraph marked from measured word timings. Pausing or leaving
 * saves the listening position per topic on this device only;
 * returning resumes there. One narration source at a time through
 * the shared voice claim. Nothing autoplays. */
import { useEffect, useRef, useState } from "react";
import { claimVoice } from "../../../game/audio/voice-channel.ts";
import { getStorageItem, setStorageItem } from "../../../platform/storage/browser-storage.ts";
import type { ForestNarrationBlock } from "../media/lesson-media.ts";
import {
  NARRATION_RESUME_KEY, NARRATION_SKIP_SECONDS, NarrationResumeSchema,
  resumePosition, skipAhead, withResumePosition, wordAtTime,
  type NarrationResumeStore,
} from "./narration.ts";

const resumeKey = {
  key: NARRATION_RESUME_KEY,
  schema: NarrationResumeSchema,
  fallback: {} as NarrationResumeStore,
};

export function NarrationReadAlong({ topicId, src, blocks, onProgress }: {
  topicId: string;
  src: string;
  blocks: readonly ForestNarrationBlock[];
  /** Narration progress fraction 0..1, so the workflow diagram
   * animates in sync with the recorded voice. */
  onProgress?: (fraction: number) => void;
}): React.ReactElement {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const claimRef = useRef<{ release: () => void } | null>(null);
  const [at, setAt] = useState<{ block: number; word: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [savedAt, setSavedAt] = useState(() => resumePosition(getStorageItem(resumeKey), topicId, 0));

  const savePosition = (time: number, duration: number) => {
    const next = withResumePosition(getStorageItem(resumeKey), topicId, time, duration);
    setStorageItem(resumeKey, next);
    setSavedAt(resumePosition(next, topicId, duration));
  };
  const release = () => {
    claimRef.current?.release();
    claimRef.current = null;
  };
  useEffect(() => () => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 0) savePosition(audio.currentTime, audio.duration);
    release();
    // Save once on leaving this topic; topicId/src are fixed per mount (keyed by topic).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.playbackRate = speed;
  }, [speed]);

  const playFrom = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    release();
    claimRef.current = claimVoice("forest-narration", () => audio.pause(), { userInitiated: true });
    audio.currentTime = time;
    setAt(wordAtTime(blocks, time));
    void audio.play();
  };
  const pause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    savePosition(audio.currentTime, audio.duration);
  };

  return (
    <div className="forest-readalong">
      <audio
        ref={audioRef}
        preload="none"
        src={src}
        aria-label="Listen to the lesson narration"
        onTimeUpdate={(e) => {
          setAt(wordAtTime(blocks, e.currentTarget.currentTime));
          const d = e.currentTarget.duration;
          if (onProgress && Number.isFinite(d) && d > 0) onProgress(e.currentTarget.currentTime / d);
        }}
        onPlay={() => setPlaying(true)}
        onSeeked={(e) => setAt(wordAtTime(blocks, e.currentTarget.currentTime))}
        onPause={(e) => {
          setPlaying(false);
          setAt(wordAtTime(blocks, e.currentTarget.currentTime));
          savePosition(e.currentTarget.currentTime, e.currentTarget.duration);
        }}
        onEnded={() => { setPlaying(false); setAt(null); savePosition(0, 0); release(); }}
      />
      <div className="forest-controls">
        <button type="button" aria-label="Play narration" aria-pressed={playing}
          onClick={() => playFrom(resumePosition(getStorageItem(resumeKey), topicId, audioRef.current?.duration ?? 0))}>
          ▶ Play narration{savedAt > 0 ? ` (resume at ${Math.round(savedAt)}s)` : ""}
        </button>
        <button type="button" aria-label="Pause narration" onClick={pause}>Pause</button>
        <button type="button" aria-label="Resume narration"
          onClick={() => playFrom(audioRef.current?.currentTime || savedAt)}>Resume</button>
        <button type="button" aria-label={`Fast forward ${NARRATION_SKIP_SECONDS} seconds`}
          onClick={() => {
            const audio = audioRef.current;
            if (!audio) return;
            const next = skipAhead(audio.currentTime, audio.duration);
            if (audio.paused) { audio.currentTime = next; savePosition(next, audio.duration); }
            else playFrom(next);
          }}>⏩ Fast forward {NARRATION_SKIP_SECONDS}s</button>
        <button type="button" aria-label="Stop narration" onClick={() => {
          const audio = audioRef.current;
          if (audio) { audio.pause(); audio.currentTime = 0; }
          setAt(null); savePosition(0, 0); release();
        }}>Stop</button>
        <label>Speed <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          <option value={0.75}>0.75×</option><option value={1}>1×</option><option value={1.25}>1.25×</option>
        </select></label>
      </div>
      <ol>
        {blocks.map((block, b) => (
          <li key={block.text} aria-current={at?.block === b ? "true" : undefined}
            className={at?.block === b ? "forest-paragraph forest-speaking" : "forest-paragraph"}>
            <button type="button" className="forest-read-from"
              aria-label={`Read from here: ${block.text.slice(0, 60)}`}
              onClick={() => playFrom(block.start)}>▶ Read from here</button>{" "}
            {block.text.split(/\s+/).map((word, w) => (
              <span key={w}>
                <button
                  type="button"
                  className={at?.block === b && at.word === w ? "forest-word forest-speaking" : "forest-word"}
                  aria-label={`Listen from: ${word}`}
                  onClick={() => playFrom(block.words[w]?.[0] ?? block.start)}
                >{word}</button>{" "}
              </span>
            ))}
          </li>
        ))}
      </ol>
    </div>
  );
}
