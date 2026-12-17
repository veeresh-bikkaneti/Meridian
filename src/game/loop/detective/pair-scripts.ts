/** Contextual pair scripts per case surface (FW-09.10).
 * Fresh lines per surface — never one reused script. Answer-blind:
 * lines name the moment, never the answer, clue, or target.
 * Two jobs: celebrate (correct/finished) and cheer up
 * (wrong/unsolved — kind, encouraging, never blaming).
 * Question lines are templates: the host speaks the question text
 * itself (read aloud), the pair only frames it. */
export type PairSurface =
  | "geo" | "subject" | "cold-trail" | "flags" | "capitals"
  | "expedition" | "review-misses";
export type PairMoment = "open" | "question" | "correct" | "wrong" | "finished" | "unsolved";
export interface PairLine { who: "holmes" | "watson"; text: string; gesture: string }
const L = (who: PairLine["who"], text: string, gesture: string): PairLine => ({ who, text, gesture });
export const PAIR_SCRIPTS: Record<PairSurface, Record<PairMoment, PairLine>> = {
  geo: {
    open: L("holmes", "Hey kids, a new case on the map. Let's find the clues together!", "walk-in"),
    question: L("watson", "Listen to the clue, then tap where you think it is.", "notebook"),
    correct: L("holmes", "You found it! Splendid detective work!", "jump"),
    wrong: L("watson", "Good try! Every detective checks the clues again. You've got this.", "thumbs-up"),
    finished: L("holmes", "Case closed! Give yourself a high five!", "high-five"),
    unsolved: L("watson", "That was a tricky one. You worked hard, and that's what matters.", "nod"),
  },
  subject: {
    open: L("watson", "Hey kids, a new subject case. Ready when you are!", "walk-in"),
    question: L("holmes", "Read the question with me, then choose your answer.", "point"),
    correct: L("watson", "Brilliant! That's exactly right!", "clap"),
    wrong: L("holmes", "Nearly! Have another look — I believe in you.", "thumbs-up"),
    finished: L("watson", "Finished! What a fine piece of work!", "high-five"),
    unsolved: L("holmes", "A tough case today. We'll crack the next one together.", "nod"),
  },
  "cold-trail": {
    open: L("holmes", "Hey kids, the trail is cold, but we're on it. Let's go!", "walk-in"),
    question: L("watson", "Hear the witness out, then pick your next step.", "notebook"),
    correct: L("holmes", "The trail is warm again — well spotted!", "jump"),
    wrong: L("watson", "No harm done. Detectives follow lots of trails. Try again!", "thumbs-up"),
    finished: L("holmes", "Trail followed to the end. Case closed!", "clap"),
    unsolved: L("watson", "Some trails take time. You did your best, and it counts.", "nod"),
  },
  flags: {
    open: L("watson", "Hey kids, flags up! Can you spot the right one?", "walk-in"),
    question: L("holmes", "Look at the colours and shapes, then tap your flag.", "point"),
    correct: L("watson", "That's the one! Sharp eyes!", "jump"),
    wrong: L("holmes", "Close! Compare the colours once more — you can do it.", "thumbs-up"),
    finished: L("watson", "All flags found. Wonderful work!", "high-five"),
    unsolved: L("holmes", "Flags can be tricky twins. Good effort today.", "nod"),
  },
  capitals: {
    open: L("holmes", "Hey kids, capital cities today. Let's explore!", "walk-in"),
    question: L("watson", "Hear the city clue, then choose its home.", "notebook"),
    correct: L("holmes", "Spot on! That capital is yours!", "clap"),
    wrong: L("watson", "Good guess! Think of the map again — nearly there.", "thumbs-up"),
    finished: L("holmes", "Every capital found. Case closed!", "high-five"),
    unsolved: L("watson", "A hard set today. You kept going, and that matters.", "nod"),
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
 * celebrate/cheer-up into the next round. Cold trail: locking a
 * ring or discarding a draft is neither correct nor wrong — only
 * the interception verdict celebrates or cheers up. */
export function coldTrailPairMoment(revealed: boolean, caught: boolean): PairMoment {
  if (!revealed) return "question";
  return caught ? "finished" : "unsolved";
}
export function flagsPairMoment(solved: boolean, misses: number, picked: boolean): PairMoment {
  if (solved) return "correct";
  if (misses >= 3) return "unsolved";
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
