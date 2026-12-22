/** Mental Math scene contract — every puzzle carries a picture
 *; labels blind. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MENTAL_MATH_RECORDS, itemsForGroup } from "./items.ts";
import { clueSceneFor, MENTAL_MATH_FILMS } from "./scenes.ts";

const GROUPS = ["7-10", "10-18", "18+"] as const;
const STAGE_ID = "mental-math:tricks:ticket-to-twelve";

describe("mental-math scene coverage", () => {
  it("covers every item, stage puzzle included", () => {
    const covered = new Set<string>();
    for (const group of GROUPS) {
      for (const item of itemsForGroup(group)) {
        assert.ok(clueSceneFor(item.id), `${item.id} has a picture`);
        covered.add(item.id);
      }
    }
    assert.equal(covered.size, MENTAL_MATH_RECORDS.length);
    assert.equal(Object.keys(MENTAL_MATH_FILMS).length, MENTAL_MATH_RECORDS.length);
    assert.ok(clueSceneFor(STAGE_ID), "stage puzzle carries a picture too");
  });
  it("labels carry no digits and no choice text", () => {
    for (const record of MENTAL_MATH_RECORDS) {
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
