/** Lesson narration — on-device Web Speech only (localService voices),
 * one voice via claimVoice, click-to-play. Recorded narration manifest
 * shape is validated here for when same-origin recordings land; until
 * then the local-voice path is the honest player. No remote TTS. */
import { claimVoice, type VoiceClaim } from "../../game/audio/voice-channel.ts";
import { isSoundEnabled } from "../../game/audio/sfx.ts";

export interface NarrationWord { text: string; start: number; end: number }
export interface NarrationManifest {
  voice: string; accent: string; sampleRate: number; contentHash: string;
  audio: string; blocks: { text: string; words: NarrationWord[] }[];
}
/** Same-origin relative media only: no scheme, no host, no
 * backslash, no parent escape. Words must be finite, ordered,
 * non-overlapping timings with text. */
export function validNarrationManifest(value: unknown): value is NarrationManifest {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  const audioOk = typeof m.audio === "string" && /^[a-z0-9][a-z0-9/_.-]*\.(opus|mp3|m4a|ogg)$/i.test(m.audio)
    && !m.audio.includes("..") && !m.audio.includes("\\");
  return typeof m.voice === "string" && m.voice.length > 0 && m.accent === "us"
    && typeof m.sampleRate === "number" && Number.isFinite(m.sampleRate) && m.sampleRate > 0
    && typeof m.contentHash === "string" && /^[a-f0-9]{64}$/.test(m.contentHash)
    && audioOk && Array.isArray(m.blocks) && m.blocks.length > 0
    && m.blocks.every((b) => {
      if (!b || typeof b !== "object") return false;
      const block = b as { text?: unknown; words?: unknown };
      if (typeof block.text !== "string" || !block.text || !Array.isArray(block.words)) return false;
      let prevEnd = 0;
      return block.words.every((w) => {
        if (!w || typeof w !== "object") return false;
        const word = w as { text?: unknown; start?: unknown; end?: unknown };
        const ok = typeof word.text === "string" && word.text.length > 0
          && typeof word.start === "number" && typeof word.end === "number"
          && Number.isFinite(word.start) && Number.isFinite(word.end)
          && word.start >= prevEnd && word.end > word.start;
        if (ok) prevEnd = word.end as number;
        return ok;
      });
    });
}

export interface VoiceLike { name: string; lang: string; localService: boolean; default?: boolean }
/** Reference scoring, restricted to on-device voices. */
export function pickLocalVoice(voices: readonly VoiceLike[]): VoiceLike | null {
  const local = voices.filter((v) => v.localService && v.lang.toLowerCase().startsWith("en"));
  const score = (v: VoiceLike) => {
    const name = v.name.toLowerCase();
    let s = v.lang.toLowerCase().startsWith("en-us") ? 100 : v.lang.toLowerCase().startsWith("en-gb") ? 50 : 10;
    if (name.includes("natural")) s += 3;
    if (name.includes("neural")) s += 2;
    if (name.startsWith("google us") || name.startsWith("google uk")) s += 2;
    else if (name.includes("google")) s += 1;
    if (v.default) s += 0.5;
    return s;
  };
  return [...local].sort((a, b) => score(b) - score(a))[0] ?? null;
}

export function splitSentences(text: string): string[] {
  // No regex lookbehind (Safari 15 floor): capture the ending mark and
  // re-attach it to the sentence it closes.
  const parts = text.split(/([.!?…])\s+/);
  const sentences: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const sentence = (parts[i] + (parts[i + 1] ?? "")).trim();
    if (sentence) sentences.push(sentence);
  }
  return sentences;
}

export type NarrationState = "idle" | "waiting" | "playing" | "paused" | "stopped" | "ended" | "unavailable";
export interface NarrationHandle {
  play(fromSentence?: number): void; pause(): void; resume(): void; stop(): void;
  seek(sentence: number): void;
}
export function createLessonNarration(
  sentences: readonly string[],
  onSentence: (index: number) => void,
  onState: (state: NarrationState) => void,
): NarrationHandle {
  let claim: VoiceClaim | null = null;
  let generation = 0;
  let current = 0;
  let paused = false;
  let started = false;
  let seekedWhilePaused = false;
  let pendingRetry: (() => void) | null = null;
  const synth = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
  const cancelPending = () => {
    if (!pendingRetry) return;
    synth()?.removeEventListener?.("voiceschanged", pendingRetry);
    pendingRetry = null;
  };
  const speakFrom = (index: number) => {
    const s = synth();
    if (!s || !isSoundEnabled()) { onState("unavailable"); return; }
    const voice = pickLocalVoice(s.getVoices());
    if (!voice) {
      // Voices often load late: wait for voiceschanged, but the
      // wait is cancellable — Stop/Pause/unmount must never let a
      // delayed voice start speaking afterwards.
      if (s.getVoices().length === 0) {
        cancelPending();
        const gen = generation;
        started = true; paused = false; current = index;
        const retry = () => {
          cancelPending();
          if (gen !== generation || paused || !started) return;
          speakFrom(index);
        };
        pendingRetry = retry;
        s.addEventListener?.("voiceschanged", retry);
        onState("waiting");
        return;
      }
      onState("unavailable"); return;
    }
    cancelPending();
    const gen = ++generation;
    // Settle the guard synchronously before cancel(): Chrome fires the
    // cancelled utterance's end event synchronously from cancel().
    s.cancel();
    claim?.release();
    claim = claimVoice("soil-lesson-narration", () => { generation++; cancelPending(); s.cancel(); onState("stopped"); }, { userInitiated: true });
    current = index; paused = false; started = true; seekedWhilePaused = false;
    const speakNext = (i: number) => {
      if (gen !== generation) return;
      if (i >= sentences.length) { claim?.release(); started = false; onSentence(-1); onState("ended"); return; }
      current = i; onSentence(i);
      const utterance = new SpeechSynthesisUtterance(sentences[i]);
      utterance.lang = "en-US"; utterance.rate = 1; utterance.pitch = 1;
      const match = s.getVoices().find((v) => v.name === voice.name && v.localService);
      if (match) utterance.voice = match;
      utterance.onend = () => speakNext(i + 1);
      utterance.onerror = () => { if (gen === generation) onState("stopped"); };
      s.speak(utterance);
    };
    onState("playing");
    speakNext(index);
  };
  return {
    play: (from = 0) => speakFrom(from),
    pause: () => {
      if (!started || paused) return;
      cancelPending();
      synth()?.pause(); paused = true; onState("paused");
    },
    resume: () => {
      if (!started || !paused) return;
      paused = false;
      // A seek while paused moved the highlight only; the engine
      // still holds the old utterance, so speak the selected
      // sentence fresh instead of resuming the previous one.
      if (seekedWhilePaused) { seekedWhilePaused = false; speakFrom(current); return; }
      synth()?.resume(); onState("playing");
    },
    stop: () => {
      generation++; cancelPending();
      started = false; paused = false; seekedWhilePaused = false;
      synth()?.cancel(); claim?.release(); onSentence(-1); onState("stopped");
    },
    seek: (sentence) => {
      const target = Math.max(0, Math.min(sentence, sentences.length - 1));
      if (paused) {
        current = target; seekedWhilePaused = true;
        onSentence(target); onState("paused"); return;
      }
      speakFrom(target);
    },
  };
}
