/**
 * Ending drawings file rules (FW-09.10): each drawing is clean
 * vector art in its character's viewBox, small enough to load
 * lazily at a case ending.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const drawingsDir = join(
  here,
  "../../../public/assets/detective/pair-drawings",
);
const MAX_BYTES = 30_000;
const MAX_COLOURS = 16;

const DRAWINGS: ReadonlyArray<readonly [string, string]> = [
  ["holmes-celebrate-jump.svg", "0 0 120 178"],
  ["holmes-high-five.svg", "0 0 120 178"],
  ["holmes-clap.svg", "0 0 120 178"],
  ["holmes-ack.svg", "0 0 120 178"],
  ["watson-celebrate-jump.svg", "0 0 134 140"],
  ["watson-high-five.svg", "0 0 134 140"],
  ["watson-clap.svg", "0 0 134 140"],
  ["watson-station-idle.svg", "0 0 134 140"],
];

describe("pair ending drawings", () => {
  for (const [file, viewBox] of DRAWINGS) {
    it(`${file} is clean vector art in viewBox ${viewBox}`, () => {
      const path = join(drawingsDir, file);
      const svg = readFileSync(path, "utf8");
      assert.ok(statSync(path).size <= MAX_BYTES, `${file} over size cap`);
      assert.ok(svg.includes(`viewBox="${viewBox}"`), `${file} viewBox`);
      assert.ok(!svg.includes("<image"), `${file} embeds raster art`);
      assert.ok(!svg.includes("<script"), `${file} has a script`);
      assert.ok(!svg.includes("filter"), `${file} uses a live filter`);
      assert.ok(!/href\s*=/.test(svg), `${file} references outside art`);
      const colours = new Set(
        [...svg.matchAll(/fill="(#[0-9a-fA-F]{6})"/g)].map((m) =>
          m[1].toLowerCase(),
        ),
      );
      assert.ok(
        colours.size <= MAX_COLOURS,
        `${file} has ${colours.size} colours`,
      );
    });
  }
});
