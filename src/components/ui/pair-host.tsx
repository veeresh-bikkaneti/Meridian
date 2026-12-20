/**
 * PairHost — Holmes & Watson on surfaces without a detective host
 * (FW-09.10): flags, expeditions, review-misses (Home removed: owner clues-only ruling, no waiver; shelf greeting is the existing host).
 * Speaks the contextual catalogue (pair-scripts.ts) plus, on the
 * question moment, the question text exactly as shown — never the
 * answer (answer-blind: the host only ever receives shown text).
 *
 * Voice source, honestly: device speechSynthesis (generated on the
 * player's device, offline), NOT fixed recorded clips. Holmes and
 * Watson differ by pitch/rate only. GeoDetective/subject keep their existing recorded-clip voice;
 * capitals uses the flags host. No claim of a PairHost mount there.
 * One voice at a time via claimVoice(); auto lines wait their turn,
 * a tap on "Hear it" takes the channel. Caption always shows the
 * spoken words; mouth/body motion runs only while speaking, pulsed
 * by utterance boundary events (speechSynthesis exposes no audio
 * envelope to analyse). Reduced motion: stills (detective.css).
 * Motion cycles are finite (<5s, WCAG 2.2.2); figures remount on
 * moment/speaking change so a replayed line moves again.
 * In-flow block: never overlays clue/question text. No pipe, ever.
 */
import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import {
  PAIR_SCRIPTS,
  type PairMoment,
  type PairSurface,
} from "@/game/loop/detective/pair-scripts.ts";
import { claimVoice, type VoiceClaim } from "@/game/audio/voice-channel.ts";
import { isSoundEnabled } from "@/game/audio/sfx.ts";
import { isEnabled, loadFlags } from "@/lib/flags.ts";
import { getReadAloudPref, shouldAutoPlayReadAloud } from "@/game/age-profile/read-aloud-pref.ts";
import { HANDSHAKE_LAYOUT, HolmesRig, WatsonRig } from "./DetectivePair.tsx";
import { pairClaimAutoLine, pairConnectionAllowsAuto, pairDisplayMoment, pairMomentMotion, pairMomentPoses, PAIR_MOTION_BUDGET_MS, pairMotionWindowResets, pairShouldAutoSpeak, pairSpeechWatchdogMs, pairSpokenText, pairVoiceParams } from "./pair-host-line.ts";
import "@/game/loop/detective/detective.css";


export interface PairHostProps {
  surface: PairSurface;
  moment: PairMoment;
  /** Question text exactly as shown on screen; spoken after the
   * framing line on the question moment only. Never the answer. */
  questionText?: string;
  /** Re-speak when this changes (new round / new moment). */
  speakKey: string;
  /** Auto-speak on mount/moment change (default true). Expedition
   * questions pass false: tap-to-hear, no voice spam per place. */
  autoSpeak?: boolean;
  /** Open with the moment=open "Hey kids" walk-in greeting on mount
   * (default true). End-only mounts pass false. */
  greet?: boolean;
}

let pairMutedThisSession = false;
const PAIR_FILM_BASE = `${import.meta.env.BASE_URL}assets/detective/`;

export function PairHost({ surface, moment, questionText, speakKey, autoSpeak = true, greet = true }: PairHostProps): ReactElement | null {
  // Single moment state (fix round 3): greeting is the only local
  // state; the surface owns the real moment. A result moment
  // (correct/wrong/finished/unsolved) interrupts the greeting at
  // once — celebrate/cheer-up never waits behind "Hey kids", and
  // no stale greeting carries into the next round.
  const [greeted, setGreeted] = useState(!greet || (moment !== "question" && moment !== "open"));
  // Dark kill-switch (P0 cure): detectivePair off = PairHost never
  // mounts on any surface, zero behaviour change. Boot value after
  // the shared flags load, same pattern as SubjectDetectiveHost.
  const [pairOn, setPairOn] = useState(false);
  useEffect(() => {
    let active = true;
    loadFlags().then(() => { if (active) setPairOn(isEnabled("detectivePair")); });
    return () => { active = false; };
  }, []);
  // Muted start honoured across mounts/surfaces this session
  // (review cure; global sound toggle persists separately).
  const [muted, setMutedState] = useState(pairMutedThisSession);
  const setMuted = (next: boolean) => {
    pairMutedThisSession = next;
    setMutedState(next);
  };
  const autoBeatsRef = useRef(0);
  // Continuous-motion budget (WCAG 2.2.2): one 4.8s window covers
  // greeting -> question and speaking remounts; mute stills at once.
  const [motionLive, setMotionLive] = useState(true);
  const motionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetMotionWindow = useCallback(() => {
    setMotionLive(true);
    if (motionTimerRef.current) clearTimeout(motionTimerRef.current);
    motionTimerRef.current = setTimeout(() => setMotionLive(false), PAIR_MOTION_BUDGET_MS);
  }, []);
  useEffect(() => {
    resetMotionWindow();
    return () => { if (motionTimerRef.current) clearTimeout(motionTimerRef.current); };
  }, [resetMotionWindow]);
  useEffect(() => {
    if (moment !== "question" && moment !== "open") setGreeted(true);
  }, [moment]);
  useEffect(() => {
    if (greeted) return;
    const t = setTimeout(() => setGreeted(true), 2600);
    return () => clearTimeout(t);
  }, [greeted]);
  const displayMoment = pairDisplayMoment(greeted, moment);
  const line = PAIR_SCRIPTS[surface][displayMoment];
  const poses = pairMomentPoses(displayMoment);
  const motion = pairMomentMotion(displayMoment);
  const spoken = pairSpokenText(surface, displayMoment, questionText);
  const [speaking, setSpeaking] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);
  const [mouthPulse, setMouthPulse] = useState(0);
  const claimRef = useRef<VoiceClaim | null>(null);
  const filmClaimRef = useRef<VoiceClaim | null>(null);
  const watchBtnRef = useRef<HTMLButtonElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  // Latest moment for the stable closeFilm: making closeFilm depend
  // on displayMoment would re-run the modal effect on a flip under
  // the open film (inert churn + focus reset to Close).
  const displayMomentRef = useRef(displayMoment);
  displayMomentRef.current = displayMoment;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const inertedRef = useRef<HTMLElement[]>([]);
  const closeFilm = useCallback(() => {
    videoRef.current?.pause();
    // Un-inert before focusing Watch: it sits in an inerted subtree
    // while the film is open, and focusing an inert element is a
    // no-op (focus would drop to body). Effect cleanup runs only
    // after re-render, too late for a synchronous focus() here.
    for (const el of inertedRef.current) el.removeAttribute("inert");
    inertedRef.current = [];
    setFilmOpen(false);
    // Close-after-flip (edge P1.1): at the question moment Watch
    // unmounts on this re-render (question && !filmOpen), so
    // focusing it drops focus to body one frame later (WCAG
    // 2.4.3). Focus the host region instead: it always survives,
    // unlike Hear, which is disabled while muted. Otherwise
    // return focus to the Watch trigger as before.
    (displayMomentRef.current === "question" ? hostRef : watchBtnRef).current?.focus();
  }, []);
  // Real modal behaviour (edge P1): focus in, Tab trapped, Escape closes.
  useEffect(() => {
    if (!filmOpen) return;
    overlayRef.current?.querySelector<HTMLElement>("button")?.focus();
    // True modal: background inert while film open (aria-modal claim).
    const inerted: HTMLElement[] = inertedRef.current;
    for (let node: HTMLElement | null = overlayRef.current; node && node !== document.body; node = node.parentElement) {
      for (const sib of node.parentElement?.children ?? []) {
        if (sib !== node && sib instanceof HTMLElement && !sib.hasAttribute("inert")) {
          sib.setAttribute("inert", ""); inerted.push(sib);
        }
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); closeFilm(); return; }
      if (e.key !== "Tab" || !overlayRef.current) return;
      const els = [...overlayRef.current.querySelectorAll<HTMLElement>("button, summary")];
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => { document.removeEventListener("keydown", onKey, true); for (const el of inerted) el.removeAttribute("inert"); inertedRef.current = []; };
  }, [filmOpen, closeFilm]);
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    // One-voice cure: only cancel speech we actually hold a claim
    // for — cleanup must never kill legitimate read-aloud.
    if (!claimRef.current) return;
    tokenRef.current += 1; // settle synchronously before cancel()
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    claimRef.current.release();
    claimRef.current = null;
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (userInitiated: boolean) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      if (userInitiated) resetMotionWindow();
      if (!isSoundEnabled() || pairMutedThisSession) return;
      const synth = window.speechSynthesis;
      const claim = claimVoice("pair-host", stop, { userInitiated });
      if (!claim) return; // someone else is speaking; caption still shows
      claimRef.current = claim;
      const token = ++tokenRef.current;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(spoken);
      const params = pairVoiceParams(line.who);
      utter.pitch = params.pitch;
      utter.rate = params.rate;
      const watchdog = setTimeout(() => end(), pairSpeechWatchdogMs(spoken));
      const end = () => {
        if (tokenRef.current !== token) return; // stale utterance
        clearTimeout(watchdog);
        claim.release();
        if (claimRef.current === claim) claimRef.current = null;
        setSpeaking(false);
      };
      utter.onstart = () => {
        if (tokenRef.current === token) setSpeaking(true);
      };
      utter.onboundary = () => {
        if (tokenRef.current === token) setMouthPulse((p) => p + 1);
      };
      utter.onend = end;
      utter.onerror = end;
      setSpeaking(true);
      synth.speak(utter);
    },
    [line.who, spoken, stop, resetMotionWindow],
  );

  useEffect(() => {
    // No auto-speak behind the inert film modal (edge P2): the
    // beat is not claimed while the film is open, so it speaks
    // audibly on close instead of burning its dedup unheard.
    if (!pairOn || filmOpen) return;
    const connection = typeof navigator !== "undefined"
      ? (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
      : undefined;
    const gate = {
      prefAllowsAuto: shouldAutoPlayReadAloud(getReadAloudPref(), true, isSoundEnabled()),
      soundOn: isSoundEnabled(),
      muted,
      connectionAllowsAuto: pairConnectionAllowsAuto(connection),
      autoBeatsUsed: autoBeatsRef.current,
    };
    // Ending dedup ignores speakKey: reveal/results flips re-key the
    // same ending line and must not speak it twice.
    const dedupKey = displayMoment === "finished" || displayMoment === "unsolved"
      ? `${surface}:${displayMoment}:${spoken}`
      : `${surface}:${displayMoment}:${speakKey}:${spoken}`;
    if (pairShouldAutoSpeak(autoSpeak, displayMoment, gate)
      && pairClaimAutoLine(dedupKey)) {
      autoBeatsRef.current += 1;
      speak(false);
    }
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speakKey, surface, displayMoment, pairOn, muted, filmOpen]);

  const prevBeatRef = useRef({ moment: displayMoment, speakKey });
  useEffect(() => {
    const prev = prevBeatRef.current;
    prevBeatRef.current = { moment: displayMoment, speakKey };
    if (prev.speakKey !== speakKey || pairMotionWindowResets(prev.moment, displayMoment)) {
      resetMotionWindow();
    }
  }, [displayMoment, speakKey, resetMotionWindow]);
  const finished = displayMoment === "finished";
  if (!pairOn) return null;
  return (
    <div
      ref={hostRef}
      role="group"
      tabIndex={-1}
      aria-label="Holmes and Watson"
      className={`pair-host pair-host-${displayMoment}${muted || filmOpen || !motionLive ? " pair-host-still" : ""}`}
      data-testid="pair-host"
      data-surface={surface}
      data-moment={displayMoment}
      data-speaking={speaking ? line.who : ""}
      data-motion-live={motionLive && !muted && !filmOpen ? "true" : "false"}
    >
      {/* Replay key on the rigs, not this wrapper: keying an
          ancestor remounts the figure buttons and drops keyboard
          focus to body on speaking/moment change (opera P2). */}
      <div className="pair-host-figures">
        <button type="button" className="pair-host-figure-btn" aria-label={muted ? "Unmute Holmes and Watson" : "Mute Holmes and Watson"} aria-pressed={muted} onClick={() => { if (!muted) stop(); else resetMotionWindow(); setMuted(!muted); }}>
        <HolmesRig key={`${displayMoment}-${speaking}`}
          pose={poses.holmes}
          facing="right"
          speaking={speaking && line.who === "holmes"}
          mouthPulse={mouthPulse}
          motion={motion}
        />
        </button>
        <button type="button" className="pair-host-figure-btn" aria-label={muted ? "Watson is muted" : "Hear Watson say it again"} disabled={muted} onClick={() => speak(true)}>
        <span
          style={
            finished
              ? {
                  display: "inline-block",
                  transform: `translate(${HANDSHAKE_LAYOUT.watsonOffsetPx.x}px, ${HANDSHAKE_LAYOUT.watsonOffsetPx.y}px)`,
                }
              : undefined
          }
        >
          <WatsonRig key={`${displayMoment}-${speaking}`}
            pose={poses.watson}
            facing="left"
            speaking={speaking && line.who === "watson"}
            mouthPulse={mouthPulse}
            motion={motion}
          />
        </span>
        </button>
      </div>
      {/* Caption is visible text only: the surface announcer is the ONE
          live region (review cure — no double announcement). */}
      <p className="pair-host-caption">
        <strong>{line.who === "holmes" ? "Holmes" : "Watson"}:</strong> {spoken}
      </p>
      {/* Watch + overlay stay mounted while the film is open, even
          if the moment flips to question underneath: unmounting
          either would strand the inert background and drop focus
          to body with only Escape as recovery (edge P1.2). */}
      {displayMoment !== "question" || filmOpen ? (
        <button ref={watchBtnRef} type="button" className="pair-host-hear" aria-expanded={filmOpen} onClick={() => { if (filmOpen) closeFilm(); else { stop(); setFilmOpen(true); } }}>
          {filmOpen ? "Hide film" : "Watch Holmes & Watson"}
        </button>
      ) : null}
      {filmOpen ? (
        <div ref={overlayRef} className="pair-film-overlay" role="dialog" aria-modal="true" aria-label="Holmes and Watson film">
          <button type="button" className="pair-host-hear" onClick={closeFilm}>Close film</button>
          {/* tabIndex -1: native-controls shadow DOM swallows keydown
              (not composed), so Tabbing into the controls strands
              Escape — the dialog could not be closed by keyboard
              (edge P1.1, executed proof). Controls stay pointer/touch
              operable; keyboard play/pause is the button below. */}
          <video ref={videoRef} className="pair-host-film" controls tabIndex={-1} playsInline preload="none" muted={muted || !isSoundEnabled()} poster={`${PAIR_FILM_BASE}pair-film-poster.jpg`} aria-label="Holmes and Watson complete motion film with spoken question, celebrate and cheer-up" onPlay={(e) => { setFilmPlaying(true); stop(); if (muted || !isSoundEnabled()) { e.currentTarget.muted = true; return; } const claim = claimVoice("pair-film", () => e.currentTarget.pause(), { userInitiated: true }); if (!claim) { e.currentTarget.muted = true; return; } filmClaimRef.current = claim; }} onPause={() => { setFilmPlaying(false); filmClaimRef.current?.release(); filmClaimRef.current = null; }} onEnded={() => { setFilmPlaying(false); filmClaimRef.current?.release(); filmClaimRef.current = null; }} onVolumeChange={(e) => { const v = e.currentTarget; if (!v.muted && (muted || !isSoundEnabled() || !filmClaimRef.current)) v.muted = true; }}>
            <source src={`${PAIR_FILM_BASE}pair-film.mp4`} type="video/mp4" />
            <track kind="captions" src={`${PAIR_FILM_BASE}pair-film.vtt`} srcLang="en" label="English" default />
          </video>
          <button type="button" className="pair-host-hear" onClick={() => { const v = videoRef.current; if (!v) return; if (v.paused) void v.play(); else v.pause(); }}>{filmPlaying ? "Pause film" : "Play film"}</button>
          <details className="pair-film-transcript"><summary>Film transcript</summary><p>Holmes and Watson sit on a bench with mugs, set the mugs down, stand, walk, and shake hands. Holmes: Hey kids! Which country has this flag? [Music plays; they jump, high-five, and clap.] Watson: Brilliant work! Holmes: Good try — let&apos;s look at the clues together.</p></details>
        </div>
      ) : null}
      <button
        type="button"
        className="pair-host-hear"
        disabled={muted && !speaking}
        onClick={() => (speaking ? stop() : speak(true))}
        aria-label={speaking ? "Stop Holmes and Watson" : muted ? "Holmes and Watson are muted" : "Hear Holmes and Watson"}
      >
        {speaking ? "Stop" : muted ? "Muted" : "Hear it"}
      </button>
    </div>
  );
}
