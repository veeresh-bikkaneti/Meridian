/**
 * Wildlife narration device adapter — implements the injected
 * NarrationVoicePort (voice-port.ts) with the device's own
 * speech synthesis, following the shared read-aloud precedent
 * (src/components/ui/ReadAloudButton.tsx): speech is
 * device-local and offline, and every sentence claims the
 * app-wide voice channel (claimVoice) so narration never
 * talks over another voice — a tap takes the channel, and
 * whoever held it is stopped first.
 *
 * One sentence at a time, never a queued backlog, so speed
 * changes apply promptly. An en-US voice is preferred when
 * the device offers one. Cancel, pause and resume delegate
 * to the synthesizer; a run token makes callbacks from a
 * cancelled or superseded sentence no-ops, so a stale onend
 * can never advance the highlight after Stop.
 *
 * Integrator follow-up (out of this station's fence, blocked
 * until #975 lands): move this adapter into src/platform/audio
 * beside browser-voice.ts, the canonical platform narration
 * path, so every station shares one speech adapter, then
 * inject it from there. Until that move lands it lives
 * in-fence so narration actually speaks instead of reporting
 * unavailable. This station must not edit src/platform.
 */
import { claimVoice, type VoiceClaim } from "../../../game/audio/voice-channel.ts";
import type {
  NarrationVoiceCallbacks,
  NarrationVoiceHandle,
  NarrationVoicePort,
} from "./voice-port.ts";

/** The slice of a speech voice this adapter reads. */
export interface DeviceVoiceChoice {
  lang: string;
  name?: string;
}

/** The slice of an utterance this adapter drives. */
export interface DeviceUtterance {
  rate: number;
  lang: string;
  voice: DeviceVoiceChoice | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

/** The slice of the device synthesizer this adapter drives. */
export interface DeviceSynth {
  speak(utterance: DeviceUtterance): void;
  pause(): void;
  resume(): void;
  cancel(): void;
  getVoices(): DeviceVoiceChoice[];
}

export interface DeviceVoiceDeps {
  /** Synthesizer override for tests; default reads the device. */
  synth?: DeviceSynth | null;
  /** Utterance factory override for tests. */
  makeUtterance?: (text: string) => DeviceUtterance;
  /** Voice-channel claim override for tests. */
  claim?: (
    owner: string,
    stop: () => void,
    opts: { userInitiated: boolean },
  ) => VoiceClaim | null;
}

function deviceSynth(): DeviceSynth | null {
  const scope = globalThis as {
    speechSynthesis?: DeviceSynth;
    SpeechSynthesisUtterance?: new (text: string) => DeviceUtterance;
  };
  if (!scope.speechSynthesis || !scope.SpeechSynthesisUtterance) return null;
  return scope.speechSynthesis;
}

function deviceUtterance(text: string): DeviceUtterance {
  const scope = globalThis as {
    SpeechSynthesisUtterance: new (text: string) => DeviceUtterance;
  };
  return new scope.SpeechSynthesisUtterance(text);
}

/** Prefer an en-US voice, then any English voice, else device default. */
export function pickNarrationVoice(
  voices: readonly DeviceVoiceChoice[],
): DeviceVoiceChoice | null {
  const lang = (voice: DeviceVoiceChoice) => voice.lang.toLowerCase().replace("_", "-");
  return (
    voices.find((voice) => lang(voice) === "en-us") ??
    voices.find((voice) => lang(voice).startsWith("en")) ??
    null
  );
}

export function createDeviceVoicePort(deps: DeviceVoiceDeps = {}): NarrationVoicePort {
  const synth = () => (deps.synth !== undefined ? deps.synth : deviceSynth());
  const makeUtterance = deps.makeUtterance ?? deviceUtterance;
  const claim = deps.claim ?? claimVoice;
  let run = 0;

  return {
    available: () => synth() !== null,

    speak(sentence, rate, callbacks: NarrationVoiceCallbacks): NarrationVoiceHandle | null {
      const device = synth();
      if (!device || sentence.trim().length === 0) return null;
      run += 1;
      const mine = run;
      let claimHandle: VoiceClaim | null = null;
      let settled = false;

      const finish = (notify: () => void) => {
        if (settled || mine !== run) return;
        settled = true;
        claimHandle?.release();
        notify();
      };

      // A tap takes the channel: whoever is speaking stops.
      claimHandle = claim(
        "wildlife-narration",
        () => {
          // Stopped by another voice (one source at a time):
          // silence this sentence, make its late callbacks
          // no-ops, and tell the controller it was interrupted
          // so it pauses instead of advancing or sticking.
          if (settled || mine !== run) return;
          settled = true;
          device.cancel();
          callbacks.onInterrupted?.();
        },
        { userInitiated: true },
      );
      if (!claimHandle) return null;

      device.cancel();
      const utterance = makeUtterance(sentence);
      utterance.rate = rate;
      utterance.lang = "en-US";
      utterance.voice = pickNarrationVoice(device.getVoices());
      utterance.onstart = () => {
        if (!settled && mine === run) callbacks.onStart();
      };
      utterance.onend = () => finish(callbacks.onEnd);
      utterance.onerror = () => finish(callbacks.onError);
      device.speak(utterance);

      return {
        pause: () => device.pause(),
        resume: () => device.resume(),
        cancel: () => {
          if (mine === run) run += 1;
          settled = true;
          claimHandle?.release();
          device.cancel();
        },
      };
    },
  };
}

/** The station's narration voice, injected from the case config. */
export const deviceNarrationVoice: NarrationVoicePort = createDeviceVoicePort();
