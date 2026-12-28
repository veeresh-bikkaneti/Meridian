/** Wildlife scene contract — every question carries a picture
 * built only from its givens; labels answer-blind. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WILDLIFE_RECORDS, itemsForGroup } from "./items.ts";
import { clueSceneFor, WILDLIFE_FILMS } from "./scenes.ts";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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

describe("wildlife plates are distinct scenes", () => {
  const platesDir = join(dirname(fileURLToPath(import.meta.url)), "film", "plates");
  const plateFor = (scene: string) =>
    readFileSync(join(platesDir, `${scene}.svg`), "utf8");

  it("all 70 plate files are unique, sized as recorded, text-free", () => {
    const hashes = new Set<string>();
    for (const [id, description] of Object.entries(WILDLIFE_FILMS)) {
      const svg = plateFor(description.scene);
      assert.equal(
        Buffer.byteLength(svg),
        description.bytes,
        `${id}: recorded bytes match the plate file`,
      );
      assert.ok(!svg.includes("<text"), `${id}: no text drawn in the plate`);
      assert.ok(svg.includes("<linearGradient"), `${id}: layered shading`);
      hashes.add(createHash("sha256").update(svg).digest("hex"));
    }
    assert.equal(hashes.size, 70, "every plate is a distinct scene");
  });

  it("identification plates carry their deciding feature", () => {
    const features: Record<string, string> = {
      "wildlife:id:beak": "long thin probing bill",
      "wildlife:id:webbed-feet": "webbed feet",
      "wildlife:id:tracks-claws": "claw marks ahead",
      "wildlife:id:skulls-teeth": "flat ridged molars",
      "wildlife:id:big-eyes": "very large forward eyes",
      "wildlife:id:eyes-forward": "forward-facing eyes",
      "wildlife:id:camouflage": "brown moth on brown bark",
      "wildlife:id:key-step": "long legs and pointed bill",
      "wildlife:id:conflicting": "round four-toed print",
      "wildlife:signs:tracks": "five long toes",
      "wildlife:signs:scat-and-pellets": "small round pellets",
      "wildlife:signs:rub-and-scrape": "rubbed bark",
      "wildlife:food-webs:otter": "kelp fronds",
    };
    for (const [id, feature] of Object.entries(features)) {
      const scene = clueSceneFor(id);
      assert.ok(scene, id);
      assert.ok(
        plateFor(scene.scene).includes(feature),
        `${id} plate shows ${feature}`,
      );
    }
  });
});
