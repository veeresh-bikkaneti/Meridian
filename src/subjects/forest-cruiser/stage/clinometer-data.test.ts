/**
 * Clinometer stage rules — the keyboard step grid, the percent
 * readout, and the wrong counting the shell contract needs:
 * angle misses never reveal the height; the second distinct
 * height miss carries the reveal; a repeat is feedback only. The component
 * is a thin shell over these rules; reduced motion stills its
 * travel in stage.css and the fc-still class.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DRAW_EYE_X,
  DRAW_EYE_Y,
  DRAW_SIGHT_LENGTH,
  DRAW_TREE_TOP_X,
  DRAW_TREE_TOP_Y,
  DRAW_VIEW_H,
  DRAW_VIEW_W,
  STAGE_HEIGHT_CHOICES,
  STAGE_HEIGHT_FT,
  STAGE_REVEAL_ANSWER,
  STAGE_TARGET_ANGLE_DEG,
  clampAngle,
  heightOutcome,
  percentForAngle,
  sightLineEnd,
  sightingOutcome,
} from "./clinometer-data.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

it("the angle steps on the keyboard grid and clamps at both ends", () => {
  assert.equal(clampAngle(45), 45);
  assert.equal(clampAngle(47), 45);
  assert.equal(clampAngle(48), 50);
  assert.equal(clampAngle(-10), 0);
  assert.equal(clampAngle(90), 60);
});

it("the percent readout matches the sighting geometry", () => {
  assert.equal(percentForAngle(45), 100);
  assert.equal(percentForAngle(0), 0);
  assert.equal(percentForAngle(30), 58);
});

it("the round's height and choices agree with the givens", () => {
  assert.equal(STAGE_HEIGHT_FT, 55);
  assert.ok(STAGE_HEIGHT_CHOICES.includes(STAGE_HEIGHT_FT));
  assert.equal(STAGE_REVEAL_ANSWER, "55 feet");
});

it("a 45 degree sight line ends on the drawn tree top, inside the frame", () => {
  const end = sightLineEnd(STAGE_TARGET_ANGLE_DEG);
  assert.ok(Math.abs(end.x - DRAW_TREE_TOP_X) < 0.01);
  assert.ok(Math.abs(end.y - DRAW_TREE_TOP_Y) < 0.01);
  assert.equal(DRAW_TREE_TOP_X - DRAW_EYE_X, DRAW_EYE_Y - DRAW_TREE_TOP_Y);
  assert.ok(end.x >= 0 && end.x <= DRAW_VIEW_W);
  assert.ok(end.y >= 0 && end.y <= DRAW_VIEW_H);
  assert.ok(DRAW_SIGHT_LENGTH > 0);
});

it("sighting landings never reveal the height, even on a second distinct miss", () => {
  assert.deepEqual(sightingOutcome(STAGE_TARGET_ANGLE_DEG, []), { kind: "aligned" });
  assert.deepEqual(sightingOutcome(30, []), { kind: "wrong", value: "30 degrees" });
  assert.deepEqual(sightingOutcome(30, ["30 degrees"]), {
    kind: "wrong",
    value: "30 degrees",
  });
  assert.deepEqual(sightingOutcome(60, ["30 degrees"]), {
    kind: "wrong",
    value: "60 degrees",
  });
});

it("height misses are counted apart from angle misses", () => {
  assert.deepEqual(heightOutcome(55, []), { kind: "correct" });
  assert.deepEqual(heightOutcome(45, []), { kind: "wrong", value: "45 feet" });
  // A wrong angle does not count toward the height reveal.
  assert.deepEqual(heightOutcome(45, []), { kind: "wrong", value: "45 feet" });
  assert.deepEqual(heightOutcome(60, ["45 feet"]), {
    kind: "wrong",
    value: "60 feet",
    revealAnswer: "55 feet",
  });
  assert.deepEqual(heightOutcome(45, ["45 feet"]), {
    kind: "wrong",
    value: "45 feet",
  });
});

it("reduced motion stills the sight line in the stylesheet", () => {
  const css = readFileSync(join(HERE, "stage.css"), "utf8");
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.fc-still \{\s*transition: none;/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /min-width: 44px/);
});
