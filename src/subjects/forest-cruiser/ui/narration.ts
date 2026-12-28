/** Pure narration helpers: US voice choice, sentence splitting
 * and spoken-text expansion. No audio happens here; the walk
 * owns playback through the shared voice channel. */
export function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["']?\s*/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}
export function expandSpoken(text: string): string {
  return text.replace(/%/g, " percent").replace(/&/g, " and ").replace(/→/g, " leads to ");
}
