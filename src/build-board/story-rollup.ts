/**
 * Story rollup: tasks move independently, and a story only sits
 * in a state when its tasks are completely there. Dev Done with
 * testing In progress is a story In progress, never In review.
 *
 * Precedence, first match wins:
 *  1. no tasks -> Backlog (nothing started, nothing delivered)
 *  2. every task Done -> Done
 *  3. any task In progress -> In progress
 *  4. started (Done or In review) with a task still Backlog
 *     -> In progress (work remains that has not started)
 *  5. any task In review -> In review, even beside Blocked:
 *     review is the remaining work; the block rides as a flag.
 *  6. Blocked only when blocked work is all that remains
 *     (Done + Blocked, or every task Blocked) -> Blocked.
 *     Backlog + Blocked stays Backlog + flag: not started.
 *  7. otherwise (all Backlog, or Backlog + Blocked) -> Backlog
 *
 * Ratified precedence (council addendum, 2026-12-19):
 * InReview+Blocked = In review + flag; Backlog+Blocked =
 * Backlog + flag; Done+Blocked = Blocked; empty = Backlog
 * "no tasks"; Done+Backlog = In progress (remaining work).
 * Blocked outranks Done only; the flag carries the rest.
 *
 * The column is always derived here, never stored or dragged;
 * the card carries the composition badge and blocked flag so
 * a mixed story never reads as uniformly in its column.
 */
export type RollupColumn = "Backlog" | "Blocked" | "In progress" | "In review" | "Done";

export function rollupColumn(cols: readonly RollupColumn[]): RollupColumn {
  if (cols.length === 0) return "Backlog";
  if (cols.every((c) => c === "Done")) return "Done";
  if (cols.includes("In progress")) return "In progress";
  const started = cols.some((c) => c === "Done" || c === "In review");
  if (started && cols.includes("Backlog")) return "In progress";
  if (cols.includes("In review")) return "In review";
  if (cols.includes("Blocked") && (started || cols.every((c) => c === "Blocked"))) {
    return "Blocked";
  }
  return "Backlog";
}

const COMPOSITION_ORDER: RollupColumn[] = ["Done", "In progress", "In review", "Blocked", "Backlog"];

/** Composition badge, e.g. "2 Done · 1 Blocked"; empty is "no tasks". */
export function compositionBadge(cols: readonly RollupColumn[]): string {
  if (cols.length === 0) return "no tasks";
  return COMPOSITION_ORDER.filter((col) => cols.includes(col))
    .map((col) => `${cols.filter((c) => c === col).length} ${col}`)
    .join(" · ");
}
