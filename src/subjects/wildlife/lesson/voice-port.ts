/**
 * Wildlife narration voice port — the injected seam between
 * the lesson UI and whoever owns speech. The platform voice
 * port today plays recorded audio files only, so the station
 * ships an in-fence device adapter (device-voice.ts, the
 * read-aloud precedent: device speech synthesis through the
 * claimVoice channel) and the case config injects it, so
 * narration speaks on any device that offers speech and is
 * honestly unavailable only where the device cannot speak.
 *
 * Integrator follow-up (out of this station's fence, blocked
 * until #975 lands): move the device adapter into
 * src/platform/audio beside browser-voice.ts — the canonical
 * platform narration path — so every station shares one
 * speech adapter, then inject it from there instead and
 * adopt the shared lesson-narration player. Do not cross
 * into src/platform from this station.
 */
export interface NarrationVoiceHandle {
  pause(): void;
  resume(): void;
  cancel(): void;
}

export interface NarrationVoiceCallbacks {
  onStart(): void;
  onEnd(): void;
  onError(): void;
  /** Another voice took the channel: this sentence was silenced. */
  onInterrupted?: () => void;
}

export interface NarrationVoicePort {
  /** True when this device can speak through the adapter. */
  available(): boolean;
  /**
   * Speak one sentence at `rate`. Returns null when speech
   * cannot start. One sentence at a time, never a queued
   * backlog, so a speed change takes effect promptly.
   */
  speak(
    sentence: string,
    rate: number,
    callbacks: NarrationVoiceCallbacks,
  ): NarrationVoiceHandle | null;
}
