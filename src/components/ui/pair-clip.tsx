/**
 * PairClip — one shared Holmes & Watson dialogue clip per moment
 * (owner accept-all 2026-12-22): transparent VP9-alpha + Opus
 * dialogue, played once and held on the final frame, never
 * looped. The exact spoken line is always visible DOM caption
 * text beside the clip. Clip dialogue replaces device TTS for
 * the moment: sound runs through claimVoice() (one voice), auto
 * sound only when the sound/read-aloud prefs allow it AND the
 * page has had a user gesture; otherwise muted + caption +
 * tap-to-hear (>=44px). Tap-to-hear never overrides the global
 * sound toggle or the pair session mute. The clip runs 6-7s,
 * so the Stop control shown while it plays is the WCAG 2.2.2
 * pause/stop mechanism (no separate motion budget). Reduced
 * motion, no VP9-alpha playback (Safari), or Save-Data render
 * the painted WebP pair + caption and never load the clip.
 * preload="none": only the needed moment's clip is fetched,
 * on play.
 */
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion.ts";
import type {
  PairHostDeps, PairMoment, PairVoiceClaim,
} from "./pair-host-line.ts";
import {
  PAIR_CLIPS, pairClipAutoSound, pairClipClaimAutoPlay,
  pairClipEligible, pairClipEngineAllowsAlpha, pairClipMomentFor,
  pairClipTapSound,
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
  // VP9-in-WebM is the alpha carrier; engines without it answer
  // "" and get the painted pair. Safari/WebKit may claim VP9 yet
  // drop alpha (dark box), so the engine guard runs first.
  if (typeof navigator !== "undefined"
    && !pairClipEngineAllowsAlpha(navigator.userAgent ?? "")) return false;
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
  /** Film overlay open: pause now and defer the beat unburned
   * until it closes, instead of playing muted behind the film. */
  deferred?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** Clip reached its natural end (host advances the greet beat). */
  onEnded?: () => void;
  /** Clip stopped before its end — Stop tap, error, hidden tab,
   * mute/sound-off, another voice — so the host advances the
   * greet beat at once instead of waiting out the greet cap.
   * Film deferral and unmount do not fire it: that beat resumes. */
  onStopped?: () => void;
  /** Reports clip vs painted mode (host hides Mute when painted). */
  onShowClipChange?: (showClip: boolean) => void;
}

export function PairClip({
  deps, moment, playKey, autoSpeak = true, muted = false,
  forcePainted = false, deferred = false, onPlayingChange, onShowClipChange,
  onEnded, onStopped,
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
  const resumeRef = useRef(false);
  // Generation guard (Stop-resurrect cure): every play/stop bumps
  // it synchronously, so a play() promise that settles after Stop
  // (or after a newer play) can never restart the clip or flip
  // the playing state of the generation that replaced it.
  const generationRef = useRef(0);
  const playingRef = useRef(false);
  const [playing, setPlayingState] = useState(false);
  // Beat shown as the painted pair instead of the clip: a
  // remount whose autoplay was already claimed (strip Hide/Show)
  // or a muted mount. Never a blank preload="none" video; Hear
  // (or unmute, for a beat not yet claimed) swaps the clip in.
  const [stillKey, setStillKey] = useState<string | null>(null);
  const pendingPlayRef = useRef<boolean | null>(null);
  const [soundOn, setSoundOn] = useState(() => deps.isSoundEnabled());
  const onPlayingChangeRef = useRef(onPlayingChange);
  onPlayingChangeRef.current = onPlayingChange;
  const onStoppedRef = useRef(onStopped);
  onStoppedRef.current = onStopped;
  const setPlaying = useCallback((next: boolean) => {
    playingRef.current = next;
    setPlayingState(next);
    onPlayingChangeRef.current?.(next);
  }, []);

  const releaseClaim = useCallback(() => {
    claimRef.current?.release();
    claimRef.current = null;
  }, []);
  const stop = useCallback(() => {
    // Settle the guard FIRST, synchronously: a pending play()
    // rejection (AbortError from this pause, or a late autoplay
    // refusal) then reads as stale and cannot resurrect motion.
    generationRef.current += 1;
    videoRef.current?.pause();
    releaseClaim();
    setPlaying(false);
  }, [releaseClaim, setPlaying]);
  const stopAndNotify = useCallback(() => {
    stop();
    onStoppedRef.current?.();
  }, [stop]);

  // Global sound toggle: label/state follow it live, and turning
  // sound off stops an audible clip in the same event.
  useEffect(() => deps.onSoundChanged((on) => {
    setSoundOn(on);
    if (!on && videoRef.current && !videoRef.current.muted) stopAndNotify();
  }), [deps, stopAndNotify]);

  useEffect(() => { onShowClipChange?.(showClip); }, [showClip, onShowClipChange]);

  const play = useCallback((userInitiated: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    const generation = ++generationRef.current;
    const wantSound = userInitiated
      ? pairClipTapSound({ muted, soundOn: deps.isSoundEnabled() })
      : autoSpeak && pairClipAutoSound({
        soundOn: deps.isSoundEnabled(),
        prefAllowsAuto: deps.prefAllowsAuto(),
        muted,
        hasUserActivation: typeof navigator !== "undefined"
          && navigator.userActivation?.hasBeenActive === true,
        saveData: connectionSaveData(),
      });
    // One voice: claim before unmuting; a denied claim stays muted.
    let audible = false;
    if (wantSound) {
      releaseClaim();
      const claim = deps.claimVoice("pair-clip", stopAndNotify, { userInitiated });
      if (claim) {
        claimRef.current = claim;
        audible = true;
      }
    }
    video.muted = !audible;
    if (userInitiated) video.currentTime = 0;
    setPlaying(true);
    void video.play().catch((error: unknown) => {
      // Stale generation (Stop or a newer play won): do nothing.
      if (generation !== generationRef.current) return;
      // Only an autoplay-with-sound refusal falls back to muted
      // motion; any other failure stops honestly.
      const refused = error instanceof Error && error.name === "NotAllowedError";
      if (audible && refused) {
        releaseClaim();
        video.muted = true;
        void video.play().catch(() => {
          if (generation === generationRef.current) {
            setPlaying(false);
            onStoppedRef.current?.();
          }
        });
      } else {
        releaseClaim();
        setPlaying(false);
        onStoppedRef.current?.();
      }
    });
  }, [autoSpeak, deps, muted, playKey, releaseClaim, setPlaying, stopAndNotify]);

  // Play once per beat key; the final frame holds (no loop).
  // While deferred (film open) the beat is neither played nor
  // burned: it plays when the film closes. A clip caught
  // mid-play by the film pauses and resumes from its position.
  useEffect(() => {
    if (!showClip) {
      // Reduced-motion / forced-painted flip mid-clip: the video
      // unmounts, so stop explicitly or the voice claim and
      // playing state strand with no element left to end them.
      if (playingRef.current) stop();
      return;
    }
    const key = `${clipMoment}:${playKey}`;
    if (deferred) {
      if (playingRef.current && playedKeyRef.current === key) {
        playedKeyRef.current = null;
        resumeRef.current = true;
      }
      stop();
      return;
    }
    if (playedKeyRef.current === key) return;
    playedKeyRef.current = key;
    if (muted) {
      // Muted mount never starts: painted pair + caption, greet
      // beat advances at once. Autoplay stays unclaimed, so
      // unmute can still play this beat (effect below).
      setStillKey(key);
      onStoppedRef.current?.();
      return;
    }
    // Session claim: remount with the same beat key (strip
    // re-expand) never auto-replays; film-defer resume bypasses.
    // A claimed remount shows the painted pair until Hear it,
    // never an empty preload="none" box beside the caption.
    const firstPlay = pairClipClaimAutoPlay(key);
    if (!firstPlay && !resumeRef.current) {
      setStillKey(key);
      onStoppedRef.current?.();
      return;
    }
    resumeRef.current = false;
    setStillKey(null);
    play(false);
  }, [showClip, deferred, muted, clipMoment, playKey, play, stop]);
  // Unmute plays a muted beat that autoplay never claimed; a
  // claimed remount stays painted until Hear it.
  useEffect(() => {
    if (muted || deferred || !showClip) return;
    const key = `${clipMoment}:${playKey}`;
    if (stillKey !== key) return;
    if (!pairClipClaimAutoPlay(key)) return;
    pendingPlayRef.current = false;
    setStillKey(null);
  }, [muted, deferred, showClip, stillKey, clipMoment, playKey]);
  // Hear/unmute from the painted still: the video mounts on the
  // stillKey clear, then this effect plays it (ref is set).
  useEffect(() => {
    if (stillKey !== null || pendingPlayRef.current === null) return;
    const userInitiated = pendingPlayRef.current;
    pendingPlayRef.current = null;
    play(userInitiated);
  }, [stillKey, play]);

  useEffect(() => stop, [stop]);
  // Hidden tab: stop and release the claim; no auto-resume on
  // return (caption + Hear it remain, beat not replayed).
  useEffect(() => {
    if (typeof document === "undefined"
      || typeof document.addEventListener !== "function") return;
    const onVisibility = () => { if (document.hidden) stopAndNotify(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [stopAndNotify]);
  // Host mute is a real stop control, mid-clip included. A
  // muted mount is handled in the autoplay effect (painted,
  // never started), so only a playing clip stops here.
  useEffect(() => {
    if (muted && playingRef.current) stopAndNotify();
  }, [muted, stopAndNotify]);

  const hearBlocked = muted || !soundOn;
  return (
    <div
      className="pair-clip"
      data-testid="pair-clip"
      data-clip={clipMoment}
      data-playing={playing ? "true" : "false"}
    >
      <div className="pair-clip-stage">
        {showClip && stillKey !== `${clipMoment}:${playKey}` ? (
          <video
            key={`${clipMoment}:${playKey}`}
            ref={(el) => { if (el) videoRef.current = el; }}
            className="pair-clip-video"
            src={`${PAIR_CLIP_BASE}${clip.file}`}
            preload="none"
            playsInline
            muted
            aria-label={`Holmes and Watson: ${clip.caption}`}
            onEnded={() => { releaseClaim(); setPlaying(false); onEnded?.(); }}
            onPause={() => { if (videoRef.current && !videoRef.current.paused) return; releaseClaim(); setPlaying(false); }}
            onError={() => { releaseClaim(); setPlaying(false); onStoppedRef.current?.(); }}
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
          disabled={hearBlocked && !playing}
          aria-label={playing
            ? "Stop Holmes and Watson"
            : muted
              ? "Holmes and Watson are muted"
              : !soundOn
                ? "Sound is off, so Holmes and Watson cannot be heard"
                : "Hear Holmes and Watson"}
          onClick={() => {
            if (playing) { stopAndNotify(); return; }
            if (stillKey !== null) {
              pendingPlayRef.current = true;
              setStillKey(null);
              return;
            }
            play(true);
          }}
        >
          {playing ? "Stop" : muted ? "Muted" : !soundOn ? "Sound off" : "Hear it"}
        </button>
      ) : null}
    </div>
  );
}
