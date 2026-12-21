/** Field Maps scene contract — every puzzle carries a picture
 *; labels blind. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { FIELD_MAPS_RECORDS, itemsForGroup } from "./items.ts";
import { clueSceneFor, FIELD_MAPS_FILMS } from "./scenes.ts";
import { AZIMUTH_DIAL_ID } from "./expected.ts";

const GROUPS = ["7-10", "10-18", "18+"] as const;

describe("field-maps scene coverage", () => {
  it("covers every item, dial puzzle included", () => {
    const covered = new Set<string>();
    for (const group of GROUPS) {
      for (const item of itemsForGroup(group)) {
        assert.ok(clueSceneFor(item.id), `${item.id} has a picture`);
        covered.add(item.id);
      }
    }
    assert.equal(covered.size, FIELD_MAPS_RECORDS.length);
    assert.equal(Object.keys(FIELD_MAPS_FILMS).length, FIELD_MAPS_RECORDS.length);
    assert.ok(clueSceneFor(AZIMUTH_DIAL_ID), "stage puzzle carries a picture too");
  });
  it("labels carry no digits and no choice text", () => {
    for (const record of FIELD_MAPS_RECORDS) {
      const scene = clueSceneFor(record.id);
      if (!scene) continue;
      assert.doesNotMatch(scene.labelSetup, /\d/);
      assert.doesNotMatch(scene.labelSolved, /\d/);
      for (const choice of record.answer.choices) {
        assert.ok(!scene.labelSetup.toLowerCase().includes(choice.toLowerCase()),
          `${record.id}: setup label must not contain choice ${choice}`);
      }
    }
  });
});
