import assert from "node:assert/strict";
import test from "node:test";
import { geodetectiveConfig } from "../age-profile/difficulty.ts";
import { clueLockNote, detectiveRulesLine } from "./rules-copy.ts";

test("rules line matches every band deal exactly", () => {
  assert.match(detectiveRulesLine(geodetectiveConfig("7-10")!, "solve."), /^Six guesses, one mystery place\. You start with three clues\. Each guess before your last unlocks another clue, until all five are open — solve\.$/);
  for (const band of ["10-18", "18+"] as const) {
    assert.match(detectiveRulesLine(geodetectiveConfig(band)!, "solve."), /^Five guesses, one mystery place\. You start with one clue\./);
  }
});

test("never promises an unlock past the last clue or last guess", () => {
  const line = detectiveRulesLine(geodetectiveConfig("7-10")!, "x");
  assert.doesNotMatch(line, /each guess unlocks another —/i);
  assert.match(line, /before your last/);
  assert.match(line, /until all five are open/);
});

test("locked notes are true per card position", () => {
  assert.equal(clueLockNote(1, 2), "Unlocked — opening next.");
  assert.equal(clueLockNote(2, 2), "Unlocks after your next guess.");
  assert.equal(clueLockNote(4, 2), "Unlocks after more guesses.");
});
