/**
 * Math records (Phase 3) — validator + projection equality.
 * Plain Node test runner, relative imports only (the src suite runs
 * under node --experimental-strip-types), same style as math.test.ts.
 *
 * The validator contract: validateMathRecords(records) throws an Error
 * naming the record id and the rule when any record fails. The
 * projection test proves the move changed nothing: the fixture was
 * captured by running the old code, so it deep-equals the old exports
 * by construction, and the new projection deep-equals it.
 *
 * Dark puzzles (owner sort, 2026-12-10): the three percent-concept
 * puzzles that moved here from Mental Math carry `released: false`
 * while educator review is pending. The negative pins come first:
 * a dark puzzle is never dealt, never counted in the units and
 * never answered — and the shipped 53 projection is byte-identical
 * to the frozen fixture, so the move changed nothing a player sees.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { validateMathRecords } from "./validate.ts";
import { MATH_RECORDS, itemsForGroup, mathUnits } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";
import { MATH_ANSWERS, answerFor } from "./answers.ts";
import fixture from "./__fixtures__/main-7bc4d8f2.json" with { type: "json" };

// Pin: the zod mirror (SubjectAnswer) must stay the same shape as the
// shared AnswerEntry. Strict type equality is impossible by design —
// the mirror is one level only (a follow-up has no follow-up), while
// AnswerEntry recurses — so the pin checks key equality plus
// assignability in both directions. If any of these fail to compile,
// the mirror has drifted. (Test files are exempt from the layer rule:
// eslint/layer-rule.mjs classify() returns null for *.test.ts, so this
// import adds no baseline entry.)
type _EqualKeys<A, B> =
  keyof A extends keyof B ? (keyof B extends keyof A ? true : false) : false;
type _AnswerKeysPin = _EqualKeys<SubjectAnswer, AnswerEntry>;
const _answerKeysPin: _AnswerKeysPin = true;
type _MirrorFitsShared = SubjectAnswer extends AnswerEntry ? true : false;
const _mirrorFitsShared: _MirrorFitsShared = true;
type _SharedFitsMirrorOneLevel =
  Omit<AnswerEntry, "followUp"> extends Omit<SubjectAnswer, "followUp"> ? true : false;
const _sharedFitsMirrorOneLevel: _SharedFitsMirrorOneLevel = true;

const EQUIV_ID = "math-number:fractions:equivalent";

/** One good record, built from the live exports (no hand-typed content). */
function goodRecord() {
  const unit = mathUnits().find((u) => u.id === EQUIV_ID);
  assert.ok(unit, `no unit for ${EQUIV_ID}`);
  const answer = MATH_ANSWERS[EQUIV_ID];
  assert.ok(answer, `no answer for ${EQUIV_ID}`);
  return {
    ...unit,
    answer,
    provenance: "UNVERIFIED" as const,
    media: [] as string[],
    leadPolicy: "answer-not-in-lead" as const,
  };
}

it("validator rejects a record whose lead carries an internal Fit: note (PT-2)", () => {
  const good = goodRecord();
  const noted = { ...good, why: `${good.why} Fit: no exact code; the nearest is a reviewer note.` };
  assert.throws(
    () => validateMathRecords([noted]),
    (error: unknown) =>
      error instanceof Error && error.message.includes('internal "Fit:" reviewer note'),
  );
});

it("validator rejects a record whose lead contains its correct answer", () => {
  const good = goodRecord();
  // "They have the same amount" is the correct choice and appears
  // nowhere in the original why; appending it leaks the answer.
  const leaked = { ...good, why: `${good.why} They have the same amount.` };
  assert.throws(
    () => validateMathRecords([leaked]),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(EQUIV_ID) &&
      error.message.toLowerCase().includes("lead"),
  );
});

it("validator rejects a record with no answer", () => {
  const good = goodRecord();
  const { answer: _removed, ...noAnswer } = good;
  assert.throws(
    () => validateMathRecords([noAnswer as typeof good]),
    (error: unknown) =>
      error instanceof Error && error.message.includes(EQUIV_ID),
  );
});

it("validator rejects two records sharing an id", () => {
  const good = goodRecord();
  assert.throws(
    () => validateMathRecords([good, { ...good }]),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(EQUIV_ID) &&
      error.message.includes("duplicate id"),
  );
});

it("validator rejects a follow-up answer leaked in the lead", () => {
  const good = goodRecord();
  // The follow-up's correct choice ("The left pile") is unique to it:
  // its token "left" sits in the lead, while the main answer stays
  // clean, so only the follow-up check can fire.
  const followUp = {
    prompt: "After that, which pile holds more?",
    choices: ["The left pile", "The right pile"],
    correct: "The left pile",
    derivation: "Both piles match, so the left pile is the bigger share.",
  };
  const leaked = {
    ...good,
    why: `${good.why} The left pile.`,
    answer: { ...good.answer, followUp },
  };
  assert.throws(
    () => validateMathRecords([leaked]),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(EQUIV_ID) &&
      error.message.toLowerCase().includes("lead"),
  );
});

it("projection equals the frozen main fixture for all 53 math items", () => {
  assert.equal(mathUnits().length, 53);
  assert.equal(Object.keys(MATH_ANSWERS).length, 53);
  assert.deepEqual(mathUnits(), fixture.units);
  assert.deepEqual(MATH_ANSWERS, fixture.answers);
  // Deal order is part of the projection, not just the set of ids.
  assert.deepEqual(
    mathUnits().map((u) => u.id),
    (fixture.units as { id: string }[]).map((u) => u.id),
  );
});

const DARK_PERCENT_IDS = [
  "math-number:fractions:find-the-whole",
  "math-number:fractions:up-down-not-home",
  "math-number:fractions:chains-and-undoings",
] as const;

it("dark percent puzzles are never dealt, counted or answered", () => {
  const unitIds = new Set(mathUnits().map((u) => u.id));
  for (const id of DARK_PERCENT_IDS) {
    assert.ok(!unitIds.has(id), `${id} must not be in the playable units`);
    assert.equal(answerFor(id), null, `${id} must not be answered while dark`);
    assert.ok(!(id in MATH_ANSWERS), `${id} must not carry a playable answer`);
  }
  for (const band of ["7-10", "10-18", "18+"] as const) {
    const dealt = itemsForGroup(band).map((item) => item.id);
    for (const id of DARK_PERCENT_IDS) {
      assert.ok(!dealt.includes(id), `${id} must not be dealt in ${band}`);
    }
  }
  // Player-visible counts are the shipped counts, unchanged.
  assert.equal(mathUnits().length, 53);
  assert.equal(itemsForGroup("7-10").length, 22);
  assert.equal(itemsForGroup("10-18").length, 28);
  assert.equal(itemsForGroup("18+").length, 3);
});

it("the dark records exist, validate, and recompute from their rules", () => {
  assert.equal(MATH_RECORDS.length, 56);
  validateMathRecords(MATH_RECORDS);
  const byId = new Map(MATH_RECORDS.map((record) => [record.id, record]));
  const recordIds = new Set(byId.keys());
  // id -> [band, main value, displayed correct, follow-up value, displayed follow-up correct]
  const expected: Record<string, [string, number, string, number, string]> = {
    "math-number:fractions:find-the-whole": ["10-18", (45 / 15) * 100, "300", (64 * 100) / 80, "80"],
    "math-number:fractions:up-down-not-home": ["10-18", (200 * 11 * 9) / 100, "198", (500 * 12 * 8) / 100, "480"],
    "math-number:fractions:chains-and-undoings": ["18+", (80 * 125 * 80) / 10000, "80", 20, "20%"],
  };
  for (const id of DARK_PERCENT_IDS) {
    const record = byId.get(id);
    assert.ok(record, `${id} record must exist in math`);
    assert.equal(record.released, false, `${id} must ship dark`);
    assert.equal(record.provenance, "UNVERIFIED", id);
    const [band, value, shown, followValue, followShown] = expected[id];
    assert.equal(record.group, band, id);
    assert.equal(record.answer.value, value, id);
    assert.equal(record.answer.correct, shown, id);
    assert.ok(record.answer.choices.includes(record.answer.correct), id);
    assert.ok(record.answer.followUp, `${id} must carry its second round`);
    assert.equal(record.answer.followUp.value, followValue, id);
    assert.equal(record.answer.followUp.correct, followShown, id);
    // Every buildsOn edge lands on a math record — no pointer back
    // into mental-math, and none at a record that does not exist.
    for (const parent of record.buildsOn) {
      assert.ok(recordIds.has(parent), `${id} builds on ${parent}`);
    }
  }
  // Standards travel with the records: the two school percent
  // puzzles keep their codes, the adult extension stays UNVERIFIED.
  const codeOf = (id: string) => {
    const standard = byId.get(id)?.standard;
    return typeof standard === "object" ? standard.code : standard;
  };
  assert.equal(codeOf("math-number:fractions:find-the-whole"), "6.RP.A.3c");
  assert.equal(codeOf("math-number:fractions:up-down-not-home"), "7.RP.A.3");
  assert.equal(codeOf("math-number:fractions:chains-and-undoings"), "UNVERIFIED");
});

it("every dark prompt states the question in plain words first", () => {
  const byId = new Map(MATH_RECORDS.map((record) => [record.id, record]));
  const prompts: Record<string, [string, string]> = {
    "math-number:fractions:find-the-whole": [
      "45 is 15% of a number. What is the number?",
      "A game costs 64 coins after a 20% sale. What was the full price?",
    ],
    "math-number:fractions:up-down-not-home": [
      "A price is 200. It goes up 10%, then down 10%. What is the final price — 200, more, or less?",
      "A price is 500. It goes up 20%, then down 20%. What is the final price — 500, more, or less?",
    ],
    "math-number:fractions:chains-and-undoings": [
      "A price is 80. It goes up 25%, then down 20%. What is the final price — 80, more, or less?",
      "A price goes up 25%. What percent down brings it exactly back to the start?",
    ],
  };
  for (const id of DARK_PERCENT_IDS) {
    const record = byId.get(id);
    assert.ok(record, id);
    assert.equal(record.answer.prompt, prompts[id][0], id);
    assert.equal(record.answer.followUp?.prompt, prompts[id][1], id);
  }
});
