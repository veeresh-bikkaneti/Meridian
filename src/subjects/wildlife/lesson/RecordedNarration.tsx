/**
 * Recorded wildlife narration player — tap to play, never
 * autoplay, nothing fetched before the tap. Kokoro
 * am_michael voiceover (see media.ts) with measured word
 * timings (narration-timings.ts): the current word and
 * paragraph highlight as they are spoken, any paragraph can
 * be read from its start, fast-forward skips ahead, and the
 * listening position is saved on-device per topic so
 * leaving and returning resumes where the learner stopped.
 * One source at a time: playing claims the app voice
 * channel, so the film preview pauses, and the film
 * starting pauses this. If the recording cannot play on
 * this device, the caller falls back to device narration.
 * Adopt the shared platform player after #975 lands
 * (integrator); until then this stays in-fence.
 */
import { useEffect, useRef, useState } from "react";
import { claimVoice, type VoiceClaim } from "../../../game/audio/voice-channel.ts";
import type { LessonMedia } from "./media.ts";
import { WILDLIFE_NARRATION_TIMINGS } from "./narration-timings.ts";
import {
  FAST_FORWARD_SECONDS,
  paragraphStart,
  resumePosition,
  skipTarget,
  wordAtTime,
  type NarrationPositionPort,
} from "./narration-player.ts";

export interface NarrationParagraph {
  label: string;
  text: string;
}

function clock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function RecordedNarration({
  lessonId,
  paragraphs,
  label,
  media,
  positions,
  onUnavailable,
}: {
  lessonId: string;
  paragraphs: readonly NarrationParagraph[];
  label: string;
  media: LessonMedia;
  positions: NarrationPositionPort;
  onUnavailable: () => void;
}) {
  const timings = WILDLIFE_NARRATION_TIMINGS[lessonId] ?? [];
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(
    () => positions.loadNarrationPosition(lessonId) ?? 0,
  );
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const claimRef = useRef<VoiceClaim | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lastSavedRef = useRef(position);

  const save = (seconds: number) => {
    lastSavedRef.current = seconds;
    positions.saveNarrationPosition(lessonId, seconds);
  };

  const pause = () => {
    audioRef.current?.pause();
    if (audioRef.current) save(audioRef.current.currentTime);
    claimRef.current?.release();
    claimRef.current = null;
    setPlaying(false);
  };

  // Leaving the lesson saves the place and frees the channel.
  useEffect(
    () => () => {
      if (audioRef.current) save(audioRef.current.currentTime);
      claimRef.current?.release();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const playFrom = (seconds: number) => {
    // One source: taking the channel pauses the film preview
    // (or any other voice) before this starts.
    claimRef.current?.release();
    claimRef.current = claimVoice("wildlife-narration", pause, {
      userInitiated: true,
    });
    pendingSeekRef.current = seconds;
    setPosition(seconds);
    if (!open) {
      setOpen(true);
      return;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = seconds;
      pendingSeekRef.current = null;
      void audio.play().catch(onUnavailable);
    }
  };

  const toggle = () => {
    if (playing) {
      pause();
      return;
    }
    const audio = audioRef.current;
    const from =
      open && audio
        ? audio.currentTime
        : resumePosition(positions.loadNarrationPosition(lessonId), duration);
    playFrom(from);
  };

  const fastForward = () => {
    const audio = audioRef.current;
    const from = open && audio ? audio.currentTime : position;
    playFrom(skipTarget(from, duration));
  };

  const active = playing || position > 0 ? wordAtTime(timings, position) : null;
  const saved = resumePosition(position, duration);

  return (
    <div className="wl-narration">
      {paragraphs.map((paragraph, p) => {
        const words = timings[p]?.words;
        const isActive = active?.paragraph === p;
        return (
          <div
            key={paragraph.label}
            className={isActive ? "wl-para wl-para-active" : "wl-para"}
            aria-current={isActive ? "true" : undefined}
          >
            <p className="wl-narration-text">
              {words
                ? words.map((word, w) => (
                    <span
                      key={w}
                      className={
                        isActive && active.word === w
                          ? "wl-word wl-word-active"
                          : "wl-word"
                      }
                    >
                      {word.text}{" "}
                    </span>
                  ))
                : paragraph.text}
            </p>
            <button
              type="button"
              className="wl-btn wl-read-from"
              aria-label={`Read from here: ${paragraph.label} paragraph`}
              onClick={() => playFrom(paragraphStart(timings, p))}
            >
              ▶ Read from {paragraph.label}
            </button>
          </div>
        );
      })}
      <div className="wl-controls" role="group" aria-label="Narration controls">
        <button
          type="button"
          className="wl-btn"
          aria-label={playing ? `Pause ${label}` : `Play ${label}`}
          aria-pressed={playing}
          onClick={toggle}
        >
          {playing
            ? "⏸ Pause listening"
            : saved > 0
              ? `▶ Resume listening at ${clock(saved)}`
              : "🔊 Listen to this lesson"}
        </button>
        <button
          type="button"
          className="wl-btn"
          aria-label={`Fast forward ${FAST_FORWARD_SECONDS} seconds`}
          onClick={fastForward}
        >
          ⏩ Forward {FAST_FORWARD_SECONDS}s
        </button>
        {duration > 0 && (
          <span className="wl-note" aria-label="Listening position">
            {clock(position)} / {clock(duration)}
          </span>
        )}
      </div>
      {open && (
        <audio
          ref={audioRef}
          className="wl-audio"
          preload="none"
          src={media.narrationPath}
          aria-label={label}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            if (pendingSeekRef.current !== null) {
              e.currentTarget.currentTime = pendingSeekRef.current;
              pendingSeekRef.current = null;
            }
            void e.currentTarget.play().catch(onUnavailable);
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const now = e.currentTarget.currentTime;
            setPosition(now);
            if (Math.abs(now - lastSavedRef.current) >= 2) save(now);
          }}
          onEnded={() => {
            setPlaying(false);
            setPosition(0);
            save(0);
            claimRef.current?.release();
            claimRef.current = null;
          }}
          onError={onUnavailable}
        >
          <track
            kind="captions"
            src={media.captionsVtt}
            srcLang="en"
            label="English"
            default
          />
        </audio>
      )}
    </div>
  );
}
