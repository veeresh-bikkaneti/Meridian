/** Pure narration helpers: manifest validation, word timing lookup,
 * US voice choice and sentence chunking. No audio happens here. */
export interface NarrationWord { text: string; start: number; end: number }
export interface NarrationBlock { text: string; words: NarrationWord[] }
export interface NarrationManifest {
  slug: string; duration: number; audio: string; accent: string; blocks: NarrationBlock[];
}
export function parseNarrationManifest(raw: unknown, slug: string): NarrationManifest | null {
  if (raw === null || typeof raw !== "object") return null;
  const m = raw as Partial<NarrationManifest>;
  if (m.slug !== slug || m.accent !== "us") return null;
  if (typeof m.duration !== "number" || !(m.duration > 0)) return null;
  if (typeof m.audio !== "string" || !m.audio.endsWith(".opus") || m.audio.includes("/")) return null;
  if (!Array.isArray(m.blocks) || m.blocks.length === 0) return null;
  let last = -1;
  for (const block of m.blocks) {
    if (typeof block.text !== "string" || !Array.isArray(block.words)) return null;
    for (const w of block.words) {
      if (typeof w.text !== "string" || !(w.start >= last) || !(w.end > w.start)) return null;
      last = w.start;
    }
  }
  return m as NarrationManifest;
}
export function activeWordIndex(words: readonly NarrationWord[], time: number): number {
  let lo = 0, hi = words.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const w = words[mid]!;
    if (time < w.start) hi = mid - 1;
    else if (time >= w.end) lo = mid + 1;
    else { found = mid; break; }
  }
  return found;
}
export interface VoiceLike { name: string; lang: string; localService: boolean; default?: boolean }
export function pickUsVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  const local = voices.filter((v) => v.localService && v.lang.replace("_", "-").toLowerCase().startsWith("en-us"));
  const score = (v: T) => (v.name.toLowerCase().includes("natural") ? 3 : 0)
    + (v.name.toLowerCase().includes("neural") ? 2 : 0) + (v.default ? 1 : 0);
  return [...local].sort((a, b) => score(b) - score(a))[0] ?? null;
}
export function sentenceChunks(text: string, maxChars = 400): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["']?\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if (current && (current + s).length > maxChars) { chunks.push(current.trim()); current = s; }
    else current += s;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}
export function expandSpoken(text: string): string {
  return text.replace(/%/g, " percent").replace(/&/g, " and ").replace(/→/g, " leads to ");
}
