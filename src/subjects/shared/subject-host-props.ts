/**
 * subject-host-props.ts — the subject pair's prop whitelist.
 *
 * Mirrors src/game/loop/detective/detective-host-props.ts: answer-
 * blindness is structural. SubjectCase holds the item, the answer and
 * every pick evaluation — the pair receives NONE of it. This module is
 * the single construction site for the subject host's props, and its
 * key list is the contract a unit test pins: exactly three fields,
 * each a boolean derived from the case's own flow state —
 *
 * - solved:    the current item is solved (a correct pick landed).
 * - wrongPick: an unsolved wrong pick stands (SubjectCase's `picked`
 *              is set only by a wrong pick and cleared on a solve).
 * - finished:  the solved item is the band's LAST item. The host —
 *              not this builder — owns the first-time-per-mount
 *              guard, because the guard is about the host's mount.
 *
 * There is no item, no item id, no answer, no choice, and no band in
 * the shape: a caller cannot pass one through this builder without a
 * type error.
 *
 * Signals: the host edge-detects the props into "open" /
 * "correct" / "wrong" / "finished" and plays the shared
 * dialogue clip for that moment (pair-clip.tsx); no recorded
 * manifest line is requested from a subject case any more.
 */

export interface SubjectDetectiveHostProps {
  solved: boolean;
  wrongPick: boolean;
  finished: boolean;
}

/** The exact key set, in construction order — pinned by the props test. */
export const SUBJECT_HOST_PROP_KEYS = [
  "solved",
  "wrongPick",
  "finished",
] as const;

/**
 * Build the host props from the case's own flow state. The input type
 * is deliberately the same narrow shape: nothing else can cross.
 */
export function buildSubjectDetectiveHostProps(
  input: SubjectDetectiveHostProps,
): SubjectDetectiveHostProps {
  return {
    solved: input.solved,
    wrongPick: input.wrongPick,
    finished: input.finished,
  };
}

export type SubjectCaseSignal = "open" | "correct" | "wrong" | "finished";

/**
 * Edge detection over the prop stream: which signals, if any, this
 * prop change carries, in firing order. A last-item solve raises
 * solved AND finished in the same render: it carries BOTH signals —
 * "correct" first, then "finished"; the host shows the finished
 * clip for that final beat.
 * "open" is not detected here: it is the host's mount itself.
 */
export function subjectSignalsFor(
  prev: SubjectDetectiveHostProps,
  next: SubjectDetectiveHostProps,
): SubjectCaseSignal[] {
  const signals: SubjectCaseSignal[] = [];
  if (next.solved && !prev.solved) signals.push("correct");
  if (next.finished && !prev.finished) signals.push("finished");
  if (next.wrongPick && !prev.wrongPick) signals.push("wrong");
  return signals;
}
