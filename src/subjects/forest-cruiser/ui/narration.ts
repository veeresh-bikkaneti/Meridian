/** Pure narration helpers: US voice choice, sentence splitting
 * and spoken-text expansion. No audio happens here; the walk
 * owns playback through the shared voice channel. */
export function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["']?\s*/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}
export function expandSpoken(text: string): string {
  return text.replace(/%/g, " percent").replace(/&/g, " and ").replace(/→/g, " leads to ");
}

export interface NarrationBlockTiming { text: string; start: number; end: number }
/** Which word is being spoken at `time`, from measured sentence
 * timings; words inside a sentence are placed by character length,
 * the same placement the timings file records. Null in a pause. */
export function wordAtTime(
  blocks: readonly NarrationBlockTiming[],
  time: number,
): { block: number; word: number } | null {
  for (let b = 0; b < blocks.length; b++) {
    const block = blocks[b]!;
    if (time < block.start || time >= block.end) continue;
    const words = block.text.split(/\s+/);
    const total = words.reduce((a, w) => a + w.length, 0);
    let at = block.start;
    for (let w = 0; w < words.length; w++) {
      const end = at + ((block.end - block.start) * words[w]!.length) / total;
      if (time < end || w === words.length - 1) return { block: b, word: w };
      at = end;
    }
  }
  return null;
}
