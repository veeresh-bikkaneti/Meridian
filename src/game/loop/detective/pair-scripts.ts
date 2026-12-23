/** Pair moment derivation per case surface (FW-09.10).
 * Answer-blind: moments name the beat, never the answer, clue,
 * or target. The spoken line per moment is the shared dialogue
 * clip (components/ui/pair-clip-line.ts), not a per-surface
 * script. */
export type PairSurface = "flags" | "expedition" | "review-misses";
export type PairMoment = "open" | "question" | "correct" | "wrong" | "finished" | "unsolved";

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
