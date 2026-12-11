/**
 * The riddle line on the Mental Math picker card: the joke text is
 * always visible (no audio needed to get it), and a tap speaks it
 * in the Teacher/Student pair through the shared voice channel —
 * claimVoice() first, then the platform voice port adopts the
 * claim, the SubjectCase lose-support pattern. No autoplay, ever:
 * the clip sounds only from the tap, and a second tap stops it.
 * A sibling of the card's open button, never nested inside it
 * (the per-card Start over row's shape), so it works while the
 * card itself is still a disabled "Coming soon" row.
 */
import { useEffect, useRef, useState } from "react";
import { claimVoice, type VoiceClaim } from "@/game/audio/voice-channel";
import { createVoice } from "../../platform/audio/browser-voice.ts";
import type { VoiceHandle } from "../../platform/audio/voice.ts";
import { riddleForToday } from "./mental-math-riddle";
import "./mental-math-riddle.css";

function riddleClipUrl(clip: string): string {
  const base = import.meta.env.BASE_URL ?? "/";
  const withSlash = base.endsWith("/") ? base : `${base}/`;
  return `${withSlash}audio/mental-math/${clip}`;
}

export function MentalMathRiddle() {
  const riddle = riddleForToday();
  const [playing, setPlaying] = useState(false);
  const voiceRef = useRef<VoiceHandle | null>(null);
  const claimRef = useRef<VoiceClaim | null>(null);

  const stop = () => {
    if (voiceRef.current) {
      voiceRef.current.stop();
      voiceRef.current = null;
    }
    claimRef.current?.release();
    claimRef.current = null;
    setPlaying(false);
  };

  // Leaving the picker silences the joke and frees the channel.
  useEffect(
    () => () => {
      voiceRef.current?.stop();
      claimRef.current?.release();
    },
    [],
  );

  const hearIt = () => {
    if (playing) {
      stop();
      return;
    }
    // Claim synchronously in the tap, so play() keeps the gesture.
    const claim = claimVoice("mental-math-riddle", stop, { userInitiated: true });
    if (!claim) return;
    claimRef.current = claim;
    const voice = createVoice(riddleClipUrl(riddle.clip), {
      owner: "mental-math-riddle",
      userInitiated: true,
      claim,
      onEnded: stop,
      onError: stop,
      onInterrupted: stop,
    });
    if (!voice) {
      // Sound off: the joke is already on the card to read.
      claim.release();
      claimRef.current = null;
      return;
    }
    voiceRef.current = voice;
    setPlaying(true);
    voice.play();
  };

  return (
    <div className="mm-riddle" data-testid="mental-math-riddle">
      <p className="mm-riddle-text">{riddle.text}</p>
      <button
        type="button"
        className="mm-riddle-hear"
        data-testid="mental-math-riddle-hear"
        aria-pressed={playing}
        aria-label={playing ? "Stop the riddle" : "Hear the riddle"}
        onClick={hearIt}
      >
        {playing ? "⏹ Stop" : "🔊 Hear it"}
      </button>
    </div>
  );
}
