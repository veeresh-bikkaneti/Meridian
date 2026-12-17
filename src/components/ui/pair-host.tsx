/**
 * PairHost — Holmes & Watson on surfaces without a detective host
 * (FW-09.10): flags, cold trail, expeditions, review-misses.
 * Speaks the contextual catalogue (pair-scripts.ts) plus, on the
 * question moment, the question text exactly as shown — never the
 * answer (answer-blind: the host only ever receives shown text).
 *
 * Voice source, honestly: device speechSynthesis (generated on the
 * player's device, offline), NOT fixed recorded clips. Holmes and
 * Watson differ by pitch/rate only. GeoDetective/subject/capitals
 * keep their existing recorded-clip voice and do not mount this.
 * One voice at a time via claimVoice(); auto lines wait their turn,
 * a tap on "Hear it" takes the channel. Caption always shows the
 * spoken words; mouth/body motion runs only while speaking, pulsed
 * by utterance boundary events (speechSynthesis exposes no audio
 * envelope to analyse). Reduced motion: stills (detective.css).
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
import { HANDSHAKE_LAYOUT, HolmesRig, WatsonRig } from "./DetectivePair.tsx";
import { pairDisplayMoment, pairMomentMotion, pairMomentPoses, pairShouldAutoSpeak, pairSpeechWatchdogMs, pairSpokenText, pairVoiceParams } from "./pair-host-line.ts";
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

export function PairHost({ surface, moment, questionText, speakKey, autoSpeak = true, greet = true }: PairHostProps): ReactElement {
  // Single moment state (fix round 3): greeting is the only local
  // state; the surface owns the real moment. A result moment
  // (correct/wrong/finished/unsolved) interrupts the greeting at
  // once — celebrate/cheer-up never waits behind "Hey kids", and
  // no stale greeting carries into the next round.
  const [greeted, setGreeted] = useState(!greet || (moment !== "question" && moment !== "open"));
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
  const [mouthPulse, setMouthPulse] = useState(0);
  const claimRef = useRef<VoiceClaim | null>(null);
  const tokenRef = useRef(0);

  const stop = useCallback(() => {
    tokenRef.current += 1; // settle synchronously before cancel()
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    claimRef.current?.release();
    claimRef.current = null;
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (userInitiated: boolean) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      if (!isSoundEnabled()) return;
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
    [line.who, spoken, stop],
  );

  useEffect(() => {
    // Greeting is always spoken (expedition questions are tap-to-hear,
    // but "Hey kids" must not be caption-only); later moments obey
    // autoSpeak.
    if (pairShouldAutoSpeak(autoSpeak, displayMoment)) speak(false);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speakKey, surface, displayMoment]);

  const finished = displayMoment === "finished";
  return (
    <div
      className={`pair-host pair-host-${displayMoment}`}
      data-testid="pair-host"
      data-surface={surface}
      data-moment={displayMoment}
      data-speaking={speaking ? line.who : ""}
    >
      <div className="pair-host-figures" aria-hidden="true">
        <HolmesRig
          pose={poses.holmes}
          facing={finished ? "right" : "right"}
          speaking={speaking && line.who === "holmes"}
          mouthPulse={mouthPulse}
          motion={motion}
        />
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
          <WatsonRig
            pose={poses.watson}
            facing="left"
            speaking={speaking && line.who === "watson"}
            mouthPulse={mouthPulse}
            motion={motion}
          />
        </span>
      </div>
      <p className="pair-host-caption" role="status" aria-live="polite">
        <strong>{line.who === "holmes" ? "Holmes" : "Watson"}:</strong> {spoken}
      </p>
      <button
        type="button"
        className="pair-host-hear"
        onClick={() => (speaking ? stop() : speak(true))}
        aria-label={speaking ? "Stop Holmes and Watson" : "Hear Holmes and Watson"}
        aria-pressed={speaking}
      >
        {speaking ? "⏸ Stop" : "🔊 Hear it"}
      </button>
    </div>
  );
}
