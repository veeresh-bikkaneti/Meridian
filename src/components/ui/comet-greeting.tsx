import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import { Volume2 } from "lucide-react";
import { isSoundEnabled } from "@/game/audio/sfx";
import { createVoice } from "../../platform/audio/browser-voice.ts";
import type { VoiceHandle } from "../../platform/audio/voice.ts";
import {
  COMET_GREETING_LINES,
  greetingAudioUrl,
  greetingIndexFor,
} from "./comet-greetings.ts";

// Designer decisions (locked):
// 1. Sound ON: audio + text together, audio leads by ~150ms; text reveals
//    word-by-word timed to the narration (mp3 duration / word count).
// 2. Sound OFF: animated text only, plus a tappable speaker icon on the
//    bubble that plays the greeting once — it never flips the global toggle.
// 3. Autoplay: the text bubble shows immediately; audio waits for the first
//    user interaction (one-shot pointerdown/keydown). A gesture within ~3s
//    restarts the text in sync with the audio; later, audio plays over the
//    static bubble.
// 4. Dismissal: greeting end + 3s (6s for text-only); tap dismisses
//    instantly; leaving the home page unmounts (and silences) the greeting.
// 5. Frequency: every home-page visit (the once-per-day gate was retired
//    2026-10-06; meridian.cometGreeting.lastDate is no longer read/written).
// 6. Reduced motion: full text instantly, ≤150ms opacity fade on the bubble,
//    no bounce/wiggle; audio timing unchanged.
const SYNC_WINDOW_MS = 3000;
const AUDIO_LEAD_MS = 150;
const FALLBACK_WORD_MS = 260;
const DISMISS_AFTER_AUDIO_MS = 3000;
const DISMISS_TEXT_ONLY_MS = 6000;
const DISMISS_AFTER_SPEAKER_MS = 2000;

type AudioState = "idle" | "playing" | "ended" | "failed";

export function CometGreeting({
  onOpenChange,
  suppressAuto = false,
}: {
  onOpenChange?: (open: boolean) => void;
  /**
   * Veeresh 2026-10-07: while the first-run tutorial invite is visible, the
   * auto-greeting stays quiet — the two popups must never compete. When it
   * flips false, the greeting starts (once).
   */
  suppressAuto?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [wordsShown, setWordsShown] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [audioState, setAudioState] = useState<AudioState>("idle");
  const [speakerPlaying, setSpeakerPlaying] = useState(false);

  const reducedMotion = useRef(
    typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  ).current;

  const indexRef = useRef(0);
  const wordsRef = useRef<string[]>([]);
  const mountTimeRef = useRef(0);
  const modeRef = useRef<"text" | "audio">("text");
  const gestureDoneRef = useRef(false);
  const dismissedRef = useRef(false);
  const revealTimer = useRef(0);
  const dismissTimer = useRef(0);
  /** The voice-port handle for the clip now sounding, if any.
   * stop() tears the line down and gives the channel back, and
   * fires no callbacks — on a terminal voice it is a no-op, so
   * releasing after a natural end is safe. */
  const voiceRef = useRef<VoiceHandle | null>(null);
  const releaseVoice = () => {
    voiceRef.current?.stop();
    voiceRef.current = null;
  };
  // Veeresh 2026-10-06: the tap that starts audio must not dismiss the bubble.
  // pointerdown starts audio, click dismisses — same tap would kill it.
  const audioStartTimeRef = useRef(0);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    window.clearTimeout(revealTimer.current);
    window.clearTimeout(dismissTimer.current);
    voiceRef.current?.stop();
    voiceRef.current = null;
    setVisible(false);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const scheduleDismiss = useCallback(
    (ms: number) => {
      window.clearTimeout(dismissTimer.current);
      dismissTimer.current = window.setTimeout(() => dismiss(), ms);
    },
    [dismiss],
  );

  /** Reveal words one at a time; in "text" mode the greeting ends with the text-only hold. */
  const beginReveal = useCallback(
    (perWordMs: number) => {
      window.clearTimeout(revealTimer.current);
      const total = wordsRef.current.length;
      let i = 0;
      setWordsShown(0);
      const tick = () => {
        if (dismissedRef.current) return;
        i += 1;
        setWordsShown(i);
        if (i < total) {
          revealTimer.current = window.setTimeout(tick, perWordMs);
        } else if (modeRef.current === "text") {
          scheduleDismiss(DISMISS_TEXT_ONLY_MS);
        }
      };
      revealTimer.current = window.setTimeout(tick, perWordMs);
    },
    [scheduleDismiss],
  );

  const playGreetingAudio = useCallback(
    (synced: boolean) => {
      modeRef.current = "audio";
      // Bug B fix: clear any stale text-mode dismiss timer so it can't cut audio mid-play.
      window.clearTimeout(dismissTimer.current);
      // Bug A fix: record when audio starts so the tap that started it doesn't dismiss.
      audioStartTimeRef.current = Date.now();
      // One voice at a time: the greeting is automatic, so it waits its
      // turn. If someone is speaking it degrades to the text-only path.
      // The port owns the claim and the element; a null voice is the
      // same degrade. Another voice taking the channel ends the
      // greeting exactly like the claim's stop callback did.
      let revealScheduled = false;
      const voice = createVoice(greetingAudioUrl(indexRef.current), {
        owner: "comet-greeting",
        userInitiated: false,
        onEnded: () => {
          releaseVoice();
          setAudioState("ended");
          if (!dismissedRef.current) scheduleDismiss(DISMISS_AFTER_AUDIO_MS);
        },
        onError: () => {
          // Audio unavailable — degrade to the text-only path, never silence the greeting.
          releaseVoice();
          setAudioState("failed");
          modeRef.current = "text";
          if (!dismissedRef.current) beginReveal(FALLBACK_WORD_MS);
        },
        onInterrupted: () => {
          setAudioState("ended");
          if (!dismissedRef.current) scheduleDismiss(DISMISS_AFTER_AUDIO_MS);
        },
        onPlaying: () => {
          // Playback started: the synced text reveal runs once, the
          // audio leading by ~150ms, timed to the clip's duration.
          if (revealScheduled || !synced || dismissedRef.current) return;
          revealScheduled = true;
          window.setTimeout(() => {
            if (dismissedRef.current) return;
            if (reducedMotion) {
              setWordsShown(wordsRef.current.length);
              return;
            }
            const d = voiceRef.current?.duration() ?? NaN;
            const perWord =
              Number.isFinite(d) && d > 0 ? (d * 1000) / wordsRef.current.length : FALLBACK_WORD_MS;
            beginReveal(perWord);
          }, AUDIO_LEAD_MS);
        },
      });
      if (!voice) {
        setAudioState("failed");
        modeRef.current = "text";
        if (!dismissedRef.current) beginReveal(FALLBACK_WORD_MS);
        return;
      }
      voiceRef.current = voice;
      setAudioState("playing");
      voice.play();
    },
    [beginReveal, reducedMotion, scheduleDismiss],
  );

  // Decision 3: hold audio until the first user interaction, anywhere.
  useEffect(() => {
    // Suppressed while the tutorial invite is on screen — the effect
    // re-runs when suppressAuto flips false and starts the greeting then.
    if (suppressAuto) {
      // Reset: a dismissal that fired while suppressed (e.g. the tour
      // auto-start dismissing a greeting that never began) must not poison
      // the greeting that starts when suppression lifts.
      dismissedRef.current = false;
      gestureDoneRef.current = false;
      return;
    }
    // Veeresh 2026-10-06: greet on every home page visit (not once per day).
    // Muting is via the global sound toggle — isSoundEnabled() gates audio below.
    const index = greetingIndexFor();
    indexRef.current = index;
    wordsRef.current = COMET_GREETING_LINES[index].split(" ");
    mountTimeRef.current = Date.now();

    const sound = isSoundEnabled();
    setSoundOn(sound);
    setVisible(true);
    onOpenChange?.(true);

    if (reducedMotion) {
      // Decision 6: full text instantly, no word-by-word.
      setWordsShown(wordsRef.current.length);
      scheduleDismiss(DISMISS_TEXT_ONLY_MS);
    } else {
      beginReveal(FALLBACK_WORD_MS);
    }

    const onFirstGesture = () => {
      if (gestureDoneRef.current || dismissedRef.current) return;
      gestureDoneRef.current = true;
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      if (!isSoundEnabled()) {
        // Toggled off between load and gesture — honor it, stay text-only.
        setSoundOn(false);
        return;
      }
      if (Date.now() - mountTimeRef.current <= SYNC_WINDOW_MS) {
        playGreetingAudio(true); // restart text in sync, audio leads ~150ms
      } else {
        // Past the sync window: audio plays over the static bubble.
        window.clearTimeout(revealTimer.current);
        setWordsShown(wordsRef.current.length);
        playGreetingAudio(false);
      }
    };

    if (sound) {
      window.addEventListener("pointerdown", onFirstGesture);
      window.addEventListener("keydown", onFirstGesture);
    }
    const onPageHide = () => dismiss();
    window.addEventListener("pagehide", onPageHide);
    // Grandpa's Tasting Tour takes focus when the walk starts — dismiss the
    // transient greeting so the fixed bubble can't cover a CTA once the
    // walk's auto-scroll moves the page beneath it.
    const onTourWalkStart = () => dismiss();
    window.addEventListener("meridian:tour-walk-start", onTourWalkStart);
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("meridian:tour-walk-start", onTourWalkStart);
      window.clearTimeout(revealTimer.current);
      window.clearTimeout(dismissTimer.current);
      voiceRef.current?.stop();
      voiceRef.current = null;
    };
    // Mount-once orchestration; all live values flow through refs.
    // Re-runs once when suppressAuto flips false (tutorial invite dismissed).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suppressAuto]);

  // Decision 2: sound OFF → a speaker icon that plays the greeting once
  // without touching the global meridian.sound toggle.
  const handleSpeaker = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (speakerPlaying || dismissedRef.current) return;
    // A tap wins: it stops whoever is speaking, then takes the channel.
    // The speaker plays once despite the sound toggle (Decision 2),
    // so the line bypasses the toggle gate — the hidden-tab guard
    // still applies.
    const voice = createVoice(greetingAudioUrl(indexRef.current), {
      owner: "comet-greeting",
      userInitiated: true,
      bypassSoundGate: true,
      onEnded: () => {
        releaseVoice();
        setSpeakerPlaying(false);
        setAudioState("ended");
        if (!dismissedRef.current) scheduleDismiss(DISMISS_AFTER_SPEAKER_MS);
      },
      onError: () => {
        releaseVoice();
        setSpeakerPlaying(false);
        setAudioState("failed");
      },
      onInterrupted: () => {
        setSpeakerPlaying(false);
        setAudioState("ended");
      },
    });
    if (!voice) return;
    voiceRef.current = voice;
    setSpeakerPlaying(true);
    setAudioState("playing");
    window.clearTimeout(dismissTimer.current); // don't cut the audio mid-play
    voice.play();
  };

  if (!visible) return null;
  const words = wordsRef.current;
  const fullText = words.join(" ");
  // Portal to document.body: the bubble is position:fixed, and the banner
  // row's entrance animation creates a stacking context that would trap it
  // below page content. Portaling escapes all ancestor contexts.
  return createPortal(
    <div
      className="comet-greeting"
      data-testid="comet-greeting"
      data-sound={soundOn ? "on" : "off"}
      data-audio={audioState}
      data-greeting-index={indexRef.current}
      role="status"
      onClick={() => {
        // Bug A fix: ignore the click if it's the same tap that started the audio
        // (pointerdown starts audio, click would immediately dismiss and pause it).
        if (Date.now() - audioStartTimeRef.current < 600) return;
        dismiss();
      }}
    >
      <p
        className="comet-greeting-text"
        data-testid="comet-greeting-text"
        aria-label={fullText}
      >
        {words.map((w, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={i < wordsShown ? "comet-greeting-word shown" : "comet-greeting-word"}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </p>
      {!soundOn ? (
        <button
          type="button"
          className="comet-greeting-speaker"
          data-testid="comet-greeting-speaker"
          aria-label={speakerPlaying ? "Playing Comet's greeting" : "Hear Comet's greeting"}
          onClick={handleSpeaker}
        >
          <Volume2 className="comet-speaker-icon" aria-hidden="true" />
        </button>
      ) : null}
    </div>,
    document.body,
  );
}
