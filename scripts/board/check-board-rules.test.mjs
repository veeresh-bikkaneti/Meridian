import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  boardStateOf,
  assigneeOf,
  agentRegistry,
  WIP_LIMITS,
} from "../../src/build-board/project-board.ts";
import {
  boardRuleProblems,
  LEGACY_WARNING_BASELINE,
  STATE,
  WIP,
  warningBaselineProblems,
} from "./check-board-rules.mjs";

const board = (subtasks) => ({
  stories: [{ id: "edge-builds" }],
  subtasks: subtasks.map((s) => ({ story: "edge-builds", prs: [], owner: "edge", ...s })),
});

test("live ledger warnings match the legacy baseline exactly", () => {
  const ledger = JSON.parse(
    readFileSync(new URL("../../src/build-board/kanban.json", import.meta.url), "utf8"),
  );
  const { errors, warnings } = boardRuleProblems(ledger);
  assert.deepEqual(errors, []);
  assert.deepEqual(warningBaselineProblems(warnings), []);
  assert.equal(warnings.length, LEGACY_WARNING_BASELINE.length);
});

test("a new unclaimed Active card fails the ratchet", () => {
  const { warnings } = boardRuleProblems(
    board([{ num: "TD-99.1", col: "In progress", owner: "unassigned" }]),
  );
  const problems = warningBaselineProblems(warnings, []);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /new warning not in legacy baseline: TD-99\.1/);
});

test("a new WIP breach fails the ratchet, growth past baseline too", () => {
  const five = Array.from({ length: 5 }, (_, i) => ({ num: `TD-99.${i + 1}`, col: "In progress" }));
  const { warnings } = boardRuleProblems(board(five));
  assert.deepEqual(warnings.map((w) => w.key), ["wip:edge:Active:5"]);
  assert.match(warningBaselineProblems(warnings, [])[0], /new warning/);
  // Baselined at 5, a sixth card is a new key and fails.
  const six = boardRuleProblems(board([...five, { num: "TD-99.6", col: "In progress" }])).warnings;
  const problems = warningBaselineProblems(six, ["wip:edge:Active:5"]);
  assert.ok(problems.some((p) => /new warning/.test(p)));
});

test("fixing a baselined warning without shrinking the baseline fails", () => {
  const problems = warningBaselineProblems([], ["claim:TD-99.1"]);
  assert.deepEqual(problems, [
    "stale legacy baseline entry claim:TD-99.1: warning fixed, shrink the baseline",
  ]);
});

test("drift: script state/WIP/agent logic matches project-board.ts", () => {
  for (const [col, state] of Object.entries(STATE)) {
    assert.equal(boardStateOf(col).state, state, col);
  }
  assert.deepEqual(WIP, WIP_LIMITS);
  const stories = [{ id: "edge-builds" }, { id: "opera-reviews" }, { id: "arch-split" }];
  const registry = agentRegistry(stories);
  assert.deepEqual(registry, ["edge", "opera"]);
  // Script agent rule (registered owner else unassigned) agrees with assigneeOf.
  for (const owner of ["edge", "opera", "nobody", null]) {
    const scriptAgent = registry.includes(owner) ? owner : "unassigned";
    assert.equal(assigneeOf(owner, registry), scriptAgent);
  }
});
