/**
 * Mental Math records — validation, recomputed answers, standards
 * posture, the dark module posture, and the separation from math:
 * - the 18 trick records validate under the subject's own validator,
 *   sit in pack order per band, and every numeric answer recomputes
 *   from its rule (nothing copied);
 * - the module ships dark (released: false — the flip is the owner's
 *   word) with the 18 units under the "mental-math" id;
 * - the three percent-concept puzzles are gone from here (owner
 *   sort, 2026-12-10): they live in math as dark records, and math
 *   still deals its shipped 53 alone — no trick id and no moved id
 *   is dealt or answered by the math subject.
 * Plain Node test runner, relative imports only (the src suite runs
 * under node --experimental-strip-types), same style as
 * math/records.test.ts.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { validateMentalMathRecords } from "./validate.ts";
import { MENTAL_MATH_IDS, MENTAL_MATH_RECORDS, itemsForGroup, mentalMathUnits } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";
import { MENTAL_MATH_ANSWERS, answerFor } from "./answers.ts";
import { itemsForGroup as mathItemsForGroup, mathUnits } from "../math/items.ts";
import { answerFor as mathAnswerFor } from "../math/answers.ts";
import mentalMathModule from "./index.ts";

// Pin: the zod mirror (SubjectAnswer) must stay the same shape as the
// shared AnswerEntry — same pin as math/records.test.ts. If any of
// these fail to compile, the mirror has drifted.
type _EqualKeys<A, B> =
  keyof A extends keyof B ? (keyof B extends keyof A ? true : false) : false;
type _AnswerKeysPin = _EqualKeys<SubjectAnswer, AnswerEntry>;
const _answerKeysPin: _AnswerKeysPin = true;
type _MirrorFitsShared = SubjectAnswer extends AnswerEntry ? true : false;
const _mirrorFitsShared: _MirrorFitsShared = true;
type _SharedFitsMirrorOneLevel =
  Omit<AnswerEntry, "followUp"> extends Omit<SubjectAnswer, "followUp"> ? true : false;
const _sharedFitsMirrorOneLevel: _SharedFitsMirrorOneLevel = true;

const BANDS = ["7-10", "10-18", "18+"] as const;

const IDS_BY_BAND: Record<(typeof BANDS)[number], string[]> = {
  "7-10": [
    "mental-math:tricks:ten-percent-treasure",
    "mental-math:tricks:ticket-to-twelve",
    "mental-math:tricks:square-staircase",
    "mental-math:tricks:make-nine",
    "mental-math:tricks:double-double",
    "mental-math:tricks:friend-of-a-hundred",
  ],
  "10-18": [
    "mental-math:tricks:walk-the-point",
    "mental-math:tricks:split-the-eleven",
    "mental-math:tricks:halve-it-ten-it",
    "mental-math:tricks:ends-in-five",
    "mental-math:tricks:almost-a-hundred",
    "mental-math:tricks:near-the-base",
    "mental-math:tricks:digit-sum-detective",
  ],
  "18+": [
    "mental-math:tricks:any-base-either-side",
    "mental-math:tricks:prove-it-race-it",
    "mental-math:tricks:crosswise",
    "mental-math:tricks:square-near-a-hundred",
    "mental-math:tricks:percent-swap",
  ],
};

it("the 18 trick records validate, with unique ids in the mental-math namespace", () => {
  validateMentalMathRecords(MENTAL_MATH_RECORDS);
  assert.equal(MENTAL_MATH_RECORDS.length, 18);
  assert.equal(new Set(MENTAL_MATH_IDS).size, 18);
  for (const record of MENTAL_MATH_RECORDS) {
    assert.ok(record.id.startsWith("mental-math:tricks:"), record.id);
    // Every buildsOn edge lands inside the set — no dangling pointer
    // back into the math subject the records moved out of.
    for (const parent of record.buildsOn) {
      assert.ok(MENTAL_MATH_IDS.includes(parent), `${record.id} builds on ${parent}`);
    }
  }
});

it("validator rejects a record whose lead carries an internal Fit: note (PT-2)", () => {
  const [first] = MENTAL_MATH_RECORDS;
  const noted = {
    ...first,
    why: `${first.why} Fit: no code fits; a reviewer note.`,
  };
  assert.throws(
    () => validateMentalMathRecords([noted]),
    (error: unknown) =>
      error instanceof Error && error.message.includes('internal "Fit:" reviewer note'),
  );
});

it("validator rejects a correct that disagrees with its value", () => {
  const crosswise = MENTAL_MATH_RECORDS.find(
    (r) => r.id === "mental-math:tricks:crosswise",
  );
  assert.ok(crosswise);
  const mutated = {
    ...crosswise,
    answer: { ...crosswise.answer, correct: "1045", choices: ["1135", "1045", "1035", "935"] },
  };
  assert.throws(
    () => validateMentalMathRecords([mutated]),
    (error: unknown) =>
      error instanceof Error && error.message.includes("does not match value 1035"),
  );
});

it("records sit in pack order per band (6 / 7 / 5 after the coursework wave)", () => {
  for (const band of BANDS) {
    assert.deepEqual(
      itemsForGroup(band).map((item) => item.id),
      IDS_BY_BAND[band],
    );
  }
});

it("each answer recomputes from its rule (nothing copied)", () => {
  // id -> [main value, displayed correct, follow-up value, displayed follow-up correct]
  // Integer-first forms of the same rules (the pack's checker used
  // exact fractions; (7 / 100) * 400 in floats is 28.000000000000004,
  // while 7 * 400 / 100 is the exact 28 the record carries).
  const recompute: Record<string, [number, string, number, string]> = {
    "mental-math:tricks:ten-percent-treasure": [(10 * 80) / 100, "8", (10 * 200) / 100, "20"],
    "mental-math:tricks:ticket-to-twelve": [11 * 11, "121", 13 * 14, "182"],
    "mental-math:tricks:square-staircase": [225 + 31, "256", 31, "31"],
    "mental-math:tricks:walk-the-point": [(7 * 400) / 100, "28", (3 * 152) / 100, "4.56"],
    "mental-math:tricks:split-the-eleven": [35 * 10 + 35, "385", 68 * 10 + 68, "748"],
    "mental-math:tricks:halve-it-ten-it": [(48 / 2) * 10, "240", (36 / 2 / 2) * 100, "900"],
    "mental-math:tricks:ends-in-five": [6 * 7 * 100 + 25, "4,225", 8 * 9 * 100 + 25, "7,225"],
    "mental-math:tricks:any-base-either-side": [98 * 97, "9,506", 1006 * 1007, "1,013,042"],
    "mental-math:tricks:make-nine": [10 * 7 - 7, "63", 10 * 8 - 8, "72"],
    "mental-math:tricks:double-double": [13 * 2 * 2, "52", 17 * 2 * 2, "68"],
    "mental-math:tricks:friend-of-a-hundred": [100 - 37, "63", 100 - 58, "42"],
    "mental-math:tricks:almost-a-hundred": [100 * 46 - 46, "4554", 100 * 37 - 37, "3663"],
    "mental-math:tricks:near-the-base": [
      (97 - 4) * 100 + 3 * 4, "9312", (98 - 3) * 100 + 2 * 3, "9506",
    ],
    // Digit-sum: the numeric value is the digit sum itself; the
    // displayed correct states that sum with its verdict.
    "mental-math:tricks:digit-sum-detective": [
      4 + 7 + 3 + 1, "Yes — the digit sum is 15, a multiple of 3",
      4 + 7 + 3 + 1, "No — the digit sum is 15, not a multiple of 9",
    ],
    "mental-math:tricks:crosswise": [
      2 * 4 * 100 + (2 * 5 + 3 * 4) * 10 + 3 * 5, "1035",
      3 * 5 * 100 + (3 * 6 + 4 * 5) * 10 + 4 * 6, "1904",
    ],
    "mental-math:tricks:square-near-a-hundred": [
      (98 - 2) * 100 + 2 * 2, "9604", (103 + 3) * 100 + 3 * 3, "10609",
    ],
    "mental-math:tricks:percent-swap": [(50 / 100) * 8, "4", (25 / 100) * 16, "4"],
  };
  // Every record recomputes here except prove-it-race-it, whose
  // expansion answer carries no numeric value (checked below) — a
  // new record cannot slip in without a recomputation entry.
  assert.deepEqual(
    [...Object.keys(recompute), "mental-math:tricks:prove-it-race-it"].sort(),
    [...MENTAL_MATH_IDS].sort(),
  );
  for (const [id, [value, shown, followValue, followShown]] of Object.entries(recompute)) {
    const entry = answerFor(id);
    assert.ok(entry, id);
    assert.equal(entry.value, value, id);
    assert.equal(entry.correct, shown, id);
    assert.ok(entry.choices.includes(entry.correct), id);
    assert.ok(entry.followUp, `${id} must carry its second round`);
    assert.equal(entry.followUp.value, followValue, id);
    assert.equal(entry.followUp.correct, followShown, id);
    assert.ok(entry.followUp.choices.includes(entry.followUp.correct), id);
  }
  // Prove-it: the main answer is the expansion piece (no numeric
  // value); the follow-up is the race, and 160 must sit inside the
  // scoring band around the true 19% of 812.
  const prove = answerFor("mental-math:tricks:prove-it-race-it");
  assert.ok(prove);
  assert.equal(prove.correct, "10 + a + b");
  assert.equal(prove.value, undefined);
  const truth = 0.19 * 812;
  assert.ok(Math.abs(160 - truth) / truth < 0.1, "160 must score in the race band");
  assert.ok(Math.abs(120 - truth) / truth > 0.1, "120 must miss the race band");
  assert.ok(Math.abs(200 - truth) / truth > 0.1, "200 must miss the race band");
});

it("choice count by band: 3 at 7-10, 4 at 10-18 and 18+ (number entry exempt)", () => {
  const want: Record<string, number> = { "7-10": 3, "10-18": 4, "18+": 4 };
  for (const record of MENTAL_MATH_RECORDS) {
    for (const [round, answer] of [
      ["main", record.answer],
      ["followUp", record.answer.followUp],
    ] as const) {
      if (!answer || answer.kind === "number") continue;
      assert.equal(
        answer.choices.length,
        want[record.group],
        `${record.id} ${round} (${record.group})`,
      );
    }
  }
});

it("Case 1 carries the two-zero round, so the both-zeros trigger has data", () => {
  // The prototype's both-zeros-one-card dialogue could never fire:
  // no Case 1 round put two zeros on one card. The follow-up round
  // here is 10% of 200 — the shells card holds two zeros, and the
  // hundred still takes only one of them.
  const entry = answerFor("mental-math:tricks:ten-percent-treasure");
  assert.ok(entry);
  assert.ok(entry.prompt.includes("80"), "the anchor round stays 10% of 80");
  assert.ok(entry.followUp, "the two-zero round rides as the follow-up");
  assert.ok(entry.followUp.prompt.includes("200"));
  assert.equal(entry.followUp.value, (10 * 200) / 100);
});

it("standards posture: percent cases carry their codes, the ticket carries none", () => {
  const byId = new Map(MENTAL_MATH_RECORDS.map((record) => [record.id, record]));
  const codeOf = (id: string) => {
    const standard = byId.get(id)?.standard;
    return typeof standard === "object" ? standard.code : standard;
  };
  assert.equal(codeOf("mental-math:tricks:ten-percent-treasure"), "6.RP.A.3c");
  assert.equal(codeOf("mental-math:tricks:walk-the-point"), "6.RP.A.3c");
  // The Ticket Method is a technique, not a standard: no invented code.
  for (const id of [
    "mental-math:tricks:ticket-to-twelve",
    "mental-math:tricks:square-staircase",
    "mental-math:tricks:make-nine",
    "mental-math:tricks:double-double",
    "mental-math:tricks:friend-of-a-hundred",
    "mental-math:tricks:split-the-eleven",
    "mental-math:tricks:halve-it-ten-it",
    "mental-math:tricks:ends-in-five",
    "mental-math:tricks:almost-a-hundred",
    "mental-math:tricks:near-the-base",
    "mental-math:tricks:digit-sum-detective",
    "mental-math:tricks:any-base-either-side",
    "mental-math:tricks:prove-it-race-it",
    "mental-math:tricks:crosswise",
    "mental-math:tricks:square-near-a-hundred",
    "mental-math:tricks:percent-swap",
  ]) {
    assert.equal(codeOf(id), "UNVERIFIED", id);
  }
  for (const record of MENTAL_MATH_RECORDS) {
    assert.equal(record.provenance, "UNVERIFIED", record.id);
  }
});

it("the module ships dark: released false, the 18 units under its own id", () => {
  assert.equal(mentalMathModule.id, "mental-math");
  assert.equal(mentalMathModule.released, false);
  assert.deepEqual(mentalMathModule.groups, ["7-10", "10-18", "18+"]);
  assert.deepEqual(
    mentalMathUnits().map((unit) => unit.id),
    MENTAL_MATH_IDS,
  );
  assert.equal(Object.keys(MENTAL_MATH_ANSWERS).length, 18);
});

it("math deals its shipped 53 alone: no trick or moved id dealt or answered there", () => {
  // The percent-concept puzzles under both their old mental-math ids
  // and their new math ids: the old ids must not exist anywhere, the
  // new ids exist only as dark math records (pinned in
  // math/records.test.ts) and must never be dealt or answered while
  // dark.
  const movedOldIds = [
    "mental-math:tricks:find-the-whole",
    "mental-math:tricks:up-down-not-home",
    "mental-math:tricks:chains-and-undoings",
  ];
  const movedNewIds = [
    "math-number:fractions:find-the-whole",
    "math-number:fractions:up-down-not-home",
    "math-number:fractions:chains-and-undoings",
  ];
  for (const id of movedOldIds) {
    assert.ok(!MENTAL_MATH_IDS.includes(id), `${id} must leave mental-math`);
    assert.equal(answerFor(id), null, `${id} must not be answered by mental-math`);
  }
  assert.equal(mathUnits().length, 53);
  for (const band of BANDS) {
    const dealt = mathItemsForGroup(band).map((item) => item.id);
    for (const id of [...MENTAL_MATH_IDS, ...movedOldIds, ...movedNewIds]) {
      assert.ok(!dealt.includes(id), `${id} must not be dealt by math`);
    }
  }
  for (const id of [...MENTAL_MATH_IDS, ...movedOldIds, ...movedNewIds]) {
    assert.equal(mathAnswerFor(id), null, `${id} must not be answered by math`);
  }
});
