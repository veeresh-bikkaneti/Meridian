/**
 * SoilFilmPlayer — lazy lesson-film player (one 75-90s film per
 * topic). Honest states only:
 * - pending (all seven today): storybook keyframe poster, chapter
 *   and pause-point plan, full transcript. No pretend film, no
 *   slideshow, no fake descriptor attached to the lesson.
 * - ready (filmSrc + captionsSrc supplied by the integrator once a
 *   true-motion file lands): native <video preload="none"> so
 *   nothing downloads until play, WebVTT captions on by default,
 *   chapter seek buttons, interactive pause points that stop the
 *   film once and wait for the learner, and playback speeds.
 * Reduced motion: poster + transcript, film never autoplays.
 * Parent lazy-loads this module; keep it out of the entry chunk.
 */
import { useEffect, useRef, useState } from "react";
import {
  SOIL_FILM_CHAPTERS, SOIL_FILM_KEYFRAME, SOIL_FILM_PAUSES, SOIL_FILM_SPEEDS,
  soilLessonFilm,
} from "../media/lesson-films.ts";
import { SOIL_PLATE_ASSETS } from "../film/SoilFilm.tsx";
import { soilFilmPreview, soilPreviewArticle, soilPreviewQualityNotes } from "../media/pilot-transcript.ts";

/** Public-media path under the app base (GitHub Pages subpath). */
const mediaUrl = (path: string): string =>
  `${import.meta.env.BASE_URL ?? "/"}${path.replace(/^\//, "")}`;

const btn = {
  minWidth: 44, minHeight: 44, borderRadius: 999, border: "2px solid #7c4a21",
  background: "#fff7e6", color: "#4a2c14", fontWeight: 700, cursor: "pointer",
  padding: "8px 14px",
} as const;

export function SoilFilmPlayer({ topicId, reduced, filmSrc, captionsSrc }: {
  topicId: string;
  reduced: boolean;
  /** Real motion file URL. Omit while pending — never a slideshow. */
  filmSrc?: string;
  /** WebVTT captions URL, required alongside filmSrc. */
  captionsSrc?: string;
}): React.ReactElement | null {
  const film = soilLessonFilm(topicId);
  const video = useRef<HTMLVideoElement | null>(null);
  const firedPauses = useRef<Set<number>>(new Set());
  const [pausedAt, setPausedAt] = useState<string | null>(null);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [clipIndex, setClipIndex] = useState(0);
  const pendingSeek = useRef<number | null>(null);
  const autoPlayNext = useRef(false);
  if (!film) return null;

  const poster = SOIL_PLATE_ASSETS[SOIL_FILM_KEYFRAME[film.topicId] ?? ""];
  const ready = Boolean(filmSrc && captionsSrc);
  const preview = ready ? null : soilFilmPreview(`soil:${film.topicId}`);
  const transcript = [film.hook, film.story, film.demo, film.recap];

  const pauses = preview ? preview.pauses : SOIL_FILM_PAUSES;
  const clips = preview && "clipSrcs" in preview.segment ? preview.segment.clipSrcs : null;
  const clipDurations = preview && "clipDurations" in preview.segment ? preview.segment.clipDurations : null;
  useEffect(() => { setClipIndex(0); }, [topicId]);
  useEffect(() => {
    const el = video.current;
    if (!el || !clips) return;
    // Captions choice survives clip changes on the one video element.
    const track = el.textTracks[0];
    if (track) track.mode = captionsOn ? "showing" : "hidden";
    // Lazy loading: never load() on first mount — that requests the
    // first clip despite preload="none". Only a learner action that
    // moves to another clip (chapter seek / clip ended) loads here;
    // pressing Play lets the browser fetch on demand.
    if (!autoPlayNext.current) return;
    autoPlayNext.current = false;
    el.load();
    el.playbackRate = speed;
    // A pending chapter seek waits for loadedmetadata (below):
    // setting currentTime synchronously after load() can be
    // dropped before the new clip's metadata exists, and playing
    // first would flash the clip start. No pending seek (clip
    // ended, next scene) plays straight away.
    if (pendingSeek.current === null) void el.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clipIndex, captionsOn]);
  const seek = (seconds: number) => {
    const el = video.current;
    if (!el) return;
    // A chapter jump skips earlier pause prompts and re-arms later
    // ones; otherwise Try It instantly pauses on a stale prompt.
    firedPauses.current = new Set(
      pauses.filter((p) => p.atSeconds <= seconds).map((p) => p.atSeconds),
    );
    if (clips && clipDurations) {
      // Derive from each clip's actual duration — pH scene 8 is
      // 15.1s among 8.1s clips, so index*uniform drifts chapters.
      let idx = clips.length - 1, start = 0;
      for (let i = 0; i < clipDurations.length; i++) {
        if (seconds < start + clipDurations[i]!) { idx = i; break; }
        start += clipDurations[i]!;
      }
      const within = Math.max(0, seconds - clipDurations.slice(0, idx).reduce((a, b) => a + b, 0));
      if (idx !== clipIndex) { pendingSeek.current = within; autoPlayNext.current = true; setClipIndex(idx); }
      else { el.currentTime = within; void el.play(); }
    } else { el.currentTime = seconds; void el.play(); }
    setPausedAt(null);
  };
  const onLoadedMetadata = () => {
    const el = video.current;
    if (!el || pendingSeek.current === null) return;
    el.currentTime = pendingSeek.current;
    pendingSeek.current = null;
    el.playbackRate = speed;
    void el.play();
  };
  const onEnded = () => {
    if (clips && clipIndex < clips.length - 1) { autoPlayNext.current = true; setClipIndex(clipIndex + 1); }
  };
  const onTimeUpdate = () => {
    const el = video.current;
    if (!el || el.paused) return;
    const globalTime = clips && clipDurations ? clipDurations.slice(0, clipIndex).reduce((a, b) => a + b, 0) + el.currentTime : el.currentTime;
    const hit = pauses.find(
      (p) => globalTime >= p.atSeconds && !firedPauses.current.has(p.atSeconds),
    );
    if (hit) {
      firedPauses.current.add(hit.atSeconds);
      el.pause();
      setPausedAt(hit.label);
    }
  };
  const resume = () => {
    setPausedAt(null);
    void video.current?.play();
  };
  const toggleCaptions = () => {
    const track = video.current?.textTracks[0];
    if (track) track.mode = captionsOn ? "hidden" : "showing";
    setCaptionsOn(!captionsOn);
  };
  const changeSpeed = (next: number) => {
    setSpeed(next);
    if (video.current) video.current.playbackRate = next;
  };

  return (
    <div aria-label={`Lesson film: ${film.title}`}
      style={{ background: "#451a03", color: "#fef3c7", borderRadius: 16, padding: 16 }}>
      <strong>🎬 {film.title}</strong>
      {ready ? (
        <>
          <video ref={video} controls preload="none" poster={poster}
            width={640} height={360} onTimeUpdate={onTimeUpdate}
            style={{ width: "100%", height: "auto", borderRadius: 12, display: "block", margin: "10px 0" }}>
            <source src={filmSrc} />
            <track kind="captions" src={captionsSrc} srcLang="en" label="English" default />
          </video>
          {pausedAt ? (
            <p role="status">⏸ {pausedAt}.{" "}
              <button type="button" style={btn} onClick={resume}>Keep watching</button>
            </p>
          ) : null}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} aria-label="Film chapters">
            {SOIL_FILM_CHAPTERS.map((chapter) => (
              <button key={chapter.label} type="button" style={btn}
                onClick={() => seek(chapter.startSeconds)}>{chapter.label}</button>
            ))}
            <button type="button" style={btn} aria-pressed={captionsOn} onClick={toggleCaptions}>
              Captions {captionsOn ? "on" : "off"}
            </button>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44 }}>
              Speed
              <select aria-label="Playback speed" value={speed} style={{ minHeight: 44 }}
                onChange={(e) => changeSpeed(Number(e.target.value))}>
                {SOIL_FILM_SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
              </select>
            </label>
          </div>
        </>
      ) : preview ? (
        <>
          <p><strong>Preview:</strong> {soilPreviewArticle(preview.segment.seconds)} {preview.segment.seconds}-second cut of this
            lesson film. It is real motion, still being checked — not the
            finished film yet. Captions are a draft and have not been
            ear-checked against the voices yet.</p>
          {soilPreviewQualityNotes(preview).map((note) => (
            <p key={note} role="status" data-testid="soil-film-quality-note">⚠️ {note}</p>
          ))}
          {/* One element per topic across clips: replacing it per clip
              dropped keyboard focus and reset captions every scene. */}
          <video key={topicId} ref={video} controls preload="none" poster={poster}
            width={640} height={360} data-testid="soil-film-preview" onTimeUpdate={onTimeUpdate} onEnded={onEnded} onLoadedMetadata={onLoadedMetadata}
            style={{ width: "100%", height: "auto", borderRadius: 12, display: "block", margin: "10px 0" }}>
            <source src={mediaUrl(clips ? clips[clipIndex]! : preview.segment.filmSrc)} />
            <track kind="captions" src={mediaUrl(clips && "clipCaptionsSrcs" in preview.segment ? preview.segment.clipCaptionsSrcs[clipIndex]! : preview.segment.captionsSrc)} srcLang="en" label="English" default />
          </video>
          {pausedAt ? (
            <p role="status">⏸ {pausedAt}.{" "}
              <button type="button" style={btn} onClick={resume}>Keep watching</button>
            </p>
          ) : null}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} aria-label="Film chapters">
            {preview.chapters.map((chapter) => (
              <button key={chapter.label} type="button" style={btn}
                onClick={() => seek(chapter.startSeconds)}>{chapter.label}</button>
            ))}
            <button type="button" style={btn} onClick={() => { const el = video.current; if (!el) return; if (el.paused) void el.play(); else el.pause(); }}>
              Play / pause film
            </button>
            <button type="button" style={btn} aria-pressed={captionsOn} onClick={toggleCaptions}>
              Captions {captionsOn ? "on" : "off"}
            </button>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44 }}>
              Speed
              <select aria-label="Playback speed" value={speed} style={{ minHeight: 44 }}
                onChange={(e) => changeSpeed(Number(e.target.value))}>
                {SOIL_FILM_SPEEDS.map((sp) => <option key={sp} value={sp}>{sp}×</option>)}
              </select>
            </label>
          </div>
        </>
      ) : (
        <>
          {poster ? (
            <img src={poster} width={640} height={360} loading="lazy"
              alt={`Storybook picture for ${film.title}`}
              style={{ width: "100%", height: "auto", borderRadius: 12, display: "block", margin: "10px 0" }} />
          ) : null}
          <p><strong>Lesson film coming soon.</strong> The animated film for
            this topic is still being made, so here is its story to read
            instead. No pretend film, promise.</p>
          <p>Chapters: {SOIL_FILM_CHAPTERS.map((c) => c.label).join(" → ")}.
            {" "}Pause and think: {SOIL_FILM_PAUSES.map((p) => p.label.toLowerCase()).join("; ")}.</p>
        </>
      )}
      {reduced ? <p>Reduced motion is on: nothing moves or plays by itself here.</p> : null}
      <details>
        <summary style={{ minHeight: 44 }}>Read the film transcript</summary>
        {preview
          ? preview.lines.map((line) => (
              <p key={line.text}><strong>{line.speaker}:</strong> {line.text}</p>
            ))
          : transcript.map((line) => <p key={line}>{line}</p>)}
      </details>
    </div>
  );
}
