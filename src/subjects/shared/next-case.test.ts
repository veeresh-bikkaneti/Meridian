/**
 * PT-2 AC-4 at unit level: the last solve ends the set; next
 * never wraps a finished set back to puzzle 1. A replay still
 * advances (wrap included), and an unfinished set advances to
 * the next unsolved puzzle.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isBandComplete, nextCaseOutcome } from "./next-case.ts";

const IDS = ["a", "b", "c"];

describe("nextCaseOutcome (PT-2 AC-4)", () => {
  it("ends the set when the last puzzle was just solved, from any position", () => {
    for (const current of [0, 1, 2]) {
      assert.deepEqual(nextCaseOutcome(IDS, ["a", "b", "c"], current, false), {
        kind: "end",
      });
    }
  });

  it("never wraps a finished set to puzzle 1", () => {
    const outcome = nextCaseOutcome(IDS, ["c", "a", "b"], 2, false);
    assert.notDeepEqual(outcome, { kind: "case", index: 0 });
    assert.equal(outcome.kind, "end");
  });

  it("advances to the next unsolved puzzle while the set is unfinished", () => {
    assert.deepEqual(nextCaseOutcome(IDS, ["a", "b"], 1, false), {
      kind: "case",
      index: 2,
    });
    assert.deepEqual(nextCaseOutcome(IDS, ["b"], 2, false), {
      kind: "case",
      index: 0,
    });
  });

  it("a replay of a complete band advances instead of ending again", () => {
    assert.deepEqual(nextCaseOutcome(IDS, ["a", "b", "c"], 2, true), {
      kind: "case",
      index: 0,
    });
  });

  it("an empty band is never complete and never ends", () => {
    assert.equal(isBandComplete([], []), false);
    assert.deepEqual(nextCaseOutcome([], [], 0, false), { kind: "case", index: 0 });
  });
});
