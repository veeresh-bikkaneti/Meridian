/**
 * Lesson narration logic — pure helpers for click-to-play reading
 * with synced highlighting. Prerecorded US narration manifest when
 * available; browser speech through an injected port otherwise.
 * Nothing plays until the learner clicks Listen.
 */

export interface NarrationWord { text: string; start: number; end: number }
export interface NarrationBlock { text: string; words: NarrationWord[] }
export interface NarrationManifest {
  slug: string; voice: string; accent: string; sampleRate: number;
  duration: number; contentHash: string; audio: string; blocks: NarrationBlock[];
}

/** Validate a manifest at the boundary; null means use the fallback. */
export function parseNarrationManifest(raw: unknown): NarrationManifest | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const m = raw as Record<string, unknown>;
  if (typeof m.slug !== "string" || typeof m.voice !== "string") return null;
  if (m.accent !== "us" && m.accent !== "en-US") return null;
  if (typeof m.audio !== "string" || /[/\\:]/.test(m.audio) || m.audio.includes("..")) return null;
  if (typeof m.duration !== "number" || !Number.isFinite(m.duration) || m.duration < 0) return null;
  if (!Array.isArray(m.blocks)) return null;
  for (const block of m.blocks as NarrationBlock[]) {
    if (typeof block?.text !== "string" || !Array.isArray(block.words)) return null;
    let prevStart = -Infinity;
    for (const word of block.words) {
      if (typeof word?.text !== "string") return null;
      if (!Number.isFinite(word.start) || !Number.isFinite(word.end)) return null;
      if (word.start < 0 || word.end < word.start || word.start < prevStart) return null;
      prevStart = word.start;
    }
  }
  return m as unknown as NarrationManifest;
}

/** Binary-search the active word at time t (start <= t < end), or -1. */
export function activeWordIndex(words: readonly NarrationWord[], t: number): number {
  let lo = 0;
  let hi = words.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid].start <= t) { found = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  return found >= 0 && t < words[found].end ? found : -1;
}

const normalize = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** Manifest blocks must match the visible text, else highlight nothing. */
export function manifestMatchesText(manifest: NarrationManifest, paragraphs: readonly string[]): boolean {
  if (manifest.blocks.length !== paragraphs.length) return false;
  return manifest.blocks.every((b, i) => normalize(b.text) === normalize(paragraphs[i]));
}

/** Strip the hidden tier prefix: the words shown are the words spoken. */
export function cleanTeachText(para: string): string {
  const cleaned = para.replace(/^(Beginner|Explorer|Field and master): /, "");
  return cleaned.replace(/^./, (c) => c.toUpperCase());
}

/** Sentences of a paragraph, in order, for spoken highlighting. */
export function sentencesOf(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}

/** Expand symbols for speech while keeping display text untouched. */
export function speechText(display: string): string {
  return display
    .replace(/→/g, " leads to ")
    .replace(/&/g, " and ")
    .replace(/%/g, " percent")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SpeechVoiceLike { name: string; lang: string; default?: boolean }

/** Prefer natural US voices: natural +3, neural +2, default next. */
export function pickUsVoice<T extends SpeechVoiceLike>(voices: readonly T[]): T | null {
  const us = voices.filter((v) => v.lang.toLowerCase().startsWith("en-us"));
  if (us.length === 0) return null;
  const score = (v: T) =>
    (/natural/i.test(v.name) ? 3 : 0) + (/neural/i.test(v.name) ? 2 : 0) + (v.default ? 1 : 0);
  return [...us].sort((a, b) => score(b) - score(a))[0];
}

/** Group sentences into utterances of about 400 characters. */
export function utteranceChunks(text: string, maxChars = 400): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (current && current.length + sentence.length > maxChars) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

/** Map a speech boundary charIndex to its sentence index. */
export function sentenceIndexAt(text: string, charIndex: number): number {
  const sentences = text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) ?? [text];
  let offset = 0;
  for (let i = 0; i < sentences.length; i++) {
    offset += sentences[i].length;
    if (charIndex < offset) return i;
  }
  return sentences.length - 1;
}

/** Speech port the platform provides; Water never touches the browser. */
export interface SpeechPort {
  voices(): SpeechVoiceLike[];
  speak(text: string, voice: SpeechVoiceLike | null, rate: number,
    onBoundary: (charIndex: number) => void, onEnd: () => void): void;
  pause(): void;
  resume(): void;
  cancel(): void;
}
