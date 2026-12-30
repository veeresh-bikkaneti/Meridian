/**
 * Wildlife narration controller — pure playback state over
 * the injected voice port. Sentences are spoken one at a
 * time (never queued as a backlog), so a speed change
 * applies from the next sentence; changing speed while
 * paused restarts the current sentence at the new speed on
 * resume. Stale callbacks after stop or a text change are
 * ignored via a run token.
 */
import type {
  NarrationVoiceHandle,
  NarrationVoicePort,
} from "./voice-port.ts";

export type NarrationState = "idle" | "playing" | "paused" | "unavailable";

export interface NarrationSnapshot {
  state: NarrationState;
  /** Index of the sentence being read; -1 when none. */
  active: number;
  speed: number;
}

export class NarrationController {
  private port: NarrationVoicePort | null;
  private sentences: readonly string[];
  private handle: NarrationVoiceHandle | null = null;
  private run = 0;
  private index = 0;
  private restartOnResume = false;
  private listeners = new Set<() => void>();
  snapshot: NarrationSnapshot = { state: "idle", active: -1, speed: 1 };

  constructor(
    port: NarrationVoicePort | null,
    sentences: readonly string[],
  ) {
    this.port = port;
    this.sentences = sentences;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private emit(patch: Partial<NarrationSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...patch };
    for (const listener of this.listeners) listener();
  }

  setSentences(sentences: readonly string[]): void {
    this.stop();
    this.sentences = sentences;
  }

  setSpeed(speed: number): void {
    if (speed === this.snapshot.speed) return;
    this.emit({ speed });
    if (this.snapshot.state === "paused") {
      // The paused sentence was spoken at the old speed;
      // restart it at the new speed when resumed.
      this.restartOnResume = true;
    }
    // While playing, the next sentence picks up the new
    // speed because sentences are never queued ahead.
  }

  /** Read from a chosen sentence (section/paragraph start). */
  playFrom(index: number): void {
    if (!this.port || !this.port.available() || this.sentences.length === 0) {
      this.emit({ state: "unavailable", active: -1 });
      return;
    }
    this.handle?.cancel();
    this.handle = null;
    this.run += 1;
    this.index = Math.min(Math.max(0, index), this.sentences.length - 1);
    this.restartOnResume = false;
    this.speakCurrent(this.run);
  }

  /** Fast-forward: jump ahead a few sentences and keep reading. */
  skipForward(sentences = 3): void {
    const from = this.snapshot.active >= 0 ? this.snapshot.active : this.index;
    this.playFrom(from + sentences);
  }

  play(): void {
    if (this.snapshot.state === "paused") {
      if (this.restartOnResume) {
        this.restartOnResume = false;
        this.handle?.cancel();
        this.handle = null;
        this.speakCurrent(this.run);
      } else {
        this.handle?.resume();
        this.emit({ state: "playing" });
      }
      return;
    }
    if (!this.port || !this.port.available() || this.sentences.length === 0) {
      this.emit({ state: "unavailable", active: -1 });
      return;
    }
    this.run += 1;
    this.index = 0;
    this.speakCurrent(this.run);
  }

  private speakCurrent(run: number): void {
    const sentence = this.sentences[this.index];
    if (!this.port || sentence === undefined) {
      this.emit({ state: "idle", active: -1 });
      return;
    }
    this.emit({ state: "playing" });
    const handle = this.port.speak(sentence, this.snapshot.speed, {
      onStart: () => {
        if (this.run === run) this.emit({ active: this.index });
      },
      onEnd: () => {
        if (this.run !== run) return;
        this.index += 1;
        if (this.index >= this.sentences.length) {
          this.handle = null;
          this.emit({ state: "idle", active: -1 });
        } else {
          this.speakCurrent(run);
        }
      },
      onError: () => {
        if (this.run !== run) return;
        this.handle = null;
        this.emit({ state: "unavailable", active: -1 });
      },
      onInterrupted: () => {
        // Film or another voice took the channel: pause here,
        // keeping the sentence so Resume continues from it.
        if (this.run !== run) return;
        this.handle = null;
        this.restartOnResume = true;
        this.emit({ state: "paused" });
      },
    });
    if (!handle) {
      this.emit({ state: "unavailable", active: -1 });
      return;
    }
    this.handle = handle;
  }

  pause(): void {
    if (this.snapshot.state !== "playing") return;
    this.handle?.pause();
    this.emit({ state: "paused" });
  }

  stop(): void {
    this.run += 1;
    this.handle?.cancel();
    this.handle = null;
    this.index = 0;
    this.restartOnResume = false;
    if (this.snapshot.state !== "idle" || this.snapshot.active !== -1) {
      this.emit({ state: "idle", active: -1 });
    }
  }
}
