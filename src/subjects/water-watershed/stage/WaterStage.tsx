/**
 * Water flow trace (Ages 10-18): the height-grid puzzle.
 * The shell owns the page, header, progress and lose-reveal
 * counting; this stage is a component slotted into it and
 * only reports correct/wrong through the callbacks.
 *
 * Clarity rule: THE QUESTION stands first, in plain words,
 * before any gesture instruction, so a first-time player can
 * say what they are trying to find before touching anything.
 *
 * Gesture: rain falls on the ridge cell. Tap the downhill
 * path — each tap must be a touching cell lower than the
 * one the rain sits on — until the rain reaches an outlet.
 * A tap that runs to the west outlet, or that is not
 * downhill to a touching cell, is a wrong landing: the
 * first distinct wrong on a step is feedback in the board,
 * the second distinct wrong on the same step is the shell's
 * reveal, naming the correct next cell. The board never
 * moves a cell by itself: there is no animated travel, so
 * the reduced-motion flag changes nothing about the play —
 * the still marker is still pinned in the stylesheet and
 * the tests, the way the soil stage pins it.
 *
 * Imported only by case-config.tsx, which the registry
 * reaches through the subject module's dynamic load() — so
 * it rides the lazy subjects chunk, not the entry.
 */
import { useRef, useState } from "react";
import "./stage.css";
import { correctNextCells, type GridCell } from "../answers.ts";
import {
  STAGE_GRID,
  STAGE_START,
  STAGE_TARGET,
  arrowStep,
  cellLabel,
  inGrid,
  landingOutcome,
  outletName,
  wrongHint,
  wrongKey,
} from "./water-stage-data.ts";

export function WaterStage({
  onCorrect,
  onWrong,
  reduced,
}: {
  onCorrect: () => void;
  onWrong: (value: string, revealAnswer?: string) => void;
  reduced: boolean;
}): React.ReactElement {
  const [path, setPath] = useState<GridCell[]>([STAGE_START]);
  const [hint, setHint] = useState("");
  const [won, setWon] = useState(false);
  // Distinct wrong landings on the current step only; a new
  // step starts with a fresh set because the key names the
  // step's start cell.
  const wrongKeysRef = useRef<Set<string>>(new Set());
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const current = path[path.length - 1];
  const correct = correctNextCells(STAGE_GRID, current, STAGE_TARGET);
  const onPath = (cell: GridCell): boolean =>
    path.some((p) => p.row === cell.row && p.col === cell.col);

  const tapCell = (cell: GridCell): void => {
    if (won) return;
    if (onPath(cell)) return;
    const key = wrongKey(current, cell);
    const isCorrect = correct.some((c) => c.row === cell.row && c.col === cell.col);
    const outcome = landingOutcome(isCorrect, key, wrongKeysRef.current);
    if (outcome === "correct") {
      wrongKeysRef.current.clear();
      const next = [...path, cell];
      setPath(next);
      setHint("");
      if (cell.row === STAGE_TARGET.row && cell.col === STAGE_TARGET.col) {
        setWon(true);
        onCorrect();
      }
      return;
    }
    setHint(wrongHint(cell, current, STAGE_GRID));
    if (outcome === "reveal") {
      const first = correct[0];
      onWrong(key, first ? `the cell in ${cellLabel(first)}` : undefined);
      return;
    }
    wrongKeysRef.current.add(key);
    onWrong(key);
  };

  const moveFocus = (cell: GridCell, key: "up" | "down" | "left" | "right"): void => {
    const next = arrowStep(cell, key);
    if (!inGrid(STAGE_GRID, next)) return;
    cellRefs.current.get(`${next.row},${next.col}`)?.focus();
  };

  const rows = STAGE_GRID.rows;

  return (
    <div
      className="ww-stage"
      data-testid="water-stage"
      data-reduced={reduced ? "true" : "false"}
    >
      <p className="ww-question" data-testid="water-question">
        Rain falls on the ridge cell. Tap the downhill path to the outlet it reaches.
      </p>
      <p className="ww-keys" data-testid="water-keys">
        Arrow keys move, Enter taps a cell.
      </p>
      <div className="ww-grid" data-testid="water-grid">
        {rows.map((row, r) =>
          row.map((height, c) => {
            const cell = { row: r, col: c };
            const name = outletName(cell);
            const isCurrent = current.row === r && current.col === c;
            const isStart = STAGE_START.row === r && STAGE_START.col === c;
            const classes = [
              "ww-cell",
              onPath(cell) ? "ww-path" : "",
              isCurrent ? "ww-current" : "",
              name ? "ww-outlet" : "",
            ]
              .filter(Boolean)
              .join(" ");
            const label = `Row ${r + 1}, column ${c + 1}, height ${height}${isStart ? ", start" : ""}${name ? `, ${name}` : ""}${onPath(cell) ? ", on the path" : ""}`;
            return (
              <button
                key={`${r},${c}`}
                type="button"
                data-testid={`water-cell-${r}-${c}`}
                aria-label={label}
                className={classes}
                ref={(el) => {
                  if (el) cellRefs.current.set(`${r},${c}`, el);
                  else cellRefs.current.delete(`${r},${c}`);
                }}
                onClick={() => tapCell(cell)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    moveFocus(cell, "up");
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    moveFocus(cell, "down");
                  } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    moveFocus(cell, "left");
                  } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    moveFocus(cell, "right");
                  }
                }}
              >
                <span className="ww-height">{height}</span>
                {isStart ? <span className="ww-tag">Start</span> : null}
                {name ? <span className="ww-tag">{name}</span> : null}
              </button>
            );
          }),
        )}
      </div>
      <p className="ww-hint" role="status" data-testid="water-hint">
        {hint}
      </p>
      {won ? (
        <p className="ww-win" data-testid="water-win">
          The rain reaches the east outlet.
        </p>
      ) : null}
      <p className="ww-note" data-testid="water-note">
        Water always runs to the lowest touching cell. The outlet it reaches is the answer —
        the east outlet or the west outlet.
      </p>
    </div>
  );
}
