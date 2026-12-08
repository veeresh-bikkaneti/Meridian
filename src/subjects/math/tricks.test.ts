/**
 * Math tricks records (Slice 1) — validation, recomputed answers,
 * standards posture, and the flag contract:
 * - flag off (the baked-in default): the dealt math set is identical
 *   to main — same 53 units, same band lists, trick answers null.
 * - flag on: each band gains exactly its 3 trick cases, appended
 *   after the shipped deal order, with answers.
 * Plain Node test runner, relative imports only, same style as
 * math.test.ts. The flag is flipped through the documented
 * loadFlags test seam (fake fetch), never a real network.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { MATH_RECORDS, itemsForGroup, mathUnits } from "./items.ts";
import { MATH_ANSWERS, answerFor } from "./answers.ts";
import { validateMathRecords } from "./validate.ts";
import {
  MATH_TRICK_IDS,
  MATH_TRICK_RECORDS,
  answerForWithTricks,
  itemsForGroupWithTricks,
  trickAnswerFor,
  trickItemsForGroup,
} from "./tricks.ts";
import { isEnabled, loadFlags, resetFlags } from "../../lib/flags.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;

const TRICK_IDS_BY_BAND: Record<(typeof BANDS)[number], string[]> = {
  "7-10": [
    "math-number:tricks:ten-percent-treasure",
    "math-number:tricks:ticket-to-twelve",
    "math-number:tricks:square-staircase",
  ],
  "10-18": [
    "math-number:tricks:walk-the-point",
    "math-number:tricks:find-the-whole",
    "math-number:tricks:up-down-not-home",
  ],
  "18+": [
    "math-number:tricks:any-base-either-side",
    "math-number:tricks:chains-and-undoings",
    "math-number:tricks:prove-it-race-it",
  ],
};

/** Turn mathTricks on through the flags test seam, run, restore. */
async function withTricksOn(run: () => void): Promise<void> {
  resetFlags();
  await loadFlags({
    BASE_URL: "/",
    fetch: async () =>
      ({
        ok: true,
        json: async () => ({ version: 1, flags: { mathTricks: true } }),
      }) as unknown as Response,
  });
  assert.equal(isEnabled("mathTricks"), true, "the seam must turn the flag on");
  try {
    run();
  } finally {
    resetFlags();
  }
  assert.equal(isEnabled("mathTricks"), false, "reset must restore the default");
}

it("the 9 trick records validate — alone and combined with the shipped 53", () => {
  validateMathRecords(MATH_TRICK_RECORDS);
  // Combined: a trick id colliding with a shipped id fails here too.
  validateMathRecords([...MATH_RECORDS, ...MATH_TRICK_RECORDS]);
  assert.equal(MATH_TRICK_RECORDS.length, 9);
  assert.equal(new Set(MATH_TRICK_IDS).size, 9);
});

it("trick records sit 3 per band, in pack order", () => {
  for (const band of BANDS) {
    assert.deepEqual(
      trickItemsForGroup(band).map((item) => item.id),
      TRICK_IDS_BY_BAND[band],
    );
  }
});

it("each trick answer recomputes from its rule (nothing copied)", () => {
  // id -> [main value, displayed correct, follow-up value, displayed follow-up correct]
  // Integer-first forms of the same rules (the pack's checker used
  // exact fractions; (7 / 100) * 400 in floats is 28.000000000000004,
  // while 7 * 400 / 100 is the exact 28 the record carries).
  const recompute: Record<string, [number, string, number, string]> = {
    "math-number:tricks:ten-percent-treasure": [(10 * 80) / 100, "8", (10 * 200) / 100, "20"],
    "math-number:tricks:ticket-to-twelve": [11 * 11, "121", 13 * 14, "182"],
    "math-number:tricks:square-staircase": [225 + 31, "256", 31, "31"],
    "math-number:tricks:walk-the-point": [(7 * 400) / 100, "28", (3 * 152) / 100, "4.56"],
    "math-number:tricks:find-the-whole": [(45 / 15) * 100, "300", (64 * 100) / 80, "80"],
    "math-number:tricks:up-down-not-home": [(200 * 11 * 9) / 100, "198", (500 * 12 * 8) / 100, "480"],
    "math-number:tricks:any-base-either-side": [98 * 97, "9,506", 1006 * 1007, "1,013,042"],
    "math-number:tricks:chains-and-undoings": [(80 * 125 * 80) / 10000, "80", 20, "20%"],
  };
  for (const [id, [value, shown, followValue, followShown]] of Object.entries(recompute)) {
    const entry = trickAnswerFor(id);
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
  const prove = trickAnswerFor("math-number:tricks:prove-it-race-it");
  assert.ok(prove);
  assert.equal(prove.correct, "10 + a + b");
  assert.equal(prove.value, undefined);
  const truth = 0.19 * 812;
  assert.ok(Math.abs(160 - truth) / truth < 0.1, "160 must score in the race band");
  assert.ok(Math.abs(120 - truth) / truth > 0.1, "120 must miss the race band");
  assert.ok(Math.abs(200 - truth) / truth > 0.1, "200 must miss the race band");
});

it("Case 1 carries the two-zero round, so the both-zeros trigger has data", () => {
  // The prototype's both-zeros-one-card dialogue could never fire:
  // no Case 1 round put two zeros on one card. The follow-up round
  // here is 10% of 200 — the shells card holds two zeros, and the
  // hundred still takes only one of them.
  const entry = trickAnswerFor("math-number:tricks:ten-percent-treasure");
  assert.ok(entry);
  assert.ok(entry.prompt.includes("80"), "the anchor round stays 10% of 80");
  assert.ok(entry.followUp, "the two-zero round rides as the follow-up");
  assert.ok(entry.followUp.prompt.includes("200"));
  assert.equal(entry.followUp.value, (10 * 200) / 100);
});

it("standards posture: percent cases carry their codes, the ticket carries none", () => {
  const byId = new Map(MATH_TRICK_RECORDS.map((record) => [record.id, record]));
  const codeOf = (id: string) => {
    const standard = byId.get(id)?.standard;
    return typeof standard === "object" ? standard.code : standard;
  };
  assert.equal(codeOf("math-number:tricks:ten-percent-treasure"), "6.RP.A.3c");
  assert.equal(codeOf("math-number:tricks:walk-the-point"), "6.RP.A.3c");
  assert.equal(codeOf("math-number:tricks:find-the-whole"), "6.RP.A.3c");
  assert.equal(codeOf("math-number:tricks:up-down-not-home"), "7.RP.A.3");
  // The Ticket Method is a technique, not a standard: no invented code.
  for (const id of [
    "math-number:tricks:ticket-to-twelve",
    "math-number:tricks:square-staircase",
    "math-number:tricks:any-base-either-side",
    "math-number:tricks:chains-and-undoings",
    "math-number:tricks:prove-it-race-it",
  ]) {
    assert.equal(codeOf(id), "UNVERIFIED", id);
  }
  for (const record of MATH_TRICK_RECORDS) {
    assert.equal(record.provenance, "UNVERIFIED", record.id);
  }
});

it("flag off (default): the dealt math set is identical to main", () => {
  assert.equal(isEnabled("mathTricks"), false);
  assert.equal(mathUnits().length, 53);
  assert.equal(Object.keys(MATH_ANSWERS).length, 53);
  for (const band of BANDS) {
    assert.deepEqual(itemsForGroupWithTricks(band), itemsForGroup(band));
  }
  for (const id of MATH_TRICK_IDS) {
    assert.equal(answerForWithTricks(id), null, `${id} must be unreachable while dark`);
    assert.equal(answerFor(id), null, `${id} must not leak into the shipped answers`);
  }
});

it("flag on: each band gains its 3 trick cases, appended after the shipped order", async () => {
  await withTricksOn(() => {
    for (const band of BANDS) {
      const dealt = itemsForGroupWithTricks(band);
      const shipped = itemsForGroup(band);
      assert.equal(dealt.length, shipped.length + 3, band);
      // The shipped prefix is untouched: wave order is a promise.
      assert.deepEqual(
        dealt.slice(0, shipped.length).map((item) => item.id),
        shipped.map((item) => item.id),
      );
      assert.deepEqual(
        dealt.slice(shipped.length).map((item) => item.id),
        TRICK_IDS_BY_BAND[band],
      );
    }
    for (const id of MATH_TRICK_IDS) {
      const entry = answerForWithTricks(id);
      assert.ok(entry, `${id} must answer while the flag is on`);
      assert.ok(entry.choices.includes(entry.correct), id);
    }
    // Shipped answers still win their own ids.
    assert.equal(answerForWithTricks("math-number:fractions:percent")?.correct, "56");
  });
});
