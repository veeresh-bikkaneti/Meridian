import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled } from "@/game/audio/sfx";
import { createVoice } from "../../platform/audio/browser-voice.ts";
import type { VoiceHandle } from "../../platform/audio/voice.ts";
import { CURRENT_BUILD_ID } from "@/game/build-staleness";
import {
  getObservability,
  recordMilestone,
  sanitizeError,
  type ObservabilityEvent,
} from "@/lib/observability";
import {
  STORYTELLER_LINES,
  storytellerAudioUrl,
  wordMsFromDuration,
  type StorytellerLineKey,
} from "./storyteller-lines";
import { fallbackLine } from "./storyteller-audio-guards";
import { decideFirstGesture } from "../../lib/storyteller-first-gesture.ts";
import { GrandpaMascot } from "./grandpa-mascot";
import { BoundedText } from "./bounded-text";
import "./storyteller-mascot.css";

// Storyteller narration — the old Greek storyteller's voice.
//
// Mirrors the proven CometGreeting contract (comet-greeting.tsx):
// text shows immediately, audio waits for a gesture, and nothing ever
// flips the global meridian.sound toggle without the player.
// Loaded via React.lazy by every host — never in the initial bundle.
//
// Telemetry (COPPA-clean — screen/phase/booleans only, never place content
// or PII): storyteller_shown, narration_started/completed/replayed/failed/
// dismissed, milestone storyteller_ready.

const AUDIO_LEAD_MS = 150;
const FALLBACK_WORD_MS = 260;
const DISMISS_AFTER_AUDIO_MS = 3000;
const DISMISS_TEXT_ONLY_MS = 6000;
const DISMISS_ANIM_MS = 150;
const AUDIO_START_TAP_GUARD_MS = 600; // the tap that starts audio must not dismiss it
/**
 * Narration-silence fix (owner's phone): a play() promise that never
 * settles (iOS stall) must not strand audioState in "playing" while the
 * captions advance silently. No event, no recovery — so watch it.
 */
const PLAY_HANG_WATCHDOG_MS = 4000;
/** play() resolved but the media clock never advances — also a silent stall. */
const PLAY_STALL_WATCHDOG_MS = 3000;

type AudioState = "idle" | "playing" | "paused" | "ended" | "failed";

/** Telemetry trigger vocabulary (ux-brief §4): hook uses the T1 gesture model. */
export type StorytellerTrigger = "first_gesture" | "speaker" | "summary";

export type StorytellerScreen = "story" | "summary" | "geodetective";

export interface StorytellerNarrationProps {
  screen: StorytellerScreen;
  /** "first_gesture" = auto on first gesture (T1); "speaker" = speaker-button only (T2); "summary" = T4. */
  trigger: StorytellerTrigger;
  /** Which narration line to speak — resolved to STORYTELLER_LINES inside
      this lazy chunk so hosts never import the caption copy. */
  lineKey: StorytellerLineKey;
  /** Figure visibility switch. All call sites pass false since 2026-10-10
      (owner ruling: figure is banner-only, which renders StorytellerMascot
      directly). Kept as a deliberate reversible switch — do not remove. */
  showFigure: boolean;
  /** "dock" = ResultCard top-left · "modal" = summary modal · "inline" = GeoDetective hook. */
  variant: "dock" | "modal" | "inline";
  /** Called on tap-caption dismiss so the host can return focus (ResultCard → Continue). */
  onDismiss?: () => void;
}

function emitStoryteller(
  type: ObservabilityEvent["type"],
  params: Record<string, unknown>,
): void {
  try {
    getObservability().emit({
      type,
      ts: Date.now(),
      buildId: CURRENT_BUILD_ID,
      ...params,
    });
  } catch {
    // Observability must never break gameplay.
  }
}

/**
 * Decorative figure — the Grandpa mascot (page-mascot, MIT; transparent
 * webp sheets with cursor tracking on desktop, static center cell on
 * touch). The button is the accessible pause/resume control; the two
 * sprite layers are aria-hidden behind the button's aria-label.
 *
 * Owner ruling 2026-10-10: figure-tap = pause/resume narration. The tap's
 * visual ack is a subordinate ~180ms blink flash + squash bounce (no
 * dizzy cycle, no payoff cycle).
 */
export function StorytellerMascot({
  label,
  onToggle,
  onLoaded,
}: {
  label: string;
  onToggle?: () => void;
  onLoaded?: () => void;
}) {
  return (
    <GrandpaMascot label={label} onToggle={onToggle} onLoaded={onLoaded} />
  );
}

/** A play() aborted by our own pause()/dismiss() rejects with AbortError —
    that is the pause working, not an audio failure. */
export function isPlayAbort(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as { name?: unknown }).name === "AbortError"
  );
}

/** True while Grandpa's tasting-tour overlay drives (the Storyteller yields). */
export function useTourActive(): boolean {
  const [active, setActive] = useState(
    () =>
      typeof document !== "undefined" &&
      document.querySelector('[data-tour="active"]') !== null,
  );
  useEffect(() => {
    const onStart = () => setActive(true);
    const onEnd = () => setActive(false);
    window.addEventListener("meridian:tour-walk-start", onStart);
    window.addEventListener("meridian:tour-walk-end", onEnd);
    // In case the tour was already walking when this mounted.
    if (document.querySelector('[data-tour="active"]') !== null) setActive(true);
    return () => {
      window.removeEventListener("meridian:tour-walk-start", onStart);
      window.removeEventListener("meridian:tour-walk-end", onEnd);
    };
  }, []);
  return active;
}

/** True while a celebration overlay owns the screen (the Storyteller yields). */
export function useCelebrationActive(): boolean {
  const [active, setActive] = useState(
    () =>
      typeof document !== "undefined" &&
      document.querySelector('[data-celebration="active"]') !== null,
  );
  useEffect(() => {
    const onOpen = () => setActive(true);
    const onClose = () => setActive(false);
    window.addEventListener("meridian:celebration-open", onOpen);
    window.addEventListener("meridian:celebration-close", onClose);
    // In case the overlay was already open when this mounted (the mount
    // effect's dispatch races a same-commit narration mount).
    if (document.querySelector('[data-celebration="active"]') !== null)
      setActive(true);
    return () => {
      window.removeEventListener("meridian:celebration-open", onOpen);
      window.removeEventListener("meridian:celebration-close", onClose);
    };
  }, []);
  return active;
}

export function StorytellerNarration({
  screen,
  trigger,
  lineKey,
  showFigure,
  variant,
  onDismiss,
}: StorytellerNarrationProps) {
  const tourActive = useTourActive();
  // P1-1: the narration yields while the celebration overlay owns the
  // screen — same pattern as the tour handshake.
  const celebrationActive = useCelebrationActive();
  const celebrationActiveRef = useRef(celebrationActive);
  celebrationActiveRef.current = celebrationActive;
  // Resolved here — inside the lazy chunk — so the host screens never
  // statically import the caption copy into the initial bundle.
  const line = STORYTELLER_LINES[lineKey];
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [wordsShown, setWordsShown] = useState(0);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [audioState, setAudioState] = useState<AudioState>("idle");
  const [speakerUsed, setSpeakerUsed] = useState(false);

  // The speaker icon must reflect the LIVE mute state — the global
  // speaker toggle (game-app) flips meridian.sound elsewhere, and
  // same-tab storage events don't fire, so the snapshot above goes
  // stale without this explicit channel. (Owner 2026-10-10: "how do
  // I know if the mute works" — the icon is the answer.)
  useEffect(() => {
    const onSoundChange = (e: Event) =>
      setSoundOn((e as CustomEvent<boolean>).detail);
    window.addEventListener("meridian:sound-change", onSoundChange);
    return () =>
      window.removeEventListener("meridian:sound-change", onSoundChange);
  }, []);

  const reducedMotion = useRef(
    typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  ).current;

  // #289: seed the words at first render, not in the mount effect. The
  // caption used to paint EMPTY (22px) and pop to full height (~61px)
  // at the first reveal tick ~260ms later; inside the summary modal
  // that pop moved the buttons below it mid-tap and could eat the
  // player's first tap. The mount effect still re-seeds the same
  // split; this only makes the first paint carry the full line, as
  // the mount-once orchestration below already promises ("caption
  // text appears instantly").
  const wordsRef = useRef<string[]>(line.text.split(" "));
  const gestureDoneRef = useRef(false);
  const dismissedRef = useRef(false);
  const audioStartTimeRef = useRef(0);
  /** The voice-port handle for the line now sounding, if any.
   * stop() tears the line down and gives the channel back, and
   * fires no callbacks — on a terminal voice it is a no-op, so
   * releasing after a natural end is safe. A pause keeps the
   * channel and the position; only a terminal handle (another
   * voice took the channel while paused) cannot resume. */
  const voiceRef = useRef<VoiceHandle | null>(null);
  const revealTimer = useRef(0);
  const dismissTimer = useRef(0);
  // Narration-silence watchdogs (Fix B) — ref-held so dismiss()/unmount
  // can clear them; armed per playNarrationAudio attempt, never chained
  // across renders.
  const playHangTimer = useRef(0);
  const playStallTimer = useRef(0);
  // Fix E: set when the failure was a play() rejection (not a network
  // error) so the fallback caption can offer the retry affordance.
  const playRejectedRef = useRef(false);
  // A resource "error" event means the clip itself failed to load — the
  // play() promise rejects then too, but retrying is futile, so no hint.
  const loadErrorRef = useRef(false);
  // Non-blocking concern #1 (scrum 2026-10-11): the figure-tap paused→play()
  // resume path needs the same failure semantics as the guarded attempt
  // path, but onFail is scoped inside playNarrationAudio. The latest
  // attempt's onFail is mirrored here so the resume watchdog can fail
  // loud instead of stranding "playing" with no recovery.
  const onFailRef = useRef<((err?: unknown) => void) | null>(null);
  const audioUrl = useRef(storytellerAudioUrl(line.audioFile));
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  // Auto path: first-gesture audio when sound is on (T1/T4 + hook). The
  // speaker trigger (T2) and the sound-off path are manual only.
  const autoAttempt = (trigger === "first_gesture" || trigger === "summary") && soundOn;

  // Stable identity for GrandpaMascot's onLoaded (see the figure below).
  const handleFigureLoaded = useCallback(() => {
    try {
      recordMilestone("storyteller_ready");
    } catch {
      // Never break gameplay.
    }
  }, []);

  const dismiss = useCallback(
    (reason: "tap_caption" | "screen_exit") => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      window.clearTimeout(revealTimer.current);
      window.clearTimeout(dismissTimer.current);
      window.clearTimeout(playHangTimer.current);
      window.clearTimeout(playStallTimer.current);
      voiceRef.current?.stop();
      voiceRef.current = null;
      emitStoryteller("narration_dismissed", {
        screen,
        at_line: wordsShown >= wordsRef.current.length ? 1 : 0,
        reason,
      });
      setLeaving(true);
      window.setTimeout(() => setVisible(false), DISMISS_ANIM_MS);
      if (reason === "tap_caption" && !celebrationActiveRef.current)
        onDismissRef.current?.();
    },
    [audioState, screen, wordsShown],
  );

  const scheduleDismiss = useCallback(
    (ms: number, reason: "tap_caption" | "screen_exit" = "tap_caption") => {
      window.clearTimeout(dismissTimer.current);
      dismissTimer.current = window.setTimeout(() => dismiss(reason), ms);
    },
    [dismiss],
  );

  /** Reveal words one at a time; in pure-text mode the line ends with the text-only hold. */
  const beginReveal = useCallback(
    (perWordMs: number, textOnly: boolean) => {
      window.clearTimeout(revealTimer.current);
      const total = wordsRef.current.length;
      if (reducedMotion) {
        setWordsShown(total);
        if (textOnly) scheduleDismiss(DISMISS_TEXT_ONLY_MS);
        return;
      }
      let i = 0;
      setWordsShown(0);
      const tick = () => {
        if (dismissedRef.current) return;
        i += 1;
        setWordsShown(i);
        if (i < total) {
          revealTimer.current = window.setTimeout(tick, perWordMs);
        } else if (textOnly) {
          scheduleDismiss(DISMISS_TEXT_ONLY_MS);
        }
      };
      revealTimer.current = window.setTimeout(tick, perWordMs);
    },
    [reducedMotion, scheduleDismiss],
  );

  const playNarrationAudio = useCallback(
    (telemetryTrigger: "first_gesture" | "speaker" | "replay" | "summary") => {
      if (dismissedRef.current) return;
      // A replay stops the current line first.
      voiceRef.current?.stop();
      voiceRef.current = null;
      // One voice at a time: a tap (speaker, replay) takes the channel
      // from whoever is speaking; the automatic lines wait their turn and
      // stay text-only if someone else has it. The port owns the claim
      // and the element. Speaker/replay lines bypass the sound-toggle
      // gate (Decision 2) — they play once on the tap — while the
      // hidden-tab guard still applies.
      const userInitiated =
        telemetryTrigger === "speaker" || telemetryTrigger === "replay";
      window.clearTimeout(dismissTimer.current);
      audioStartTimeRef.current = Date.now();
      const startAt = Date.now();
      emitStoryteller("narration_started", {
        screen,
        trigger: telemetryTrigger,
        sound_on: true,
        line_count: 1,
      });
      const onEnded = () => {
        window.clearTimeout(playHangTimer.current);
        window.clearTimeout(playStallTimer.current);
        voiceRef.current = null; // natural end — unmount must not emit screen_exit
        setAudioState("ended");
        emitStoryteller("narration_completed", {
          screen,
          duration_ms: Date.now() - startAt,
          trigger: telemetryTrigger,
        });
        if (!dismissedRef.current) scheduleDismiss(DISMISS_AFTER_AUDIO_MS);
      };
      const onFail = (err?: unknown) => {
        // Audio unavailable — degrade to silent text-only, never device-shame.
        window.clearTimeout(playHangTimer.current);
        window.clearTimeout(playStallTimer.current);
        voiceRef.current?.stop();
        voiceRef.current = null;
        setAudioState("failed");
        emitStoryteller("narration_failed", {
          screen,
          error_name: sanitizeError(err ?? "audio_error").name,
          trigger: telemetryTrigger,
        });
        if (!dismissedRef.current) {
          window.clearTimeout(revealTimer.current);
          setWordsShown(wordsRef.current.length);
          scheduleDismiss(DISMISS_TEXT_ONLY_MS);
        }
      };
      // Mirror for the figure-tap resume path (non-blocking concern #1) —
      // the resume play() is a continuation of THIS attempt on the same
      // element, so the same failure semantics apply.
      onFailRef.current = onFail;
      const onSettled = () => {
        // play() resolved or a "playing" event fired — the hang watchdog's
        // job is done. (The stall check arms on the playing event, below.)
        window.clearTimeout(playHangTimer.current);
      };
      // Fix E — the port's onError fires for both a load failure (the
      // element error event: no cause) and a play() rejection (a cause).
      // Only the rejection is the retryable shape; a load failure sets
      // the no-retry flag instead. The port fires at most one terminal
      // callback, so the first arrival wins — the same order the
      // element's error/play() race had.
      const onVoiceError = (cause?: unknown) => {
        if (cause === undefined) loadErrorRef.current = true;
        else playRejectedRef.current = true;
        onFail(cause);
      };
      // Fix B — stall check: the "playing" event fired but the media clock
      // never advances (a second silent-stall shape). Anchored to the
      // playing event — not to play()-resolve — so a slow media-pipeline
      // start under load can't false-positive into the failed state.
      // Refs + cleanup only — no timers chained across renders.
      const armStallCheck = () => {
        window.clearTimeout(playStallTimer.current);
        const live = voiceRef.current;
        if (!live) return;
        const anchor = live.currentTime();
        playStallTimer.current = window.setTimeout(() => {
          if (dismissedRef.current) return;
          if (voiceRef.current !== live) return;
          if (live.state !== "playing") return;
          if (live.currentTime() <= anchor) {
            playRejectedRef.current = true;
            try {
              live.pause();
            } catch {
              // Never break gameplay.
            }
            onFail(new Error("play_stall_watchdog"));
          }
        }, PLAY_STALL_WATCHDOG_MS);
      };
      // The synced text reveal runs once per attempt, the audio leading
      // by ~150ms, timed to the clip's duration.
      let revealScheduled = false;
      const scheduleReveal = () => {
        if (revealScheduled || dismissedRef.current) return;
        revealScheduled = true;
        window.setTimeout(() => {
          if (dismissedRef.current) return;
          if (reducedMotion) {
            setWordsShown(wordsRef.current.length);
            return;
          }
          // The clip URL is fixed for the mount, so the live
          // handle's duration is this attempt's duration.
          const perWord = wordMsFromDuration(
            (voiceRef.current?.duration() ?? 0) * 1000,
            wordsRef.current.length,
            FALLBACK_WORD_MS,
          );
          beginReveal(perWord, false);
        }, AUDIO_LEAD_MS);
      };
      // The stall check arms on the playing event, per the fix contract
      // — so a play() that resolves while the pipeline is still
      // spinning up can't trip it. Pausing (or dismissing) while play()
      // is still pending is the pause working, not a failure: the port
      // swallows that rejection and the voice stays resumable (Fix C),
      // so no abort branch is needed here. A rejected play() reaches
      // onError with its cause instead (Fix E).
      const voice = createVoice(audioUrl.current, {
        owner: "storyteller",
        userInitiated,
        bypassSoundGate: userInitiated,
        onEnded,
        onError: onVoiceError,
        onInterrupted: () => {
          // Another voice took over: paused (not muted) so a tap can
          // resume — or restart — the line.
          window.clearTimeout(playStallTimer.current);
          setAudioState("paused");
        },
        onPlaying: () => {
          onSettled();
          armStallCheck();
          scheduleReveal();
        },
      });
      if (!voice) {
        voiceRef.current = null;
        return;
      }
      voiceRef.current = voice;
      setAudioState("playing");
      playRejectedRef.current = false;
      loadErrorRef.current = false;
      voice.play();
      // Fix B — hang watchdog: a play() that never starts (iOS stall)
      // leaves audioState "playing" with captions advancing and zero
      // audio. After the window, fail loud into the text-only path instead.
      window.clearTimeout(playHangTimer.current);
      playHangTimer.current = window.setTimeout(() => {
        if (dismissedRef.current) return;
        if (voiceRef.current !== voice) return; // superseded by a newer attempt
        playRejectedRef.current = true;
        try {
          voice.pause();
        } catch {
          // Never break gameplay.
        }
        onFail(new Error("play_hang_watchdog"));
      }, PLAY_HANG_WATCHDOG_MS);
    },
    [beginReveal, reducedMotion, scheduleDismiss, screen],
  );

  // Mount-once orchestration (CometGreeting pattern): caption text appears
  // instantly; audio waits for the first gesture on the auto path.
  useEffect(() => {
    wordsRef.current = line.text.split(" ");
    setVisible(true);
    if (!tourActive && !celebrationActive) {
      emitStoryteller("storyteller_shown", {
        screen,
        sound_on: soundOn,
        reduced_motion: reducedMotion,
      });
    }

    if (reducedMotion) {
      setWordsShown(wordsRef.current.length);
    }

    const onFirstGesture = () => {
      // Fix A — re-armable one-shot: a gesture that lands while sound is
      // off must NOT consume the one-shot (captions advancing forever with
      // audioState stuck "idle" and no path back is the silent-narration
      // trap). The listeners stay armed; the next gesture — or unmuting —
      // gets another chance. No double-play: gestureDoneRef still guards.
      const decision = decideFirstGesture({
        alreadyDone: gestureDoneRef.current,
        dismissed: dismissedRef.current,
        celebrationActive: celebrationActiveRef.current,
        soundOn: isSoundEnabled(),
      });
      if (decision !== "consume") return;
      gestureDoneRef.current = true;
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      playNarrationAudio(trigger === "summary" ? "summary" : "first_gesture");
    };

    if (autoAttempt && !celebrationActive) {
      window.addEventListener("pointerdown", onFirstGesture);
      window.addEventListener("keydown", onFirstGesture);
      if (!reducedMotion) beginReveal(FALLBACK_WORD_MS, false);
    } else if (!reducedMotion) {
      // Manual/sound-off path: text-first, no timed reveal.
      setWordsShown(wordsRef.current.length);
    }

    const onPageHide = () => dismiss("screen_exit");
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      window.removeEventListener("pagehide", onPageHide);
      window.clearTimeout(revealTimer.current);
      window.clearTimeout(dismissTimer.current);
      window.clearTimeout(playHangTimer.current);
      window.clearTimeout(playStallTimer.current);
      const wasPlaying = voiceRef.current !== null;
      voiceRef.current?.stop();
      voiceRef.current = null;
      if (wasPlaying && !dismissedRef.current) {
        dismissedRef.current = true;
        emitStoryteller("narration_dismissed", {
          screen,
          at_line: 0,
          reason: "screen_exit",
        });
      }
    };
    // Mount-once; live values flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // T2: the 44px speaker button plays once and NEVER flips meridian.sound.
  const handleSpeaker = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (dismissedRef.current || audioState === "playing") return;
    setSpeakerUsed(true);
    playNarrationAudio("speaker");
  };

  // T3: per-line replay (44px, hidden when muted).
  const handleReplay = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (dismissedRef.current || audioState === "playing") return;
    emitStoryteller("narration_replayed", { screen, line_index: 0, trigger: "replay" });
    playNarrationAudio("replay");
  };

  // Tap the figure: pause/resume the narration — and start it when
  // nothing is in flight. (Owner 2026-10-10: an idle/failed/ended tap
  // must not be a no-op; the figure tap is the manual recovery path
  // when auto-start lost the race on his phone.)
  const handleFigureToggle = useCallback(() => {
    if (
      audioState === "idle" ||
      audioState === "failed" ||
      audioState === "ended"
    ) {
      // No audio in flight — start the line via the replay path
      // ("replay" keeps the telemetry vocabulary unchanged). A figure
      // tap is a genuine user gesture, so playback is allowed.
      // Persistent mute ("sound off until I say so", owner ruling):
      // a muted figure tap must NOT play audio — the VolumeX icon
      // is the indicator, not a silent bypass.
      if (!isSoundEnabled()) return;
      playNarrationAudio("replay");
      return;
    }
    const voice = voiceRef.current;
    if (!voice) return;
    if (audioState === "playing") {
      voice.pause();
      // An intentional pause ends the stall question — a resume
      // re-arms it via the playing callback.
      window.clearTimeout(playStallTimer.current);
      setAudioState("paused");
    } else if (audioState === "paused") {
      // Resume on the SAME voice when it is still live: a pause keeps
      // the channel and the position, so no reclaim is needed. If
      // another voice took the channel while paused, this handle is
      // terminal and the line restarts through the replay path
      // instead — never silent, never stuck, never talking over the
      // voice that took over. A rejected resume reaches the
      // attempt's onError with its cause (Fix E); a pause that lands
      // while play() is pending is swallowed by the port (Fix C).
      if (voice.state !== "ready") {
        playNarrationAudio("replay");
        return;
      }
      // Non-blocking concern #1 (scrum 2026-10-11): guard the resume
      // play() with the hang watchdog — a hung resume must not strand
      // "playing" with no recovery (speaker/replay/figure all bail while
      // "playing"). The playing callback armed at attempt creation
      // stands the watchdog down via onSettled; refs only, no timers
      // chained across renders.
      window.clearTimeout(playHangTimer.current);
      playHangTimer.current = window.setTimeout(() => {
        if (dismissedRef.current) return;
        if (voiceRef.current !== voice) return; // superseded by a newer attempt
        playRejectedRef.current = true;
        try {
          voice.pause();
        } catch {
          // Never break gameplay.
        }
        onFailRef.current?.(new Error("play_resume_hang_watchdog"));
      }, PLAY_HANG_WATCHDOG_MS);
      voice.play();
      setAudioState("playing");
    }
  }, [audioState, playNarrationAudio]);

  const handleCaptionClick = () => {
    // The tap that starts audio must not instantly dismiss it.
    if (Date.now() - audioStartTimeRef.current < AUDIO_START_TAP_GUARD_MS) return;
    dismiss("tap_caption");
  };

  if (celebrationActive || tourActive || !visible) {
    // #306: the modal host lives in run-summary's fixed-height slot, which
    // keeps the box. The empty state clears the caption (the role="status"
    // node unmounts — nothing stale left to announce) and fills the slot
    // with an aria-hidden, inert, untappable filler. Other variants keep
    // unmounting to nothing, unchanged.
    return variant === "modal" ? (
      <div
        aria-hidden="true"
        inert
        className="pointer-events-none h-full"
        data-testid="storyteller-slot-empty"
      />
    ) : null;
  }

  const words = wordsRef.current;
  const fullText = line.text;
  const failed = audioState === "failed";
  // Fix E + BLOCK 1 (scrum 2026-10-11): a play() rejection (clip exists,
  // playback never started — the silent symptom) appends the one-time
  // retry affordance; network errors keep the plain fallback. Never
  // device-shames. The hint names the replay button — the only control
  // rendered in the failed state (speaker/replay hide on failure), so the
  // replay button renders when failed && playRejectedRef.current. The ref
  // is set before every setAudioState("failed"), so this render reads it
  // correctly; handleReplay bails only on playing/dismissed, so it is a
  // genuine retry. Copy is owner-sign-off pending before merge.
  const failedLine = fallbackLine({
    failed,
    playRejected: playRejectedRef.current,
  });
  const showSpeaker = !autoAttempt || !soundOn;
  const showReplay = soundOn || speakerUsed;

  const figureLabel =
    audioState === "playing"
      ? "Pause the story"
      : audioState === "paused"
        ? "Resume the story"
        : "Play the story";

  const caption = (
    <div
      className="storyteller-caption"
      data-testid="storyteller-caption"
      role="status"
      onClick={handleCaptionClick}
    >
      <BoundedText
        as="p"
        variant="banner"
        className="storyteller-caption-text"
        data-testid="storyteller-caption-text"
        aria-label={fullText}
      >
        {words.map((w, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={i < wordsShown ? "storyteller-word shown" : "storyteller-word"}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </BoundedText>
      {failed && failedLine ? (
        <span className="storyteller-fallback" data-testid="storyteller-fallback">
          {failedLine}
        </span>
      ) : null}
      {showSpeaker && !failed ? (
        <button
          type="button"
          className="storyteller-speaker"
          data-testid="storyteller-speaker"
          aria-label="Hear the storyteller's story"
          onClick={handleSpeaker}
        >
          {soundOn ? (
            <Volume2 aria-hidden="true" />
          ) : (
            <VolumeX aria-hidden="true" />
          )}
        </button>
      ) : null}
      {(showReplay && !failed) || (failed && playRejectedRef.current) ? (
        <button
          type="button"
          className="storyteller-replay"
          data-testid="storyteller-replay"
          aria-label="Replay this line"
          onClick={handleReplay}
        >
          <RotateCcw aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );

  const figure = showFigure ? (
    <StorytellerMascot
      label={figureLabel}
      onToggle={handleFigureToggle}
      // Stable identity: GrandpaMascot re-preloads (and re-fires onLoaded)
      // whenever this callback's identity changes. An inline arrow would
      // re-record storyteller_ready on EVERY render, spamming the breadcrumb
      // trail and overwriting later milestones (e.g. "backgrounded").
      onLoaded={handleFigureLoaded}
    />
  ) : null;

  if (variant === "dock") {
    return (
      <div className="storyteller storyteller-dock" data-testid="storyteller-narration">
        <div className={`storyteller-enter${leaving ? " storyteller-leave" : ""}`}>
          {figure}
          {caption}
        </div>
      </div>
    );
  }
  if (variant === "modal") {
    return (
      <div className="storyteller storyteller-modal-host" data-testid="storyteller-narration">
        <div className={`storyteller-enter${leaving ? " storyteller-leave" : ""}`}>
          {figure}
          {caption}
        </div>
      </div>
    );
  }
  return (
    <div className="storyteller storyteller-inline" data-testid="storyteller-narration">
      <div className={`storyteller-enter${leaving ? " storyteller-leave" : ""}`}>{caption}</div>
    </div>
  );
}

// Default export for React.lazy — the narration is the unit hosts mount.
export default StorytellerNarration;
