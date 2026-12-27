/**
 * Lesson film player — one job: playback. Lazy same-origin media,
 * nothing loads before the learner opens it, captions on by
 * default, chapters, two unscored pauses, speeds, transcript and
 * a reduced-motion storyboard. When no true-motion film exists
 * yet, the slot says so honestly and falls back to the lesson.
 */
import { useRef, useState } from "react";
import "./lesson-film.css";

export interface LessonFilm {
  src: string;
  captionsVtt: string;
  transcript: string;
  durationSec: number;
  posterAlt: string;
}

const CHAPTERS = [
  { id: "wonder", label: "Wonder", icon: "🔍", at: 0 },
  { id: "discover", label: "Discover", icon: "🧪", at: 0.35 },
  { id: "try-it", label: "Try It", icon: "✋", at: 0.75 },
] as const;
const PAUSES = [
  { at: 0.45, prompt: "Pause and predict: what do you think happens next?" },
  { at: 0.85, prompt: "Pause and identify: which clue did Dr. Mara just use?" },
] as const;
const SPEEDS = [0.75, 1, 1.25] as const;

export function LessonFilmPlayer(props: {
  film: LessonFilm | null;
  title: string;
  reduced: boolean;
  onPlayStart?: () => void;
}): React.ReactElement {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [opened, setOpened] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [pausePrompt, setPausePrompt] = useState<string | null>(null);
  const [shownPauses, setShownPauses] = useState<ReadonlySet<number>>(new Set());

  if (!props.film) {
    return (
      <section className="ww-lesson-film ww-lesson-film-empty" aria-label={`${props.title} film`}>
        <p className="ww-lesson-film-badge">🎬 Film coming soon</p>
        <p>
          Kai and Dr. Mara are still filming this adventure. Read the
          illustrated lesson below — it teaches everything the film will.
        </p>
      </section>
    );
  }
  const film = props.film;

  if (props.reduced) {
    return (
      <section className="ww-lesson-film" aria-label={`${props.title} storyboard`}>
        <p className="ww-lesson-film-badge">🖼️ Storyboard</p>
        <ol>
          {CHAPTERS.map((c) => <li key={c.id}>{c.icon} {c.label}</li>)}
        </ol>
        <p>{film.transcript}</p>
      </section>
    );
  }

  const seek = (fraction: number) => {
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration)) video.currentTime = fraction * video.duration;
  };

  return (
    <section className="ww-lesson-film" aria-label={`${props.title} film`}>
      {!opened ? (
        <button type="button" className="ww-lesson-btn" onClick={() => setOpened(true)}>
          ▶ Watch the film: {props.title}
        </button>
      ) : (
        <>
          <video
            ref={videoRef}
            controls
            preload="none"
            playsInline
            aria-label={film.posterAlt}
            onPlay={() => props.onPlayStart?.()}
            onTimeUpdate={() => {
              const video = videoRef.current;
              if (!video || !Number.isFinite(video.duration) || video.duration === 0) return;
              const fraction = video.currentTime / video.duration;
              PAUSES.forEach((pause, i) => {
                if (fraction >= pause.at && !shownPauses.has(i)) {
                  video.pause();
                  setShownPauses(new Set([...shownPauses, i]));
                  setPausePrompt(pause.prompt);
                }
              });
            }}
          >
            <source src={film.src} />
            <track kind="captions" src={film.captionsVtt} srcLang="en" label="English" default={captionsOn} />
          </video>
          {pausePrompt ? (
            <div className="ww-lesson-pause" role="status">
              <p>{pausePrompt}</p>
              <button type="button" className="ww-lesson-btn" onClick={() => {
                setPausePrompt(null);
                void videoRef.current?.play();
              }}>Keep watching</button>
            </div>
          ) : null}
          <div className="ww-lesson-controls">
            {CHAPTERS.map((c) => (
              <button key={c.id} type="button" className="ww-lesson-btn"
                aria-label={`Chapter ${c.label}`} onClick={() => seek(c.at)}>
                {c.icon} {c.label}
              </button>
            ))}
            <button type="button" className="ww-lesson-btn" aria-pressed={captionsOn}
              onClick={() => setCaptionsOn(!captionsOn)}>
              Captions {captionsOn ? "on" : "off"}
            </button>
            {SPEEDS.map((s) => (
              <button key={s} type="button" className="ww-lesson-btn" aria-pressed={speed === s}
                onClick={() => { setSpeed(s); if (videoRef.current) videoRef.current.playbackRate = s; }}>
                {s}×
              </button>
            ))}
            <button type="button" className="ww-lesson-btn" onClick={() => seek(0)}>↺ Replay</button>
          </div>
          <details>
            <summary>Transcript</summary>
            <p>{film.transcript}</p>
          </details>
        </>
      )}
    </section>
  );
}
