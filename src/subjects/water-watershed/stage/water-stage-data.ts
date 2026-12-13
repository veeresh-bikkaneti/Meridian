/**
 * Water stage data — the pure logic the flow-trace board
 * runs on. The board is a height grid; the player taps the
 * downhill path from the ridge cell to the east outlet.
 *
 * Wrong counting is per step (the shell's rounds): the
 * first distinct wrong landing on a step is feedback, the
 * second distinct wrong landing on the same step is the
 * shell's reveal, naming the correct next cell. A repeat
 * of an already-seen wrong landing stays feedback. The
 * caller owns the seen set and adds each wrong key after
 * the outcome is read — landingOutcome never mutates it.
 */
import {
  OUTLET_GRID,
  OUTLET_START,
  EAST_OUTLET,
  outletNameFor,
  neighboursOf,
  type ElevationGrid,
  type GridCell,
} from "../answers.ts";

/** The board's grid, start and target, shared with the tests. */
export const STAGE_GRID: ElevationGrid = OUTLET_GRID;
export const STAGE_START: GridCell = OUTLET_START;
export const STAGE_TARGET: GridCell = EAST_OUTLET;

/** What one landing means for the shell. */
export type LandingOutcome = "correct" | "feedback" | "reveal";

/**
 * The outcome of a landing. Correct landings win the step.
 * A wrong landing already seen stays feedback; a second
 * distinct wrong landing on the same step reveals.
 */
export const landingOutcome = (
  isCorrect: boolean,
  key: string,
  seen: ReadonlySet<string>,
): LandingOutcome => {
  if (isCorrect) return "correct";
  if (seen.has(key)) return "feedback";
  return seen.size === 0 ? "feedback" : "reveal";
};

/** The key that names one wrong landing: from-cell to tapped cell. */
export const wrongKey = (current: GridCell, tapped: GridCell): string =>
  `water-watershed:flow:${current.row},${current.col}>${tapped.row},${tapped.col}`;

/** A cell named the way the reveal names it: "row 2, column 2". */
export const cellLabel = (cell: GridCell): string =>
  `row ${cell.row + 1}, column ${cell.col + 1}`;

/** The feedback line for a wrong landing on this step. */
export const wrongHint = (
  tapped: GridCell,
  current: GridCell,
  grid: ElevationGrid,
): string => {
  const height = grid.rows[current.row][current.col];
  const isNeighbour = neighboursOf(grid, current).some(
    (cell) => cell.row === tapped.row && cell.col === tapped.col,
  );
  const isLower = grid.rows[tapped.row][tapped.col] < height;
  if (isNeighbour && isLower) {
    return "That way runs to the other outlet. Try a lower neighbour that still runs east.";
  }
  return "Water only runs downhill to a touching cell. Try a lower neighbour.";
};

/** The four arrow-key steps across the grid. */
export const arrowStep = (
  cell: GridCell,
  key: "up" | "down" | "left" | "right",
): GridCell => {
  switch (key) {
    case "up":
      return { row: cell.row - 1, col: cell.col };
    case "down":
      return { row: cell.row + 1, col: cell.col };
    case "left":
      return { row: cell.row, col: cell.col - 1 };
    case "right":
      return { row: cell.row, col: cell.col + 1 };
  }
};

/** Whether a cell stays inside the grid. */
export const inGrid = (grid: ElevationGrid, cell: GridCell): boolean =>
  cell.row >= 0 &&
  cell.row < grid.rows.length &&
  cell.col >= 0 &&
  cell.col < grid.rows[0].length;

/** The outlet a cell drains to, named for the board — derived from
 *  the answers' outletNameFor, with the sentence's "The " dropped
 *  and the first letter capitalised, so the two namings cannot drift. */
export const outletName = (cell: GridCell): string | null => {
  const name = outletNameFor(cell);
  if (name === null) return null;
  return name.replace(/^The /, "").replace(/^\w/, (c) => c.toUpperCase());
};
