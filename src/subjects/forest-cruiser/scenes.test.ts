/**
 * Forest Cruiser clue scenes — every item in every band carries
 * one, keyed by item id, and the setup label never carries the
 * answer: no digits, and none of the answer's own words. Plain
 * Node test runner, relative imports only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { FOREST_CRUISER_CLUE_SCENES, clueSceneFor } from "./scenes.ts";
import { FOREST_CRUISER_IDS, FOREST_CRUISER_RECORDS, itemsForGroup } from "./items.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;

it("a scene for every item id in all three bands, and no extras", () => {
  for (const band of BANDS) {
    for (const item of itemsForGroup(band)) {
      assert.ok(clueSceneFor(item.id), `${item.id} (${band}) has a scene`);
    }
  }
  assert.deepEqual(Object.keys(FOREST_CRUISER_CLUE_SCENES).sort(), [...FOREST_CRUISER_IDS].sort());
});

it("setup labels are answer-blind: no digits, no answer words", () => {
  for (const record of FOREST_CRUISER_RECORDS) {
    const description = clueSceneFor(record.id);
    assert.ok(description, record.id);
    assert.ok(!/\d/.test(description.labelSetup), `${record.id}: setup label has no digits`);
    assert.ok(!/\d/.test(description.labelSolved), `${record.id}: solved label has no digits`);
    for (const choice of record.answer.choices) {
      assert.ok(
        !description.labelSetup.toLowerCase().includes(choice.toLowerCase()),
        `${record.id}: setup label must not carry "${choice}"`,
      );
    }
    assert.equal(description.summary, undefined, `${record.id}: no summary in this slice`);
  }
});
