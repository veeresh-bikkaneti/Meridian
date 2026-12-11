/**
 * Soil scene render test — every real description, drawn
 * through the real renderer in both phases, via the
 * setup-render harness (esbuild bundles the component,
 * react-dom/server renders it, no browser needed).
 *
 * The setup film must not carry the answer: no drawn
 * text equals the item's correct answer, and no drawn
 * text equals a multi-word choice. Single-word corner
 * names are the triangle's own givens — "Silt" the
 * corner is not "Silt loam" the class — so the check
 * names the correct answer and the multi-word choices,
 * and the corner labels are pinned separately as givens.
 * The solved film must visibly spend the layout data:
 * the pin leaves the middle, the cut gains its rings.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { SOIL_LAB_RECORDS } from "./items.ts";
import { clueSceneFor } from "./scenes.ts";
import type { ClueScenePhase } from "../kit/clue-scene-types.ts";

const here = dirname(fileURLToPath(import.meta.url));

function loadSceneRenderer(): (itemId: string, phase: ClueScenePhase) => string {
  const out = join(mkdtempSync(join(tmpdir(), "soil-scenes-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { SoilScene } from "../../components/ui/clue-scene/clue-scene-kinds-soil.tsx";
        import { clueSceneFor } from "./scenes.ts";
        export const render = (itemId, phase) => {
          const description = clueSceneFor(itemId);
          if (!description) throw new Error("no scene for " + itemId);
          return renderToStaticMarkup(
            createElement("svg", { viewBox: "0 0 320 190" }, createElement(SoilScene, { description, phase })),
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
    loader: { ".css": "empty", ".mp3": "empty" },
    write: false,
    logLevel: "silent",
  });
  writeFileSync(out, result.outputFiles[0].text);
  const mod = createRequire(import.meta.url)(out) as {
    render: (itemId: string, phase: ClueScenePhase) => string;
  };
  return mod.render;
}

function drawnTexts(markup: string): string[] {
  return [...markup.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].trim());
}

describe("soil scene renders", () => {
  const render = loadSceneRenderer();

  it("draws every scene in both phases without throwing", () => {
    for (const record of SOIL_LAB_RECORDS) {
      for (const phase of ["setup", "solved"] as const) {
        const markup = render(record.id, phase);
        assert.ok(markup.includes("<svg"), `${record.id} ${phase} draws a frame`);
        assert.ok(markup.includes("<g"), `${record.id} ${phase} draws content`);
      }
    }
  });

  it("draws no text equal to the correct answer or a multi-word choice", () => {
    for (const record of SOIL_LAB_RECORDS) {
      const texts = drawnTexts(render(record.id, "setup")).map((t) => t.toLowerCase());
      const forbidden = [
        record.answer.correct,
        ...record.answer.choices.filter((c) => c.includes(" ")),
      ].map((c) => c.toLowerCase());
      for (const text of texts) {
        assert.ok(!forbidden.includes(text), `${record.id}: setup draws ${JSON.stringify(text)}`);
      }
    }
  });

  it("labels the triangle's corners, and nothing else, in the triangle scenes", () => {
    for (const id of [
      "soil-lab:texture:triangle-drag",
      "soil-lab:texture:triangle-read",
      "soil-lab:texture:parts-sum",
    ]) {
      const texts = drawnTexts(render(id, "setup")).sort();
      assert.deepEqual(texts, ["Clay", "Sand", "Silt"]);
    }
  });

  it("moves the pin from the middle to the mix on solve", () => {
    const setup = render("soil-lab:texture:triangle-drag", "setup");
    const solved = render("soil-lab:texture:triangle-drag", "solved");
    const scene = clueSceneFor("soil-lab:texture:triangle-drag");
    assert.ok(scene && scene.kind === "soil-scene" && scene.data.scene === "texture-triangle");
    assert.ok(setup.includes('cx="160"'), "setup parks the pin in the middle");
    assert.ok(
      solved.includes(`cx="${scene.data.pinX}"`),
      "solved drops the pin where the mix points",
    );
    assert.notEqual(setup, solved);
  });

  it("rings the asked layer only on solve", () => {
    const setup = render("soil-lab:profile:top", "setup");
    const solved = render("soil-lab:profile:top", "solved");
    assert.doesNotMatch(setup, /cs-ring/);
    assert.match(solved, /cs-ring/);
    assert.notEqual(setup, solved);
  });

  it("draws the strip with no words at all", () => {
    assert.deepEqual(drawnTexts(render("soil-lab:chemistry:acid", "setup")), []);
    assert.deepEqual(drawnTexts(render("soil-lab:chemistry:ten-times", "setup")), []);
  });
});

describe("soil scene dispatch", () => {
  // The same descriptions, drawn through the production dispatcher
  // (ClueScene/SceneArt) instead of the renderer directly. A missing
  // "soil-scene" case leaves the art area empty, so the pin assertions
  // below fail — the direct-render tests above cannot catch that.
  const render = loadClueSceneRenderer();

  it("reaches the soil renderer through ClueScene in both phases", () => {
    const scene = clueSceneFor("soil-lab:texture:triangle-drag");
    assert.ok(scene && scene.kind === "soil-scene" && scene.data.scene === "texture-triangle");
    const setup = render("soil-lab:texture:triangle-drag", "setup");
    const solved = render("soil-lab:texture:triangle-drag", "solved");
    assert.ok(setup.includes('cx="160"'), "setup parks the pin in the middle");
    assert.ok(
      solved.includes(`cx="${scene.data.pinX}"`),
      "solved drops the pin where the mix points",
    );
    assert.notEqual(setup, solved);
  });
});

function loadClueSceneRenderer(): (itemId: string, phase: ClueScenePhase) => string {
  const out = join(mkdtempSync(join(tmpdir(), "soil-dispatch-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { ClueScene } from "../../components/ui/clue-scene/ClueScene.tsx";
        import { clueSceneFor } from "./scenes.ts";
        export const render = (itemId, phase) => {
          const description = clueSceneFor(itemId);
          if (!description) throw new Error("no scene for " + itemId);
          return renderToStaticMarkup(
            createElement(ClueScene, { description, phase, reduced: true }),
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
    loader: { ".css": "empty", ".mp3": "empty" },
    write: false,
    logLevel: "silent",
  });
  writeFileSync(out, result.outputFiles[0].text);
  const mod = createRequire(import.meta.url)(out) as {
    render: (itemId: string, phase: ClueScenePhase) => string;
  };
  return mod.render;
}
