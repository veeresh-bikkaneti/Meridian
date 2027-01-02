/** Pure narration helpers: sentence splitting, spoken-text
 * expansion, measured word timing lookup and resumable-position
 * shape. No audio happens here; the walk owns playback through
 * the shared voice channel. */
import { z } from "zod";

export function sentences(text: string): string[] {
  // Decimals (3.14, 4.5 feet) are not sentence ends: a dot between
  // digits never splits, so speech never reads "three. fourteen."
  const guarded = text.replace(/(\d)\.(\d)/g, "$1\u0001$2");
  return (guarded.match(/[^.!?]+[.!?]+["']?\s*/g) ?? [guarded])
    .map((s) => s.replace(/\u0001/g, ".").trim()).filter(Boolean);
}

/** One listenable text surface: stable id + the exact words shown. */
export interface SpeechSegment { id: string; text: string }

/** Every readable lesson surface as a listenable segment, so no
 * study-guide text is read-only: checklist, vocabulary, workflow
 * step captions, guided practice and its hint. Lesson paragraphs
 * and quiz text join at render time in the walk. */
export function lessonSpeechSegments(
  lesson: { vocabulary: readonly { term: string; plainMeaning: string }[];
    guidedPractice: { workedExample: string; tryWithHints: string } },
  prose: { checklist: readonly string[];
    flow: readonly { title: string; caption: string }[] },
  practice: { prompt: string; hint: string },
): SpeechSegment[] {
  return [
    ...prose.checklist.map((text, i) => ({ id: `checklist-${i}`, text })),
    ...lesson.vocabulary.map((v, i) => ({ id: `vocab-${i}`, text: `${v.term}: ${v.plainMeaning}.` })),
    ...prose.flow.map((f, i) => ({ id: `flow-${i}`, text: `${f.title}. ${f.caption}` })),
    { id: "worked-example", text: lesson.guidedPractice.workedExample },
    { id: "try-with-hints", text: lesson.guidedPractice.tryWithHints },
    { id: "practice-prompt", text: practice.prompt },
    { id: "practice-hint", text: practice.hint },
  ];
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
