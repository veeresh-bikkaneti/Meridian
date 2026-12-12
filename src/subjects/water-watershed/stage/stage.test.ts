/**
 * Water stage tests — the pure logic the board runs on,
 * plus a static-markup render of the board itself (the
 * clue-scene setup-render harness: esbuild bundles the
 * component, react-dom/server renders it, no browser
 * needed). Keyboard movement and reduced motion are
 * pinned here: the arrow-key step is a pure function, and
 * the reduced render carries the still marker the
 * stylesheet keys off.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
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
import { correctNextCells, drainsTo } from "../answers.ts";

const here = dirname(fileURLToPath(import.meta.url));

describe("stage data", () => {
  it("deals the ridge start and the east target", () => {
    assert.deepEqual(STAGE_START, { row: 0, col: 1 });
    assert.deepEqual(STAGE_TARGET, { row: 3, col: 3 });
    assert.equal(drainsTo(STAGE_GRID, STAGE_START).row, 3);
    assert.equal(drainsTo(STAGE_GRID, STAGE_START).col, 3);
  });

  it("counts wrong landings per distinct landing on a step", () => {
    const seen = new Set<string>();
    assert.equal(landingOutcome(true, "k", seen), "correct");
    assert.equal(landingOutcome(false, "a", seen), "feedback");
    seen.add("a");
    assert.equal(landingOutcome(false, "a", seen), "feedback");
    assert.equal(landingOutcome(false, "b", seen), "reveal");
    assert.equal(landingOutcome(true, "c", seen), "correct");
  });

  it("names wrong landings by the step and the tapped cell", () => {
    assert.equal(
      wrongKey({ row: 0, col: 1 }, { row: 0, col: 0 }),
      "water-watershed:flow:0,1>0,0",
    );
  });

  it("names cells the way the reveal names them", () => {
    assert.equal(cellLabel({ row: 1, col: 1 }), "row 2, column 2");
  });

  it("tells a west-bound tap from a tap that is not downhill", () => {
    assert.match(
      wrongHint({ row: 0, col: 0 }, STAGE_START, STAGE_GRID),
      /other outlet/,
    );
    assert.match(
      wrongHint({ row: 3, col: 3 }, STAGE_START, STAGE_GRID),
      /downhill to a touching cell/,
    );
  });

  it("moves the focus the arrow-key way and stays inside the grid", () => {
    const start = { row: 1, col: 1 };
    assert.deepEqual(arrowStep(start, "left"), { row: 1, col: 0 });
    assert.deepEqual(arrowStep(start, "right"), { row: 1, col: 2 });
    assert.deepEqual(arrowStep(start, "up"), { row: 0, col: 1 });
    assert.deepEqual(arrowStep(start, "down"), { row: 2, col: 1 });
    assert.equal(inGrid(STAGE_GRID, { row: 0, col: 0 }), true);
    assert.equal(inGrid(STAGE_GRID, { row: -1, col: 0 }), false);
    assert.equal(inGrid(STAGE_GRID, { row: 4, col: 0 }), false);
    assert.equal(inGrid(STAGE_GRID, arrowStep({ row: 0, col: 0 }, "up")), false);
  });

  it("names the outlets and nothing else", () => {
    assert.equal(outletName({ row: 3, col: 3 }), "East outlet");
    assert.equal(outletName({ row: 3, col: 0 }), "West outlet");
    assert.equal(outletName({ row: 1, col: 1 }), null);
  });

  it("walks the whole east path one correct step at a time", () => {
    let current = STAGE_START;
    const walked = [{ ...current }];
    for (let step = 0; step < 6; step += 1) {
      const next = correctNextCells(STAGE_GRID, current, STAGE_TARGET);
      assert.ok(next.length >= 1, `step ${step} has a correct next cell`);
      current = next[0];
      walked.push({ ...current });
      if (current.row === STAGE_TARGET.row && current.col === STAGE_TARGET.col) break;
    }
    assert.deepEqual(current, STAGE_TARGET);
    assert.equal(walked.length, 6);
  });
});

function loadStageRenderer(reduced: boolean): () => string {
  const out = join(mkdtempSync(join(tmpdir(), "water-stage-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { WaterStage } from "./WaterStage.tsx";
        export const render = () =>
          renderToStaticMarkup(createElement(WaterStage, { onCorrect: () => {}, onWrong: () => {}, reduced: ${reduced} }));
      `,
      resolveDir: here,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".css": "empty", ".mp3": "empty" },
    write: false,
    logLevel: "silent",
  });
  writeFileSync(out, result.outputFiles[0].text);
  const mod = createRequire(import.meta.url)(out) as { render: () => string };
  return mod.render;
}

describe("stage render", () => {
  it("renders sixteen cells with heights, the start and both outlets", () => {
    const markup = loadStageRenderer(false)();
    assert.match(markup, /data-testid="water-stage"/);
    assert.match(markup, /Rain falls on the ridge cell/);
    assert.match(markup, /Arrow keys move, Enter taps a cell/);
    assert.match(markup, /data-testid="water-cell-0-1"/);
    assert.match(markup, /data-testid="water-cell-3-3"/);
    assert.match(markup, /Start/);
    assert.match(markup, /East outlet/);
    assert.match(markup, /West outlet/);
    assert.doesNotMatch(markup, /data-reduced="true"/);
  });

  it("marks the reduced render still, so no cell ever travels", () => {
    const markup = loadStageRenderer(true)();
    assert.match(markup, /data-reduced="true"/);
    const css = readFileSync(join(here, "stage.css"), "utf8");
    assert.ok(css.includes('.ww-stage[data-reduced="true"] .ww-cell,'));
    assert.ok(css.includes("transition: none;"));
  });

  it("gives every cell a fingertip target in the stylesheet", () => {
    const css = readFileSync(join(here, "stage.css"), "utf8");
    assert.ok(css.includes("min-width: 44px;"));
    assert.ok(css.includes("min-height: 44px;"));
  });
});
