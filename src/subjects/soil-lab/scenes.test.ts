/**
 * Soil Lab scene contract — every question carries a
 * drawing, and every drawing is built only from its own
 * question's givens.
 *
 * The guards tie the scene data to the records, so a
 * drift in either file breaks here instead of reaching
 * a child: triangle pins recover the prompt's mix,
 * strip markers recover the prompt's readings, cut
 * highlights recover the asked layer's letter, and no
 * setup label carries a digit or a choice.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SOIL_LAB_RECORDS, itemsForGroup } from "./items.ts";
import { clueSceneFor } from "./scenes.ts";
import { SOIL_SCENE_TRIANGLE } from "../kit/clue-scene-soil-types.ts";
import { classifyTexture, pointToMix } from "./texture.ts";

const GROUPS = ["7-10", "10-18", "18+"] as const;

function mixFromPrompt(prompt: string): { sand: number; silt: number; clay: number } {
  const part = (name: string) => {
    const match = prompt.match(new RegExp(`(\\d+(?:\\.\\d+)?)% ${name}`));
    assert.ok(match, `prompt names a ${name} percent`);
    return Number(match[1]);
  };
  const sand = part("sand");
  const silt = part("silt");
  const clayMatch = prompt.match(/(\d+(?:\.\d+)?)% clay/);
  const clay = clayMatch ? Number(clayMatch[1]) : 100 - sand - silt;
  return { sand, silt, clay };
}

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
    assert.equal(covered.size, SOIL_LAB_RECORDS.length);
    assert.equal(clueSceneFor("soil-lab:no-such-item"), null);
  });

  it("uses all eight scene kinds", () => {
    const kinds = new Set<string>();
    for (const record of SOIL_LAB_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene && scene.kind === "soil-scene");
      kinds.add(scene.data.scene);
    }
    assert.equal(kinds.size, 8);
  });

  it("ships no narrated summary in this wave", () => {
    for (const record of SOIL_LAB_RECORDS) {
      assert.equal(clueSceneFor(record.id)?.summary, undefined);
    }
  });
});

describe("answer-blind labels", () => {
  it("carries no digits in either label", () => {
    for (const record of SOIL_LAB_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene);
      assert.doesNotMatch(scene.labelSetup, /\d/, `${record.id} setup label`);
      assert.doesNotMatch(scene.labelSolved, /\d/, `${record.id} solved label`);
    }
  });

  it("keeps every choice out of the setup label", () => {
    for (const record of SOIL_LAB_RECORDS) {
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
  it("parks triangle pins on the prompt's mix, in the right class", () => {
    for (const id of [
      "soil-lab:texture:triangle-drag",
      "soil-lab:texture:triangle-read",
      "soil-lab:texture:parts-sum",
    ]) {
      const record = SOIL_LAB_RECORDS.find((r) => r.id === id);
      assert.ok(record);
      const scene = clueSceneFor(id);
      assert.ok(scene && scene.kind === "soil-scene" && scene.data.scene === "texture-triangle");
      const mix = pointToMix({ x: scene.data.pinX, y: scene.data.pinY }, SOIL_SCENE_TRIANGLE);
      assert.ok(mix, "pin sits inside the triangle");
      const wanted = mixFromPrompt(record.answer.prompt);
      for (const part of ["sand", "silt", "clay"] as const) {
        assert.ok(Math.abs(mix[part] - wanted[part]) < 1, `${id} pin ${part}`);
      }
      if (id !== "soil-lab:texture:parts-sum") {
        assert.equal(classifyTexture(mix.sand, mix.silt, mix.clay), record.answer.correct);
      }
    }
  });

  it("marks every strip at exactly the prompt's pH readings", () => {
    for (const record of SOIL_LAB_RECORDS) {
      const scene = clueSceneFor(record.id);
      if (!scene || scene.kind !== "soil-scene" || scene.data.scene !== "ph-strip") continue;
      const readings = [...new Set([...record.answer.prompt.matchAll(/pH (\d+)/g)].map((m) => Number(m[1])))];
      assert.deepEqual([...scene.data.readings].sort(), [...readings].sort(), record.id);
    }
    for (const id of ["soil-lab:chemistry:acid", "soil-lab:chemistry:ten-times"]) {
      const record = SOIL_LAB_RECORDS.find((r) => r.id === id);
      assert.ok(record);
      const scene = clueSceneFor(id);
      assert.ok(scene && scene.kind === "soil-scene" && scene.data.scene === "ph-strip");
      const readings = [...new Set([...record.answer.prompt.matchAll(/pH (\d+)/g)].map((m) => Number(m[1])))];
      assert.deepEqual([...scene.data.readings].sort(), [...readings].sort());
    }
  });

  it("highlights the layer the question asks about", () => {
    for (const [id, focus] of [
      ["soil-lab:profile:top", "O"],
      ["soil-lab:profile:bedrock", "R"],
      ["soil-lab:profile:subsoil", "B"],
    ] as const) {
      const record = SOIL_LAB_RECORDS.find((r) => r.id === id);
      assert.ok(record);
      const scene = clueSceneFor(id);
      assert.ok(scene && scene.kind === "soil-scene" && scene.data.scene === "profile-cut");
      assert.equal(scene.data.focus, focus);
      assert.equal(record.answer.correct, `Layer ${focus}`);
    }
    const order = clueSceneFor("soil-lab:profile:order");
    assert.ok(order && order.kind === "soil-scene" && order.data.scene === "profile-cut");
    assert.equal(order.data.focus, "all");
  });

  it("draws rows across the slope only for the contour question", () => {
    const runoff = clueSceneFor("soil-lab:stewardship:runoff");
    assert.ok(runoff && runoff.kind === "soil-scene" && runoff.data.scene === "slope-rain");
    assert.equal(runoff.data.rows, "none");
    const contour = clueSceneFor("soil-lab:stewardship:contour");
    assert.ok(contour && contour.kind === "soil-scene" && contour.data.scene === "slope-rain");
    assert.equal(contour.data.rows, "across");
    const record = SOIL_LAB_RECORDS.find((r) => r.id === "soil-lab:stewardship:contour");
    assert.ok(record?.answer.prompt.includes("across"));
  });
  it("never draws contour rows the prompt did not give", () => {
    for (const record of SOIL_LAB_RECORDS) {
      const scene = clueSceneFor(record.id);
      if (!scene || scene.kind !== "soil-scene" || scene.data.scene !== "slope-rain") continue;
      if (scene.data.rows === "across") {
        assert.ok(record.answer.prompt.includes("across"), `${record.id}: rows across without prompt given`);
      }
    }
  });

  it("survey and land-capability scenes match their topic", () => {
    for (const record of SOIL_LAB_RECORDS) {
      const scene = clueSceneFor(record.id);
      assert.ok(scene && scene.kind === "soil-scene");
      if (record.id.startsWith("soil-lab:survey-maps-site:")) {
        assert.ok(
          ["soil-map", "profile-cut", "slope-rain"].includes(scene.data.scene),
          `${record.id}: survey scene ${scene.data.scene}`,
        );
        if (scene.data.scene === "slope-rain") assert.equal(scene.data.rows, "none");
      }
      if (record.id.startsWith("soil-lab:land-capability-use:") && scene.data.scene === "slope-rain") {
        assert.equal(scene.data.rows, "none", `${record.id}: contour rows on a capability item`);
      }
    }
    // The map items themselves must show the map, not a profile cut.
    for (const slug of ["what-is-survey", "map-unit-meaning", "wss-lookup", "rating-very-limited", "map-vs-field", "policy-prime-paving", "scenario-chain-map", "defend-full-plan"]) {
      const scene = clueSceneFor(`soil-lab:survey-maps-site:${slug}`);
      assert.ok(scene && scene.kind === "soil-scene" && scene.data.scene === "soil-map", slug);
    }
  });
});
