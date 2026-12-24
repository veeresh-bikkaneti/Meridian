/**
 * Water & Watershed scene contract — every question carries
 * a drawing, and every drawing is built only from its own
 * question's givens.
 *
 * The guards tie the scene data to the records, so a drift
 * in either file breaks here instead of reaching a child:
 * join widths recover the prompt's orders, gauge kinds
 * recover the prompt's reading, and no setup label carries
 * a digit or a choice.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WATER_WATERSHED_RECORDS, WATER_WATERSHED_ITEM_IDS, itemsForGroup } from "./items.ts";
import { clueSceneFor, WATER_WATERSHED_FILMS } from "./scenes.ts";

const GROUPS = ["7-10", "10-18", "18+"] as const;

describe("scene coverage", () => {
  it("covers every item in every band, and nothing else", () => {
    const covered = new Set<string>();
    for (const group of GROUPS) {
      const items = itemsForGroup(group);
      assert.ok(items.length >= 1, `${group} deals at least one item`);
      for (const item of items) {
        const scene = clueSceneFor(item.id);
        assert.ok(scene, `${item.id} has a scene`);
        covered.add(item.id);
      }
    }
    assert.equal(covered.size, WATER_WATERSHED_RECORDS.length);
    assert.equal(Object.keys(WATER_WATERSHED_FILMS).length, WATER_WATERSHED_RECORDS.length);
    assert.equal(clueSceneFor("water-watershed:no-such-item"), null);
  });

  it("uses all seven scene kinds", () => {
    const kinds = new Set<string>();
    for (const record of WATER_WATERSHED_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene);
      kinds.add(scene.scene);
    }
    assert.deepEqual(
      [...kinds].sort(),
      ["basin", "buffer", "creek", "divide", "gauge", "join", "runoff"],
    );
  });

  it("gives the 56 aquatic scenes unique, non-generic setup labels", () => {
    const originalIds = new Set(WATER_WATERSHED_ITEM_IDS);
    const aquatic = WATER_WATERSHED_RECORDS.filter((r) => !originalIds.has(r.id));
    assert.equal(aquatic.length, 56);
    const labels = aquatic.map((r) => {
      const scene = clueSceneFor(r.id);
      assert.ok(scene);
      assert.notEqual(scene.labelSetup, "A creek in the field", r.id);
      assert.notEqual(scene.labelSolved, "The water flows on", r.id);
      return scene.labelSetup;
    });
    assert.equal(new Set(labels).size, labels.length, "setup labels must be unique");
  });

  it("ships no narrated summary in this wave", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene);
      assert.equal("summary" in scene, false);
    }
  });
});

describe("answer-blind labels", () => {
  it("carries no digits in either label", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene);
      assert.doesNotMatch(scene.labelSetup, /\d/, `${record.id} setup label`);
      assert.doesNotMatch(scene.labelSolved, /\d/, `${record.id} solved label`);
    }
  });

  it("keeps every choice out of the setup label", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene);
      for (const choice of record.answer.choices) {
        assert.ok(
          !scene.labelSetup.toLowerCase().includes(choice.toLowerCase()),
          `${record.id}: setup label must not contain choice ${choice}`,
        );
      }
    }
  });
});

describe("scene data matches the question's givens", () => {
  it("draws the join widths the prompt's orders call for", () => {
    const first = clueSceneFor("water-watershed:stream-order:first");
    assert.ok(first && first.scene === "join");
    assert.equal(first.left, "thin");
    assert.equal(first.right, "thin");
    assert.equal(first.junctions, 1);
    const unequal = clueSceneFor("water-watershed:stream-order:unequal");
    assert.ok(unequal && unequal.scene === "join");
    assert.equal(unequal.left, "wide");
    assert.equal(unequal.right, "thin");
    assert.equal(unequal.junctions, 1);
    const three = clueSceneFor("water-watershed:stream-order:three-level");
    assert.ok(three && three.scene === "join");
    assert.equal(three.left, "wide");
    assert.equal(three.right, "wide");
    assert.equal(three.junctions, 2);
  });

  it("draws the gauge the prompt's reading calls for", () => {
    const cloudy = clueSceneFor("water-watershed:readings:cloudy");
    assert.ok(cloudy && cloudy.scene === "gauge");
    assert.equal(cloudy.reading, "cloudy");
    const ph = clueSceneFor("water-watershed:readings:ph");
    assert.ok(ph && ph.scene === "gauge");
    assert.equal(ph.reading, "ph");
    const oxygen = clueSceneFor("water-watershed:readings:oxygen");
    assert.ok(oxygen && oxygen.scene === "gauge");
    assert.equal(oxygen.reading, "oxygen");
  });

  it("draws the creek for every detective case and the divide for both valley items", () => {
    for (const id of [
      "water-watershed:detective:field",
      "water-watershed:detective:road",
      "water-watershed:detective:construction",
    ]) {
      const scene = clueSceneFor(id);
      assert.ok(scene && scene.scene === "creek", `${id} draws the creek`);
    }
    for (const id of [
      "water-watershed:watershed:divide",
      "water-watershed:watershed:two-outlets",
    ]) {
      const scene = clueSceneFor(id);
      assert.ok(scene && scene.scene === "divide", `${id} draws the divide`);
    }
  });

  it("draws the basin for detention and the buffer strip for the filter strip", () => {
    const basin = clueSceneFor("water-watershed:stewardship:detention");
    assert.ok(basin && basin.scene === "basin");
    const buffer = clueSceneFor("water-watershed:stewardship:buffer");
    assert.ok(buffer && buffer.scene === "buffer");
    const runoff = clueSceneFor("water-watershed:watershed:rain-path");
    assert.ok(runoff && runoff.scene === "runoff");
  });
});
