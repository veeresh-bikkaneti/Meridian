/**
 * Narration port (typed, injected): recorded US narration with
 * word timings is prepared ahead of time as same-origin lazy
 * media; until the platform adapter lands (integrator request),
 * no narrator is wired and the lesson shows the read-along text.
 * Browser fallback must use on-device en-US voices only, so
 * lesson text never leaves the device. Nothing autoplays.
 */
export interface NarrationHandle {
  stop(): void;
}
export interface NarratorPort {
  /** Speak blocks in order; onBlock reports the active block. */
  speak(blocks: string[], onBlock: (index: number) => void): NarrationHandle | null;
}
export const READ_ALONG_MESSAGE = "The words are right here — read along with me.";
