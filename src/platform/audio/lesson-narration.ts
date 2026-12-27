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
export function validNarrationManifest(value: unknown): value is NarrationManifest {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  return typeof m.voice === "string" && m.accent === "us" && typeof m.contentHash === "string"
    && typeof m.audio === "string" && !/^(https?:)?\/\//.test(m.audio) && Array.isArray(m.blocks)
    && m.blocks.every((b) => b && typeof b === "object" && typeof (b as { text?: unknown }).text === "string"
      && Array.isArray((b as { words?: unknown }).words));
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

export type NarrationState = "idle" | "playing" | "paused" | "stopped" | "ended" | "unavailable";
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
  const synth = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
  const speakFrom = (index: number) => {
    const s = synth();
    if (!s || !isSoundEnabled()) { onState("unavailable"); return; }
    const voice = pickLocalVoice(s.getVoices());
    if (!voice) { onState("unavailable"); return; }
    const gen = ++generation;
    // Settle the guard synchronously before cancel(): Chrome fires the
    // cancelled utterance's end event synchronously from cancel().
    s.cancel();
    claim?.release();
    claim = claimVoice("soil-lesson-narration", () => { generation++; s.cancel(); onState("stopped"); }, { userInitiated: true });
    current = index;
    const speakNext = (i: number) => {
      if (gen !== generation) return;
      if (i >= sentences.length) { claim?.release(); onState("ended"); return; }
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
    pause: () => { synth()?.pause(); onState("paused"); },
    resume: () => { synth()?.resume(); onState("playing"); },
    stop: () => { generation++; synth()?.cancel(); claim?.release(); onState("stopped"); },
    seek: (sentence) => speakFrom(Math.max(0, Math.min(sentence, sentences.length - 1))),
  };
}
