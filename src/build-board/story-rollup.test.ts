import assert from "node:assert/strict";
import test from "node:test";
import { compositionBadge, rollupColumn, type RollupColumn } from "./story-rollup.ts";

/** Negative matrix: every row is a story that must NOT move up early. */
const MATRIX: [RollupColumn[], RollupColumn][] = [
  [[], "Backlog"],
  [["Backlog"], "Backlog"],
  [["Backlog", "Backlog"], "Backlog"],
  [["Done", "Backlog"], "In progress"],
  [["In review", "Backlog"], "In progress"],
  [["In review", "In progress"], "In progress"],
  [["Done", "In progress"], "In progress"],
  [["Done", "In review"], "In review"],
  [["In review", "In review"], "In review"],
  [["Done", "Done"], "Done"],
  [["Done"], "Done"],
  // Blocked precedence: column is the remaining work. Review
  // beside Blocked stays In review (+ flag); Blocked is the
  // column only when blocked work is all that remains.
  [["Blocked"], "Blocked"],
  [["Blocked", "Blocked"], "Blocked"],
  [["Done", "Blocked"], "Blocked"],
  [["In review", "Blocked"], "In review"],
  [["Done", "In review", "Blocked"], "In review"],
  [["Blocked", "Backlog"], "Backlog"],
  [["Blocked", "In progress"], "In progress"],
  [["Done", "Done", "Backlog", "Blocked"], "In progress"],
];

test("story rollup negative matrix", () => {
  for (const [cols, want] of MATRIX) {
    assert.equal(rollupColumn(cols), want, cols.join("+") || "(empty)");
    assert.equal(rollupColumn([...cols].reverse()), want, `reversed ${cols.join("+")}`);
  }
});

test("composition badge names every mixed state, empty is no tasks", () => {
  assert.equal(compositionBadge(["Done", "Done", "Blocked"]), "2 Done · 1 Blocked");
  assert.equal(compositionBadge(["In review", "Blocked"]), "1 In review · 1 Blocked");
  assert.equal(compositionBadge(["Backlog", "Blocked"]), "1 Blocked · 1 Backlog");
  assert.equal(compositionBadge([]), "no tasks");
});
