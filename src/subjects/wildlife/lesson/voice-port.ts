/**
 * Wildlife narration voice port — the injected seam between
 * the lesson UI and whoever owns speech. Raw browser speech
 * belongs in src/platform (house rule: no raw audio outside
 * the platform ports), and the platform voice port today
 * plays recorded audio files only; there is no platform
 * text-to-speech adapter yet.
 *
 * Integrator request (out of this station's fence): add a
 * platform speech adapter (e.g. src/platform/audio/speech.ts)
 * implementing this port — local en-US voice choice, cancel,
 * stale-callback and one-voice-channel handling in one place
 * — and inject it where WildlifeTrail renders Narration.
 * Until then narration is honestly unavailable and the
 * lesson text stands on its own; nothing here touches the
 * browser speech API directly.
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
