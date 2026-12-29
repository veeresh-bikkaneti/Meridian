/** Recorded-narration read-along: play/pause/resume/stop and speed
 * over the lesson audio, with the spoken word highlighted from the
 * measured sentence timings (words inside a sentence are placed by
 * character length, the same placement the timings file records).
 * Tapping a word seeks there. Nothing autoplays. */
import { useEffect, useRef, useState } from "react";
import { claimVoice } from "../../../game/audio/voice-channel.ts";
import type { ForestNarrationBlock } from "../media/lesson-media.ts";
import { wordAtTime } from "./narration.ts";

export function NarrationReadAlong({ src, blocks }: {
  src: string;
  blocks: readonly ForestNarrationBlock[];
}): React.ReactElement {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const claimRef = useRef<{ release: () => void } | null>(null);
  const [at, setAt] = useState<{ block: number; word: number } | null>(null);
  const [speed, setSpeed] = useState(1);

  const release = () => {
    claimRef.current?.release();
    claimRef.current = null;
  };
  useEffect(() => release, []);
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.playbackRate = speed;
  }, [speed]);

  const playFrom = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!claimRef.current) {
      claimRef.current = claimVoice("forest-narration", () => audio.pause(), { userInitiated: true });
    }
    audio.currentTime = time;
    void audio.play();
  };

  return (
    <div className="forest-readalong">
      <audio
        ref={audioRef}
        preload="none"
        src={src}
        aria-label="Listen to the lesson narration"
        onTimeUpdate={(e) => setAt(wordAtTime(blocks, e.currentTarget.currentTime))}
        onEnded={() => { setAt(null); release(); }}
      />
      <div className="forest-controls">
        <button type="button" onClick={() => playFrom(audioRef.current?.currentTime ?? 0)}>▶ Play narration</button>
        <button type="button" onClick={() => audioRef.current?.pause()}>Pause</button>
        <button type="button" onClick={() => playFrom(audioRef.current?.currentTime ?? 0)}>Resume</button>
        <button type="button" onClick={() => {
          const audio = audioRef.current;
          if (audio) { audio.pause(); audio.currentTime = 0; }
          setAt(null); release();
        }}>Stop</button>
        <label>Speed <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          <option value={0.75}>0.75×</option><option value={1}>1×</option><option value={1.25}>1.25×</option>
        </select></label>
      </div>
      <ol>
        {blocks.map((block, b) => (
          <li key={block.text}>
            {block.text.split(/\s+/).map((word, w) => {
              const words = block.text.split(/\s+/);
              const total = words.reduce((a, x) => a + x.length, 0);
              const start = block.start +
                ((block.end - block.start) * words.slice(0, w).reduce((a, x) => a + x.length, 0)) / total;
              return (
                <span key={w}>
                  <button
                    type="button"
                    className={at?.block === b && at.word === w ? "forest-word forest-speaking" : "forest-word"}
                    aria-label={`Listen from: ${word}`}
                    onClick={() => playFrom(start)}
                  >{word}</button>{" "}
                </span>
              );
            })}
          </li>
        ))}
      </ol>
    </div>
  );
}
