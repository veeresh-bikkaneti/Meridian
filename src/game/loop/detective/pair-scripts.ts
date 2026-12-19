/** Contextual pair scripts per case surface (FW-09.10).
 * Fresh lines per surface — never one reused script. Answer-blind:
 * lines name the moment, never the answer, clue, or target.
 * Two jobs: celebrate (correct/finished) and cheer up
 * (wrong/unsolved — kind, encouraging, never blaming).
 * Question lines are templates: the host speaks the question text
 * itself (read aloud), the pair only frames it. */
export type PairSurface = "flags" | "expedition" | "review-misses";
export type PairMoment = "open" | "question" | "correct" | "wrong" | "finished" | "unsolved";
export interface PairLine { who: "holmes" | "watson"; text: string; gesture: string }
const L = (who: PairLine["who"], text: string, gesture: string): PairLine => ({ who, text, gesture });
export const PAIR_SCRIPTS: Record<PairSurface, Record<PairMoment, PairLine>> = {
  flags: {
    open: L("watson", "Hey kids, flags up! Can you spot the right one?", "walk-in"),
    question: L("holmes", "Look at the colours and shapes, then tap your flag.", "point"),
    correct: L("watson", "That's the one! Sharp eyes!", "jump"),
    wrong: L("holmes", "Close! Compare the colours once more — you can do it.", "thumbs-up"),
    finished: L("watson", "All flags found. Wonderful work!", "high-five"),
    unsolved: L("holmes", "Flags can be tricky twins. Good effort today.", "nod"),
  },
  expedition: {
    open: L("watson", "Hey kids, expedition time. Boots on, eyes open!", "walk-in"),
    question: L("holmes", "Read the next step aloud with me, then decide.", "point"),
    correct: L("watson", "Onward! Great exploring!", "jump"),
    wrong: L("holmes", "A wrong turn is part of exploring. Let's look again.", "thumbs-up"),
    finished: L("watson", "Expedition complete. What an adventure!", "clap"),
    unsolved: L("holmes", "We didn't reach the end today, but what a journey.", "nod"),
  },
  "review-misses": {
    open: L("holmes", "Hey kids, let's revisit a few clues together. No rush.", "walk-in"),
    question: L("watson", "Read it once more, slowly. You've seen this before.", "notebook"),
    correct: L("holmes", "You remembered! That's real learning!", "jump"),
    wrong: L("watson", "Still tricky — that's okay. One more look together.", "thumbs-up"),
    finished: L("holmes", "Review done. Your memory is getting stronger!", "high-five"),
    unsolved: L("watson", "We'll meet these again. You tried, and that helps.", "nod"),
  },
};

/** Single moment derivation per surface (fix round 3): one pure
 * function owns the moment, so no stale action state can carry a
 * celebrate/cheer-up into the next round. Cold Trail is not wired in v1 (review ruling). */
export function flagsPairMoment(solved: boolean, misses: number, picked: boolean): PairMoment {
  if (solved) return "correct";
  if (misses >= 3 && picked) return "unsolved";
  return picked ? "wrong" : "question";
}
export function expeditionPairMoment(
  phase: "aim" | "story" | "done" | "summary",
  lastHit: boolean | undefined,
  summaryHits?: number,
): PairMoment {
  if (phase === "aim") return "question";
  if (phase === "summary") return (summaryHits ?? 0) > 0 ? "finished" : "unsolved";
  return lastHit ? "correct" : "wrong";
}
