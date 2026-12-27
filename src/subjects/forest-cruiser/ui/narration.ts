/** Pure narration helpers: US voice choice, sentence splitting
 * and spoken-text expansion. No audio happens here; the walk
 * owns playback through the shared voice channel. */
export interface VoiceLike { name: string; lang: string; localService: boolean; default?: boolean }
export function pickUsVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  const local = voices.filter((v) => v.localService && v.lang.replace("_", "-").toLowerCase().startsWith("en-us"));
  const score = (v: T) => (v.name.toLowerCase().includes("natural") ? 3 : 0)
    + (v.name.toLowerCase().includes("neural") ? 2 : 0) + (v.default ? 1 : 0);
  return [...local].sort((a, b) => score(b) - score(a))[0] ?? null;
}
export function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["']?\s*/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}
export function sentenceChunks(text: string, maxChars = 400): string[] {
  const chunks: string[] = []; let current = "";
  for (const s of sentences(text)) {
    if (current && (current + " " + s).length > maxChars) { chunks.push(current); current = s; }
    else current = current ? `${current} ${s}` : s;
  }
  if (current) chunks.push(current);
  return chunks;
}
export function expandSpoken(text: string): string {
  return text.replace(/%/g, " percent").replace(/&/g, " and ").replace(/→/g, " leads to ");
}
