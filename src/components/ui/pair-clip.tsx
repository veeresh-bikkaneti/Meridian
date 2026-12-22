/**
 * PairClip — one shared Holmes & Watson dialogue clip per moment
 * (owner accept-all 2026-12-22): transparent VP9-alpha + Opus
 * dialogue, played once and held on the final frame, never
 * looped. The exact spoken line is always visible DOM caption
 * text beside the clip. Clip dialogue replaces device TTS for
 * the moment: sound runs through claimVoice() (one voice), auto
 * sound only when the sound/read-aloud prefs allow it AND the
 * page has had a user gesture; otherwise muted + caption +
 * tap-to-hear (>=44px). Reduced motion, no VP9-alpha playback
 * (Safari), or Save-Data render the painted WebP pair + caption
 * and never load the clip. preload="none": only the needed
 * moment's clip is fetched, on play.
 */
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion.ts";
import {
  pairClaimAutoLine, type PairHostDeps, type PairMoment, type PairVoiceClaim,
} from "./pair-host-line.ts";
import {
  PAIR_CLIPS, pairClipAutoSound, pairClipEligible, pairClipMomentFor,
} from "./pair-clip-line.ts";
import "@/assets/detective.css";

const PAIR_CLIP_BASE = `${import.meta.env?.BASE_URL ?? "/"}assets/detective/`;

function connectionSaveData(): boolean {
  if (typeof navigator === "undefined") return false;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean };
  }).connection;
  return connection?.saveData === true;
}

function canPlayVp9Alpha(): boolean {
  if (typeof document === "undefined" || typeof document.createElement !== "function") return false;
  // VP9-in-WebM is the alpha carrier; engines without it (Safari)
  // answer "" and get the painted pair instead of a black box.
  return document.createElement("video")
    .canPlayType('video/webm; codecs="vp9, opus"') !== "";
}

export interface PairClipProps {
  deps: PairHostDeps;
  moment: PairMoment;
  /** Identity of this beat: a new key plays the clip once more;
   * the same key never auto-speaks twice (ending dedup). */
  playKey: string;
  /** Surface auto-speech switch (expedition questions: false). */
  autoSpeak?: boolean;
  /** Pair-session mute owned by the host. */
  muted?: boolean;
  /** Host degradation (summary static mode): painted pair only. */
  forcePainted?: boolean;
  onPlayingChange?: (playing: boolean) => void;
}

export function PairClip({
  deps, moment, playKey, autoSpeak = true, muted = false, forcePainted = false, onPlayingChange,
}: PairClipProps): ReactElement {
  const clipMoment = pairClipMomentFor(moment);
  const clip = PAIR_CLIPS[clipMoment];
  const reducedMotion = usePrefersReducedMotion();
  const [eligible] = useState(() => pairClipEligible({
    reducedMotion: typeof window !== "undefined"
      && typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    vp9Alpha: canPlayVp9Alpha(),
    saveData: connectionSaveData(),
  }));
  const showClip = eligible && !reducedMotion && !forcePainted;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const claimRef = useRef<PairVoiceClaim | null>(null);
  const playedKeyRef = useRef<string | null>(null);
  const [playing, setPlayingState] = useState(false);
  const onPlayingChangeRef = useRef(onPlayingChange);
  onPlayingChangeRef.current = onPlayingChange;
  const setPlaying = useCallback((next: boolean) => {
    setPlayingState(next);
    onPlayingChangeRef.current?.(next);
  }, []);

  const releaseClaim = useCallback(() => {
    claimRef.current?.release();
    claimRef.current = null;
  }, []);
  const stop = useCallback(() => {
    videoRef.current?.pause();
    releaseClaim();
    setPlaying(false);
  }, [releaseClaim, setPlaying]);

  const play = useCallback((userInitiated: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    const wantSound = userInitiated
      ? !muted
      : autoSpeak && pairClipAutoSound({
        soundOn: deps.isSoundEnabled(),
        prefAllowsAuto: deps.prefAllowsAuto(),
        muted,
        hasUserActivation: typeof navigator !== "undefined"
          && navigator.userActivation?.hasBeenActive === true,
        saveData: connectionSaveData(),
      }) && pairClaimAutoLine(`pair-clip:${playKey}`);
    // One voice: claim before unmuting; a denied claim stays muted.
    let audible = false;
    if (wantSound) {
      releaseClaim();
      const claim = deps.claimVoice("pair-clip", stop, { userInitiated });
      if (claim) {
        claimRef.current = claim;
        audible = true;
      }
    }
    video.muted = !audible;
    if (userInitiated) video.currentTime = 0;
    setPlaying(true);
    void video.play().catch(() => {
      // Autoplay-with-sound refused: fall back to muted motion.
      if (audible) {
        releaseClaim();
        video.muted = true;
        void video.play().catch(() => setPlaying(false));
      } else {
        setPlaying(false);
      }
    });
  }, [autoSpeak, deps, muted, playKey, releaseClaim, setPlaying, stop]);

  // Play once per beat key; the final frame holds (no loop).
  useEffect(() => {
    if (!showClip) return;
    const key = `${clipMoment}:${playKey}`;
    if (playedKeyRef.current === key) return;
    playedKeyRef.current = key;
    play(false);
  }, [showClip, clipMoment, playKey, play]);

  useEffect(() => stop, [stop]);
  // Host mute is a real stop control, mid-clip included.
  useEffect(() => { if (muted) stop(); }, [muted, stop]);

  return (
    <div
      className="pair-clip"
      data-testid="pair-clip"
      data-clip={clipMoment}
      data-playing={playing ? "true" : "false"}
    >
      <div className="pair-clip-stage">
        {showClip ? (
          <video
            key={`${clipMoment}:${playKey}`}
            ref={videoRef}
            className="pair-clip-video"
            src={`${PAIR_CLIP_BASE}${clip.file}`}
            preload="none"
            playsInline
            muted
            aria-label={`Holmes and Watson: ${clip.caption}`}
            onEnded={() => { releaseClaim(); setPlaying(false); }}
            onPause={() => { releaseClaim(); setPlaying(false); }}
            onError={() => { releaseClaim(); setPlaying(false); }}
          />
        ) : (
          <span className="pair-clip-painted" aria-hidden="true">
            <img className="pair-figure pair-figure-holmes" src={`${PAIR_CLIP_BASE}pair-holmes.webp`} alt="" draggable={false} />
            <img className="pair-figure pair-figure-watson" src={`${PAIR_CLIP_BASE}pair-watson.webp`} alt="" draggable={false} />
          </span>
        )}
      </div>
      <p className="pair-host-caption" data-testid="pair-clip-caption">{clip.caption}</p>
      {showClip ? (
        <button
          type="button"
          className="pair-host-hear"
          disabled={muted && !playing}
          aria-label={playing ? "Stop Holmes and Watson" : muted ? "Holmes and Watson are muted" : "Hear Holmes and Watson"}
          onClick={() => (playing ? stop() : play(true))}
        >
          {playing ? "Stop" : muted ? "Muted" : "Hear it"}
        </button>
      ) : null}
    </div>
  );
}
