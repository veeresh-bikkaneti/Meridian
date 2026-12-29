/** Pure narration helpers: sentence splitting, spoken-text
 * expansion, measured word timing lookup and resumable-position
 * shape. No audio happens here; the walk owns playback through
 * the shared voice channel. */
import { z } from "zod";

export function sentences(text: string): string[] {
  return (text.match(/[^.!?]+[.!?]+["']?\s*/g) ?? [text]).map((s) => s.trim()).filter(Boolean);
}
export function expandSpoken(text: string): string {
  return text.replace(/%/g, " percent").replace(/&/g, " and ").replace(/→/g, " leads to ");
}

export interface NarrationBlockTiming {
  text: string;
  start: number;
  end: number;
  /** Measured [start, end] seconds per word in `text`, in order. */
  words: readonly (readonly [number, number])[];
}
/** Which word is being spoken at `time`, from measured word
 * timings (forced alignment of the recorded audio). Null in a
 * pause between sentences. */
export function wordAtTime(
  blocks: readonly NarrationBlockTiming[],
  time: number,
): { block: number; word: number } | null {
  for (let b = 0; b < blocks.length; b++) {
    const block = blocks[b]!;
    if (time < block.start || time >= block.end) continue;
    for (let w = 0; w < block.words.length; w++) {
      const [start, end] = block.words[w]!;
      const next = block.words[w + 1]?.[0] ?? block.end;
      if (time >= start && (time < Math.max(end, next) || w === block.words.length - 1)) {
        return { block: b, word: w };
      }
    }
    return { block: b, word: 0 };
  }
  return null;
}

/** Fast-forward step for the narration player, in seconds. */
export const NARRATION_SKIP_SECONDS = 10;
export function skipAhead(time: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return time + NARRATION_SKIP_SECONDS;
  return Math.min(duration, time + NARRATION_SKIP_SECONDS);
}

/** On-device listening positions, one per topic. No child data
 * leaves the device; a finished topic resets to the start. */
export const NARRATION_RESUME_KEY = "meridian.forest-narration-resume.v1";
export const NarrationResumeSchema = z.record(z.string(), z.number().min(0));
export type NarrationResumeStore = z.infer<typeof NarrationResumeSchema>;
export function resumePosition(store: NarrationResumeStore, topicId: string, duration: number): number {
  const at = store[topicId] ?? 0;
  if (!Number.isFinite(at) || at <= 0) return 0;
  if (Number.isFinite(duration) && duration > 0 && at >= duration - 1) return 0;
  return at;
}
export function withResumePosition(
  store: NarrationResumeStore, topicId: string, time: number, duration: number,
): NarrationResumeStore {
  const next = { ...store };
  if (!Number.isFinite(time) || time <= 0 || (Number.isFinite(duration) && duration > 0 && time >= duration - 1)) {
    delete next[topicId];
  } else {
    next[topicId] = Math.round(time * 10) / 10;
  }
  return next;
}
