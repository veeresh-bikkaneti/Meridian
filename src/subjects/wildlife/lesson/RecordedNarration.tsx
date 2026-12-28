/**
 * Recorded wildlife narration — tap to play, never autoplay,
 * nothing fetched before the tap. Natural-tone US male
 * voiceover (see media.ts); the WebVTT caption track drives
 * follow-along sentence highlighting as the learner reads,
 * and word timings for finer highlighting live in the shared
 * manifest. If the recording cannot play on this device, the
 * caller falls back to the device voice narration.
 */
import { useMemo, useRef, useState } from "react";
import { splitSentences } from "./narration-text.ts";
import type { LessonMedia } from "./media.ts";

export function RecordedNarration({
  text,
  label,
  media,
  onUnavailable,
}: {
  text: string;
  label: string;
  media: LessonMedia;
  onUnavailable: () => void;
}) {
  const sentences = useMemo(() => splitSentences(text), [text]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const syncHighlight = () => {
    const track = audioRef.current?.textTracks?.[0];
    const cue = track?.activeCues?.[0] as VTTCue | undefined;
    if (!cue) return;
    const index = sentences.findIndex((s) => s === cue.text.trim());
    if (index >= 0) setActive(index);
  };

  return (
    <div className="wl-narration">
      <p className="wl-narration-text" aria-label={label}>
        {sentences.map((sentence, i) => (
          <span
            key={i}
            className={i === active ? "wl-sentence wl-sentence-active" : "wl-sentence"}
          >
            {sentence}{" "}
          </span>
        ))}
      </p>
      {!open ? (
        <div className="wl-controls" role="group" aria-label="Narration controls">
          <button type="button" className="wl-btn" onClick={() => setOpen(true)}>
            🔊 Listen to this lesson
          </button>
        </div>
      ) : (
        <audio
          ref={audioRef}
          className="wl-audio"
          controls
          autoPlay
          preload="none"
          src={media.narrationPath}
          aria-label={label}
          onTimeUpdate={syncHighlight}
          onEnded={() => setActive(-1)}
          onError={onUnavailable}
        >
          <track kind="captions" src={media.captionsVtt} srcLang="en" label="English" default />
        </audio>
      )}
    </div>
  );
}
