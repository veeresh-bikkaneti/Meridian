/**
 * The Mental Math card riddle — the owner's starter set verbatim,
 * one joke per day on a deterministic rotation, every row naming
 * its static clip. Plain Node test runner, relative imports only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { MENTAL_MATH_RIDDLES, riddleForDay, riddleForToday } from "./mental-math-riddle.ts";

it("the starter set is the owner's four jokes, verbatim", () => {
  assert.deepEqual(
    MENTAL_MATH_RIDDLES.map((r) => r.text),
    [
      "Why was math sad? Because it had too many problems.",
      "Why did 6 run away from 7? Because 7, 8, 9!",
      "What did the zero say to the eight? Nice belt!",
      "What do you call a number that can't sit still? A roamin' numeral.",
    ],
  );
});

it("every riddle names a distinct static clip", () => {
  const clips = MENTAL_MATH_RIDDLES.map((r) => r.clip);
  assert.equal(new Set(clips).size, clips.length);
  for (const clip of clips) assert.match(clip, /^riddle-\d+\.mp3$/);
});

it("rotation is one joke per day and wraps", () => {
  const seen = [0, 1, 2, 3].map((d) => riddleForDay(d).text);
  assert.equal(new Set(seen).size, 4);
  assert.equal(riddleForDay(4).text, riddleForDay(0).text);
  assert.equal(riddleForDay(-1).text, riddleForDay(3).text);
  // Same day, same joke; the next day rotates.
  const day = new Date("2026-12-10T12:00:00Z");
  assert.equal(riddleForToday(day).text, riddleForToday(new Date("2026-12-10T23:00:00Z")).text);
  assert.notEqual(riddleForToday(day).text, riddleForToday(new Date("2026-12-11T12:00:00Z")).text);
});
