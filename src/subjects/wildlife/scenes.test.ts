/** Wildlife scene contract — every question carries a picture
 * built only from its givens; labels answer-blind. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WILDLIFE_RECORDS, itemsForGroup } from "./items.ts";
import { clueSceneFor, WILDLIFE_FILMS } from "./scenes.ts";

const GROUPS = ["7-10", "10-18", "18+"] as const;

describe("wildlife scene coverage", () => {
  it("covers every item in every band, and nothing else", () => {
    const covered = new Set<string>();
    for (const group of GROUPS) {
      for (const item of itemsForGroup(group)) {
        assert.ok(clueSceneFor(item.id), `${item.id} has a picture`);
        covered.add(item.id);
      }
    }
    assert.equal(covered.size, WILDLIFE_RECORDS.length);
    assert.equal(Object.keys(WILDLIFE_FILMS).length, WILDLIFE_RECORDS.length);
    assert.equal(clueSceneFor("wildlife:no-such-item"), null);
  });
  it("labels carry no digits and no choice text", () => {
    for (const record of WILDLIFE_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene);
      assert.doesNotMatch(scene.labelSetup, /\d/);
      assert.doesNotMatch(scene.labelSolved, /\d/);
      for (const choice of record.answer.choices) {
        assert.ok(!scene.labelSetup.toLowerCase().includes(choice.toLowerCase()),
          `${record.id}: setup label must not contain choice ${choice}`);
      }
    }
  });
});
