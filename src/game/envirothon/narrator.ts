/**
 * Envirothon narrator — on-device speech for lesson text.
 *
 * Click-only: nothing speaks until the learner taps Listen. The
 * voice is the device's own en-US speechSynthesis voice (local
 * voices preferred), so lesson text never leaves the device and
 * no network voice is ever used. One voice at a time through the
 * shared voice channel, like every other spoken line. Recorded
 * narration is still owed (see the PR Open list); until it lands
 * this adapter is the honest stand-in, and where the device has
 * no en-US voice the lesson shows the read-along line instead.
 */
import { claimVoice, type VoiceClaim } from "../audio/voice-channel.ts";

/** Locked copy — shown when the device cannot speak. Never reword. */
export const READ_ALONG_MESSAGE = "The words are right here — read along with me.";

export interface NarrationHandle {
  stop(): void;
  pause(): void;
  resume(): void;
}

export interface NarratorPort {
  /** Speak blocks in order; onBlock reports the active block. */
  speak(blocks: string[], onBlock: (index: number) => void): NarrationHandle | null;
}

function deviceSynth(): SpeechSynthesis | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return window.speechSynthesis;
}

function enUsVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-") === "en-us");
  return voices.find((v) => v.localService) ?? voices[0] ?? null;
}

/** The device narrator, or null when no en-US voice is available. */
export function createDeviceNarrator(): NarratorPort | null {
  const synth = deviceSynth();
  if (!synth) return null;
  return {
    speak(blocks, onBlock) {
      const voice = enUsVoice(synth);
      if (!voice || blocks.length === 0) return null;
      let claim: VoiceClaim | null = null;
      let stopped = false;
      const stop = () => {
        if (stopped) return;
        stopped = true;
        synth.cancel();
        claim?.release();
        claim = null;
      };
      claim = claimVoice("envirothon-lesson", stop, { userInitiated: true });
      if (!claim) return null;
      synth.cancel();
      blocks.forEach((text, index) => {
        const utter = new SpeechSynthesisUtterance(text);
        utter.voice = voice;
        utter.lang = "en-US";
        utter.onstart = () => {
          if (!stopped) onBlock(index);
        };
        if (index === blocks.length - 1) {
          utter.onend = stop;
          utter.onerror = stop;
        }
        synth.speak(utter);
      });
      return {
        stop,
        pause: () => synth.pause(),
        resume: () => synth.resume(),
      };
    },
  };
}
