/**
 * Envirothon expert videos: byte caps on the real assets, the
 * tap-only sound rule, reduced-motion still, and the dark gate
 * (every station released:false, so no card renders yet).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "../../assets/why-learn");
const hear = readFileSync(join(here, "HearExpert.tsx"), "utf8");
const picker = readFileSync(join(here, "SubjectPicker.tsx"), "utf8");
const stations = ["soil-lab", "water-watershed", "forest-cruiser", "wildlife", "field-maps"];

describe("expert videos — caps and gates", () => {
  it("loops stay card-sized and narrated cuts stay tap-sized", () => {
    for (const id of stations) {
      assert.ok(statSync(join(assets, `${id}-film.mp4`)).size <= 170_000, `${id} loop cap`);
      assert.ok(statSync(join(assets, `${id}-expert.mp4`)).size <= 1_500_000, `${id} narrated cap`);
      assert.ok(statSync(join(assets, `${id}-poster.webp`)).size <= 60_000, `${id} poster cap`);
    }
  });
  it("sound only on tap: video mounts after open, never muted-autoplay narration", () => {
    assert.ok(hear.includes("if (!open)"), "closed state renders only the button");
    assert.ok(hear.includes('preload="none"'), "no eager fetch");
    assert.ok(!hear.includes("\n          muted"), "narrated cut is not a muted loop");
  });
  it("reduced-motion / Save-Data get transcript, no video element", () => {
    assert.ok(hear.includes("usePrefersReducedMotion()"));
    assert.ok(hear.includes("saveData"));
    assert.ok(hear.includes("stillOnly ? null"), "still branch mounts no video");
    assert.ok(hear.includes("{video.transcript}"), "transcript always readable");
  });
  it("pause and close are at least 44px", () => {
    assert.ok(hear.includes("min-h-[44px] min-w-[44px]"));
  });
  it("stations stay dark and picker wires the sibling row", () => {
    for (const id of stations) {
      const index = readFileSync(join(here, "..", id, "index.ts"), "utf8");
      assert.ok(index.includes("released: false"), `${id} dark`);
    }
    assert.ok(picker.includes("<HearExpert subjectId={row.id} />"));
  });
});
