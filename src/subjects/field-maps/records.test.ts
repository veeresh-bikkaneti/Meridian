/**
 * Records: band counts, answer projection, and every computed answer
 * recomputed from field-math (through expected.ts) against the stored
 * value and the stored choice text.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { FIELD_MAPS_RECORDS, fieldMapsUnits, itemsForGroup, toAnswerEntry } from "./items.ts";
import { answerFor, FIELD_MAPS_ANSWERS } from "./answers.ts";
import { computedFollowUp, computedMain } from "./expected.ts";
import { validate } from "./validate.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;

const IDS_BY_BAND: Record<(typeof BANDS)[number], string[]> = {
  "7-10": [
    "field-maps:contour:steep-or-gentle",
    "field-maps:contour:interval-steps",
    "field-maps:compass:four-directions",
    "field-maps:convert:feet-meters",
  ],
  "10-18": [
    "field-maps:scale:quad-inches",
    "field-maps:compass:azimuth-dial",
    "field-maps:compass:back-azimuth",
    "field-maps:contour:elevation-gain",
    "field-maps:contour:valley-v",
    "field-maps:pace:known-course",
    "field-maps:convert:acres-and-celsius",
  ],
  "18+": [
    "field-maps:contour:slope-percent",
    "field-maps:scale:ground-meters",
    "field-maps:pace:chains",
  ],
};

it("14 records, 4 / 7 / 3, with ids inside the field-maps topics", () => {
  validate();
  assert.equal(FIELD_MAPS_RECORDS.length, 14);
  const ids = new Set(FIELD_MAPS_RECORDS.map((record) => record.id));
  assert.equal(ids.size, 14);
  for (const band of BANDS) {
    assert.deepEqual(
      itemsForGroup(band).map((item) => item.id),
      IDS_BY_BAND[band],
    );
  }
  for (const record of FIELD_MAPS_RECORDS) {
    assert.match(record.id, /^field-maps:(contour|compass|scale|pace|convert):/);
    for (const parent of record.buildsOn) {
      assert.ok(ids.has(parent), `${record.id} builds on ${parent}`);
    }
  }
});

it("answerFor projects each stored answer, including a follow-up value", () => {
  assert.equal(Object.keys(FIELD_MAPS_ANSWERS).length, FIELD_MAPS_RECORDS.length);
  assert.equal(fieldMapsUnits().length, 14);
  for (const record of FIELD_MAPS_RECORDS) {
    assert.deepEqual(answerFor(record.id), toAnswerEntry(record));
  }
  const chain = answerFor("field-maps:pace:chains");
  assert.equal(chain?.followUp?.value, 5280);
});

it("every computed item stores the field-math result, not a second copy of the number", () => {
  let checked = 0;
  for (const record of FIELD_MAPS_RECORDS) {
    const main = computedMain(record.id);
    if (main) {
      checked += 1;
      assert.equal(record.answer.value, main.rounded, record.id);
      assert.equal(record.answer.correct, main.correct, record.id);
    }
    const follow = computedFollowUp(record.id);
    if (follow) {
      checked += 1;
      assert.equal(record.answer.followUp?.value, follow.rounded, `${record.id} follow-up`);
      assert.equal(record.answer.followUp?.correct, follow.correct, `${record.id} follow-up`);
    }
  }
  assert.equal(checked, 16);
});
