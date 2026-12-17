/**
 * Shared validator helpers — direct pins, so a helper that stops
 * flagging fails here even if every subject suite stays green
 * (round-3 review on PR #715: findLiteralYear, childStrings and
 * loadStillIds could each be broken without any test noticing).
 * Plain Node test runner, relative imports only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  assertNoFitNote,
  childStrings,
  findGiveaway,
  findGiveawayIn,
  findLiteralYear,
  loadClipIds,
  loadStillIds,
  type ValidateAnswer,
} from "./validate-helpers.ts";

const ANSWER: ValidateAnswer = {
  prompt: "A tape around a trunk reads 31.4 inches. How wide is it across?",
  choices: ["10 inches", "15.7 inches", "31.4 inches"],
  correct: "10 inches",
  derivation: "31.4 divided by 3.14 is 10 inches.",
  followUp: {
    prompt: "Another tape reads 62.8 inches. How wide is that trunk?",
    choices: ["20 inches", "12 inches", "62.8 inches"],
    correct: "20 inches",
    derivation: "62.8 divided by 3.14 is 20 inches.",
  },
};

it("findLiteralYear flags a stored year, spares date stamps and the pinned year", () => {
  assert.equal(findLiteralYear("Measured in 2026 by the crew."), "2026");
  assert.equal(findLiteralYear("Verified on 2026-12-11 against the source."), null);
  assert.equal(findLiteralYear("In the year 2091, at play time."), null);
  assert.equal(findLiteralYear("No year here at all."), null);
});

it("childStrings collects the lead and every answer string, follow-up included", () => {
  const strings = childStrings({ why: "The lead.", answer: ANSWER });
  for (const expected of [
    "The lead.",
    ANSWER.prompt,
    ANSWER.correct,
    ANSWER.derivation,
    ...ANSWER.choices,
    ANSWER.followUp?.prompt,
    ANSWER.followUp?.correct,
    ANSWER.followUp?.derivation,
    ...(ANSWER.followUp?.choices ?? []),
  ]) {
    assert.ok(strings.includes(expected as string), `missing ${expected}`);
  }
});

it("loadStillIds reads the journal still registry", () => {
  const ids = loadStillIds();
  assert.ok(ids.size > 0, "still registry is not empty");
  assert.ok(ids.has("alamo"), "known still stem present");
  assert.ok(!ids.has("no-such-still"), "unknown stem absent");
});

it("loadClipIds reads the journal clip manifest", () => {
  const ids = loadClipIds();
  assert.ok(ids.size > 0, "clip registry is not empty");
  assert.ok(ids.has("alamo"), "known clip id present");
  assert.ok(!ids.has("no-such-clip"), "unknown clip id absent");
});

it("findGiveaway flags a lead leaking the answer, spares givens and posed options", () => {
  assert.equal(findGiveaway("It is 10 across.", ANSWER), "10");
  // 31.4 is a given in the prompt, so naming it leaks nothing.
  assert.equal(findGiveaway("The tape reads 31.4 around.", ANSWER), null);
  // Naming a wrong choice's own number poses the options.
  assert.equal(findGiveaway("Is it 15.7 across, or wider?", ANSWER), null);
  assert.equal(findGiveaway("Use the circle number to find the width.", ANSWER), null);
});

it("findGiveawayIn also flags a lead leaking only the follow-up answer", () => {
  assert.equal(findGiveaway("The next one measures 20 across.", ANSWER), null);
  assert.equal(findGiveawayIn("The next one measures 20 across.", ANSWER), "20");
  assert.equal(findGiveawayIn("Use the circle number.", ANSWER), null);
});

it("assertNoFitNote rejects a lead carrying an internal Fit: note, spares a clean lead", () => {
  assert.throws(
    () => assertNoFitNote("case-1", "A lead. Fit: 7-10 band standard."),
    { message: 'case-1: lead carries an internal "Fit:" reviewer note' },
  );
  assert.doesNotThrow(() => assertNoFitNote("case-1", "A lead about fitting shapes together."));
});
