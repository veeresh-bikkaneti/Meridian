/**
 * Wildlife narration player logic — pure seek/highlight math
 * over the measured word timings (narration-timings.ts), so
 * the recorded player component stays wiring only. The same
 * behavior moves onto the shared platform player after #975
 * lands (integrator); until then it lives in-fence behind
 * the existing narration port.
 */
import type { TimedParagraph } from "./narration-timings.ts";

/** Fast-forward jump, in seconds of narration. */
export const FAST_FORWARD_SECONDS = 10;

/** A saved position this close to either end restarts clean. */
const RESUME_EDGE_SECONDS = 2;

export interface WordPosition {
  paragraph: number;
  word: number;
}

/**
 * The word being spoken at `seconds`, or null before the
 * first word / after the last. Gaps between words keep the
 * previous word lit, so the highlight never flickers off
 * mid-sentence.
 */
export function wordAtTime(
  paragraphs: readonly TimedParagraph[],
  seconds: number,
): WordPosition | null {
  let found: WordPosition | null = null;
  for (let p = 0; p < paragraphs.length; p += 1) {
    const words = paragraphs[p]!.words;
    for (let w = 0; w < words.length; w += 1) {
      if (words[w]!.start <= seconds) found = { paragraph: p, word: w };
      else return found;
    }
  }
  const last = paragraphs[paragraphs.length - 1]?.words.at(-1);
  if (last && seconds > last.end + RESUME_EDGE_SECONDS) return null;
  return found;
}

/** Start second of a paragraph, for read-from-here. */
export function paragraphStart(
  paragraphs: readonly TimedParagraph[],
  paragraph: number,
): number {
  return paragraphs[paragraph]?.words[0]?.start ?? 0;
}

/** Fast-forward target, clamped inside the recording. */
export function skipTarget(
  seconds: number,
  duration: number,
  jump: number = FAST_FORWARD_SECONDS,
): number {
  if (!Number.isFinite(duration) || duration <= 0) return Math.max(0, seconds);
  return Math.min(Math.max(0, seconds + jump), duration);
}

/**
 * Where a returning learner resumes: the saved position,
 * unless it is missing, invalid, or so close to the start
 * or end that restarting is the honest resume.
 */
export function resumePosition(
  saved: number | null | undefined,
  duration: number,
): number {
  if (saved === null || saved === undefined || !Number.isFinite(saved)) {
    return 0;
  }
  if (saved < RESUME_EDGE_SECONDS) return 0;
  if (Number.isFinite(duration) && duration > 0 && saved > duration - RESUME_EDGE_SECONDS) {
    return 0;
  }
  return saved;
}

/**
 * On-device listening position per topic. Storage stays on
 * the device through the progress envelope (progress.ts);
 * no child data leaves it.
 */
export interface NarrationPositionPort {
  loadNarrationPosition(topicId: string): number | null;
  saveNarrationPosition(topicId: string, seconds: number): void;
}
