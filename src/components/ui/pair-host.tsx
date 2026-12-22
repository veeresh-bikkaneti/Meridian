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
import { isEnabled, loadFlags } from "@/lib/flags.ts";
import { pairClaimAutoLine, pairConnectionAllowsAuto, pairDisplayMoment, PAIR_MOTION_BUDGET_MS, pairMotionWindowResets, pairShouldAutoSpeak, pairSpeechWatchdogMs, pairSpokenText, pairVoiceParams, type PairHostDeps, type PairMoment, type PairSurface, type PairVoiceClaim } from "./pair-host-line.ts";
import "@/game/loop/detective/detective.css";


export interface PairHostProps {
  /** Game-domain services wired by the mounting screen. */
  deps: PairHostDeps;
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

export function PairHost({ deps, surface, moment, questionText, speakKey, autoSpeak = true, greet = true }: PairHostProps): ReactElement | null {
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
  const line = deps.scripts[surface][displayMoment];
  const spoken = pairSpokenText(deps.scripts, surface, displayMoment, questionText);
  const [speaking, setSpeaking] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);
  // Film-local sound (cure13): snapshotted at open from the pair
  // session mute / app sound toggle; the in-dialog Film sound
  // toggle then owns it and flips neither global pref.
  const [filmAudible, setFilmAudible] = useState(false);
  // Ear-check cure (Liz FAIL 2026-12-20, council/architect C):
  // pair-muted is character-local session state, so Watch+Play is
  // newer intent for this film and first Play unmutes film-locally.
  // App sound off is app-wide intent Play must respect; the label
  // then says "Film sound: off" in words, not only an icon.
  const filmAutoUnmuteRef = useRef(false);
  const [seekPercent, setSeekPercent] = useState(0);
  const [filmElapsedSec, setFilmElapsedSec] = useState(0);
  const [filmDurationSec, setFilmDurationSec] = useState(0);
  const [mouthPulse, setMouthPulse] = useState(0);
  const claimRef = useRef<PairVoiceClaim | null>(null);
  const filmClaimRef = useRef<PairVoiceClaim | null>(null);
  const watchBtnRef = useRef<HTMLButtonElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  // Latest moment for the stable closeFilm: making closeFilm depend
  // on displayMoment would re-run the modal effect on a flip under
  // the open film (inert churn + focus reset to Close).
  const displayMomentRef = useRef(displayMoment);
  displayMomentRef.current = displayMoment;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playBtnRef = useRef<HTMLButtonElement | null>(null);
  const seekRef = useRef<HTMLInputElement | null>(null);
  // The video element unmounts on close; keep the position so a
  // reopen resumes paused where the player left off.
  const filmPositionRef = useRef(0);
  const scrubbingRef = useRef(false);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const inertedRef = useRef<HTMLElement[]>([]);
  // Focus restore if the host unmounts while the film is open:
  // remember where focus was before Watch opened the modal.
  const preFilmFocusRef = useRef<HTMLElement | null>(null);
  // Host element captured while mounted: refs are detached before
  // passive cleanups run on unmount, so hostRef.current is null in
  // the unmount-while-open cleanup below.
  const hostElRef = useRef<HTMLDivElement | null>(null);
  const hostCallbackRef = useCallback((el: HTMLDivElement | null) => {
    hostRef.current = el;
    if (el) hostElRef.current = el;
  }, []);
  const filmOpenRef = useRef(false);
  filmOpenRef.current = filmOpen;
  const closeFilm = useCallback(() => {
    if (videoRef.current) filmPositionRef.current = videoRef.current.currentTime;
    videoRef.current?.pause();
    filmClaimRef.current?.release();
    filmClaimRef.current = null;
    filmAutoUnmuteRef.current = false;
    // No stale playing label on reopen (opera P1.4).
    setFilmPlaying(false);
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
    // Initial focus is Play film, not Close (opera P2).
    playBtnRef.current?.focus();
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
      const els = [...overlayRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), summary, input:not([disabled])")];
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      // Pointer entry (backdrop/video click) leaves focus outside
      // the trap set: Tab pulls to the first control, Shift+Tab to
      // the last, instead of stranding focus (opera P1.1).
      if (!els.some((el) => el === document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    // Un-inert is owned by closeFilm (close) and the
    // unmount-while-open cleanup (unmount), not here: this
    // cleanup also runs on unmount, before focus restore, and
    // would mask a broken unmount un-inert.
    return () => { document.removeEventListener("keydown", onKey, true); };
  }, [filmOpen, closeFilm]);
  // Unmount-while-open: never strand focus in a removed subtree
  // or leave the background inert. Restore focus to the element
  // that had it before the film opened (when it still exists
  // outside this host); releasing claims keeps one-voice honest.
  useEffect(() => () => {
    if (!filmOpenRef.current) return;
    for (const el of inertedRef.current) el.removeAttribute("inert");
    inertedRef.current = [];
    filmClaimRef.current?.release();
    filmClaimRef.current = null;
    const target = preFilmFocusRef.current;
    if (target && target.isConnected && !hostElRef.current?.contains(target)) {
      target.focus();
      return;
    }
    // Focus was on Watch (inside the host): hand it to the next
    // focusable element after the host instead of dropping to body.
    const host = hostElRef.current;
    if (!host) return;
    const focusable = [...document.querySelectorAll<HTMLElement>(
      "button:not([disabled]), [href], input:not([disabled]), summary, [tabindex]:not([tabindex='-1'])",
    )].filter((el) => !host.contains(el) && !el.closest("[inert]"));
    const next = focusable.find(
      (el) => host.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    (next ?? focusable[focusable.length - 1])?.focus();
  }, []);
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
      if (!deps.isSoundEnabled() || pairMutedThisSession) return;
      const synth = window.speechSynthesis;
      const claim = deps.claimVoice("pair-host", stop, { userInitiated });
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
    [deps, line.who, spoken, stop, resetMotionWindow],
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
      prefAllowsAuto: deps.prefAllowsAuto(),
      soundOn: deps.isSoundEnabled(),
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
  // One-voice invariant for the film: a voice claim is held iff
  // the film is playing AND audible. Every path that changes
  // playing/audible goes through these two helpers, so the claim
  // can never silently desync from what the player hears.
  const releaseFilmClaim = () => {
    filmClaimRef.current?.release();
    filmClaimRef.current = null;
  };
  const claimFilmVoice = (): boolean => {
    if (filmClaimRef.current) return true;
    const claim = deps.claimVoice("pair-film", () => videoRef.current?.pause(), { userInitiated: true });
    if (!claim) return false;
    filmClaimRef.current = claim;
    return true;
  };
  const toggleFilmPlay = () => {
    const v = videoRef.current;
    if (!v) return;
    // Media already failed to load (404): play() can still fire
    // onPlay and never settle, leaving a lying pressed state.
    if (v.error || v.networkState === v.NETWORK_NO_SOURCE) {
      setFilmPlaying(false);
      return;
    }
    // A rejected play() (media missing/blocked) must not leave a
    // lying pressed state or an unhandled rejection (opera P2).
    if (v.paused) void v.play().catch(() => setFilmPlaying(false));
    else v.pause();
  };
  const toggleFilmSound = () => {
    const v = videoRef.current;
    if (!v) return;
    // Explicit toggle owns sound state; Play never re-unmutes after it.
    filmAutoUnmuteRef.current = false;
    if (filmAudible) {
      setFilmAudible(false);
      v.muted = true;
      releaseFilmClaim();
      return;
    }
    // Explicit in-dialog unmute produces sound even when the app
    // toggle / pair session mute started the film muted; it flips
    // neither global pref. Claim denied = stays muted, honestly.
    if (!v.paused && !claimFilmVoice()) {
      v.muted = true;
      return;
    }
    setFilmAudible(true);
    v.muted = false;
  };
  if (!pairOn) return null;
  return (
    <div
      ref={hostCallbackRef}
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
          <img key={`${displayMoment}-${speaking}`} className="pair-figure pair-figure-holmes" src={`${PAIR_FILM_BASE}pair-holmes.webp`} alt="" aria-hidden="true" draggable={false} />
        </button>
        <button type="button" className="pair-host-figure-btn" aria-label={muted ? "Watson is muted" : "Hear Watson say it again"} disabled={muted} onClick={() => speak(true)}>
          <img key={`${displayMoment}-${speaking}`} className="pair-figure pair-figure-watson" src={`${PAIR_FILM_BASE}pair-watson.webp`} alt="" aria-hidden="true" draggable={false} />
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
        <button ref={watchBtnRef} type="button" className="pair-host-hear" aria-expanded={filmOpen ? undefined : false} onClick={() => { if (filmOpen) closeFilm(); else { preFilmFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; stop(); setFilmPlaying(false); setFilmAudible(!(muted || !deps.isSoundEnabled())); filmAutoUnmuteRef.current = muted && deps.isSoundEnabled(); setFilmOpen(true); } }}>
          {filmOpen ? "Hide film" : "Watch Holmes & Watson"}
        </button>
      ) : null}
      {filmOpen ? (
        <div ref={overlayRef} className="pair-film-overlay" role="dialog" aria-modal="true" aria-label="Holmes and Watson film">
          <button type="button" className="pair-host-hear" onClick={closeFilm}>Close film</button>
          {/* Light-DOM controls only (cure13): native-controls
              shadow DOM swallows keydown (not composed), so
              pointer entry stranded Escape and keyboard users
              could not seek or unmute (opera/edge P1.1/P1.2).
              Captions stay always-on; no fullscreen/PiP/rate. */}
          <video ref={videoRef} className="pair-host-film" tabIndex={-1} playsInline preload="none" muted={!filmAudible} poster={`${PAIR_FILM_BASE}pair-film-poster.jpg`} aria-label="Holmes and Watson complete motion film with spoken question, celebrate and cheer-up" onClick={toggleFilmPlay} onLoadedMetadata={(e) => { const v = e.currentTarget; if (Number.isFinite(v.duration)) { setFilmDurationSec(Math.round(v.duration)); if (filmPositionRef.current > 0 && filmPositionRef.current < v.duration) v.currentTime = filmPositionRef.current; setSeekPercent(Math.round((v.currentTime / v.duration) * 100)); setFilmElapsedSec(Math.floor(v.currentTime)); } }} onTimeUpdate={(e) => { const v = e.currentTarget; filmPositionRef.current = v.currentTime; setFilmElapsedSec((prev) => (Math.floor(v.currentTime) === prev ? prev : Math.floor(v.currentTime))); if (!scrubbingRef.current && document.activeElement !== seekRef.current && Number.isFinite(v.duration) && v.duration > 0) setSeekPercent(Math.round((v.currentTime / v.duration) * 100)); }} onPlay={(e) => { const v = e.currentTarget; if (v.error) { setFilmPlaying(false); return; } setFilmPlaying(true); stop(); if (!filmAudible && filmAutoUnmuteRef.current) { filmAutoUnmuteRef.current = false; if (!claimFilmVoice()) { v.muted = true; return; } setFilmAudible(true); v.muted = false; return; } if (!filmAudible) { e.currentTarget.muted = true; return; } if (!claimFilmVoice()) { v.muted = true; setFilmAudible(false); return; } v.muted = false; }} onPause={() => { setFilmPlaying(false); releaseFilmClaim(); }} onEnded={() => { setFilmPlaying(false); filmPositionRef.current = 0; releaseFilmClaim(); }} onError={() => { videoRef.current?.pause(); setFilmPlaying(false); releaseFilmClaim(); }} onVolumeChange={(e) => { const v = e.currentTarget; if (!v.muted) { if (!v.paused && !filmClaimRef.current && !claimFilmVoice()) { v.muted = true; setFilmAudible(false); return; } if (!filmAudible) setFilmAudible(true); } else if (filmAudible) { setFilmAudible(false); releaseFilmClaim(); } }}>
            <source src={`${PAIR_FILM_BASE}pair-film.mp4`} type="video/mp4" onError={() => { videoRef.current?.pause(); setFilmPlaying(false); releaseFilmClaim(); }} />
            <track kind="captions" src={`${PAIR_FILM_BASE}pair-film.vtt`} srcLang="en" label="English" default />
          </video>
          <button ref={playBtnRef} type="button" className="pair-host-hear" aria-pressed={filmPlaying} onClick={toggleFilmPlay}><span aria-hidden="true">{filmPlaying ? "\u23f8 " : "\u25b6 "}</span>Play film</button>
          <label className="pair-film-seek"><span>Seek</span><input ref={seekRef} type="range" min={0} max={100} step={1} value={seekPercent} aria-label="Seek film" aria-valuetext={`${filmElapsedSec} of ${filmDurationSec} seconds`} onPointerDown={() => { scrubbingRef.current = true; }} onPointerUp={() => { scrubbingRef.current = false; }} onInput={(e) => { const percent = Number(e.currentTarget.value); setSeekPercent(percent); const v = videoRef.current; if (v && Number.isFinite(v.duration)) { const target = (percent / 100) * v.duration; v.currentTime = target; filmPositionRef.current = target; setFilmElapsedSec(Math.floor(target)); } }} /></label>
          <button type="button" className="pair-host-hear" aria-pressed={filmAudible} onClick={toggleFilmSound}><span aria-hidden="true">{filmAudible ? "\u{1F50A} " : "\u{1F507} "}</span>Film sound: {filmAudible ? "on" : "off"}</button>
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
