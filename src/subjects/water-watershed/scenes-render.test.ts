/**
 * Water scene render test — every real description, drawn
 * through the real film in both phases, via the setup-render
 * harness (esbuild bundles the component, react-dom/server
 * renders it, no browser needed).
 *
 * The setup film must not carry the answer: no drawn text
 * equals the item's correct answer, and no drawn text
 * equals a multi-word choice. The film carries no drawn
 * words at all — its labels ride the svg's aria-label, and
 * the setup labels were already pinned choice-free in
 * scenes.test.ts — so this check reads the whole markup.
 * The solved film must visibly differ from the setup film:
 * the water starts flowing.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { WATER_WATERSHED_RECORDS } from "./items.ts";
import { clueSceneFor } from "./scenes.ts";

const here = dirname(fileURLToPath(import.meta.url));

function loadFilmRenderer(): (itemId: string, phase: "setup" | "solved", withPlate?: boolean) => string {
  const out = join(mkdtempSync(join(tmpdir(), "water-scenes-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { WaterFilm } from "./film/WaterFilm.tsx";
        import { clueSceneFor } from "./scenes.ts";
        export const render = (itemId, phase, withPlate) => {
          const description = clueSceneFor(itemId);
          if (!description) throw new Error("no scene for " + itemId);
          return renderToStaticMarkup(
            createElement(WaterFilm, { description, phase, reduced: false, itemId: withPlate ? itemId : undefined }),
          );
        };
      `,
      resolveDir: here,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".css": "empty", ".mp3": "empty", ".webp": "dataurl" },
    write: false,
    logLevel: "silent",
  });
  writeFileSync(out, result.outputFiles[0].text);
  const mod = createRequire(import.meta.url)(out) as {
    render: (itemId: string, phase: "setup" | "solved", withPlate?: boolean) => string;
  };
  return mod.render;
}

const render = loadFilmRenderer();

describe("water film renders", () => {
  it("draws every item in both phases, and solved differs from setup", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      const setup = render(record.id, "setup");
      const solved = render(record.id, "solved");
      assert.ok(setup.includes("<svg"), `${record.id} setup draws an svg`);
      assert.ok(solved.includes("<svg"), `${record.id} solved draws an svg`);
      assert.notEqual(setup, solved, `${record.id}: solved must differ from setup`);
      assert.ok(setup.includes('viewBox="0 0 320 190"'), `${record.id} uses the 320x190 viewBox`);
    }
  });

  it("carries no answer text in either phase", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      for (const phase of ["setup", "solved"] as const) {
        const markup = render(record.id, phase);
        assert.ok(
          !markup.includes(record.answer.correct),
          `${record.id} ${phase} must not contain the correct answer`,
        );
        for (const choice of record.answer.choices) {
          if (choice.split(" ").length < 2) continue;
          assert.ok(
            !markup.toLowerCase().includes(choice.toLowerCase()),
            `${record.id} ${phase} must not contain choice ${choice}`,
          );
        }
      }
    }
  });

  it("draws a plate image for the 26 aquatic items with plates", () => {
    const plated = [
      "watersheds:1", "watersheds:4", "watersheds:6", "watersheds:7",
      "streams-wetlands:1", "streams-wetlands:4", "streams-wetlands:5",
      "streams-wetlands:6", "streams-wetlands:7", "streams-wetlands:8",
      "quality:4", "quality:5",
      "macroinvertebrates:3", "macroinvertebrates:7",
      "pollution-ogallala:5", "pollution-ogallala:6", "pollution-ogallala:7",
      "monitoring-policy:6",
    ];
    assert.equal(plated.length, 18);
    for (const suffix of plated) {
      const id = `water-watershed:${suffix}`;
      assert.ok(render(id, "setup", true).includes("<img"), `${id} draws its plate`);
    }
  });

  it("keeps identification plates out of setup, shows them solved", () => {
    // These plates picture the answer species/order, so setup
    // must draw the answer-blind scene instead (rock re-review).
    const idPlated = [
      "macroinvertebrates:1", "macroinvertebrates:2", "macroinvertebrates:6",
      "fish:1", "fish:2", "fish:3", "fish:4", "fish:5",
    ];
    for (const suffix of idPlated) {
      const id = `water-watershed:${suffix}`;
      assert.ok(!render(id, "setup", true).includes("<img"), `${id} setup hides its plate`);
      assert.ok(render(id, "solved", true).includes("<img"), `${id} solved draws its plate`);
    }
  });

  it("draws no words inside the svg", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      const markup = render(record.id, "setup");
      assert.ok(!markup.includes("<text"), `${record.id} draws no text elements`);
    }
  });
});
