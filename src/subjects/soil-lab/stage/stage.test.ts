/**
 * Texture stage tests — the pure logic the board runs on,
 * plus a static-markup render of the board itself (the
 * clue-scene setup-render harness: esbuild bundles the
 * component, react-dom/server renders it, no browser
 * needed). Keyboard movement and reduced motion are
 * pinned here: the arrow-key step is a pure function, and
 * the reduced render carries the still marker the
 * stylesheet keys off.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { classifyTexture, mixToPoint, pointToMix, type TextureClass } from "../texture.ts";
import {
  STAGE_MIX,
  STAGE_TARGET,
  STAGE_TRIANGLE,
  START_MIX,
  PIN_STEP_PERCENT,
  formatMix,
  gridlinesFor,
  landingOutcome,
  movePin,
  wrongKey,
} from "./soil-stage-data.ts";

const here = dirname(fileURLToPath(import.meta.url));

describe("stage data", () => {
  it("deals the worked mix and computes its class", () => {
    assert.deepEqual(STAGE_MIX, { sand: 50, silt: 20, clay: 30 });
    assert.equal(STAGE_TARGET, "Sandy clay loam");
    assert.equal(STAGE_TARGET, classifyTexture(50, 20, 30));
  });

  it("draws twelve gridlines, every end on the triangle's edge", () => {
    const lines = gridlinesFor(STAGE_TRIANGLE);
    assert.equal(lines.length, 12);
    for (const line of lines) {
      for (const point of [
        { x: line.x1, y: line.y1 },
        { x: line.x2, y: line.y2 },
      ]) {
        const mix = pointToMix(point, STAGE_TRIANGLE);
        assert.ok(mix, "gridline end sits on the triangle");
        const smallest = Math.min(mix.sand, mix.silt, mix.clay);
        assert.ok(smallest < 1e-6, "gridline end sits on an edge");
      }
    }
  });

  it("moves the pin the arrow-key way and keeps the parts whole", () => {
    const start = { ...START_MIX };
    const left = movePin(start, "left", PIN_STEP_PERCENT);
    assert.equal(left.sand, start.sand + PIN_STEP_PERCENT);
    assert.equal(left.silt, start.silt - PIN_STEP_PERCENT);
    assert.equal(left.clay, start.clay);
    const right = movePin(start, "right", PIN_STEP_PERCENT);
    assert.equal(right.sand, start.sand - PIN_STEP_PERCENT);
    assert.equal(right.silt, start.silt + PIN_STEP_PERCENT);
    const up = movePin(start, "up", PIN_STEP_PERCENT);
    assert.equal(up.clay, start.clay + PIN_STEP_PERCENT);
    assert.equal(up.sand, start.sand - PIN_STEP_PERCENT);
    const down = movePin(start, "down", PIN_STEP_PERCENT);
    assert.equal(down.clay, start.clay - PIN_STEP_PERCENT);
    assert.equal(down.sand, start.sand + PIN_STEP_PERCENT);
    for (const moved of [left, right, up, down]) {
      assert.equal(moved.sand + moved.silt + moved.clay, 100);
      assert.ok(moved.sand >= 0 && moved.silt >= 0 && moved.clay >= 0);
      assert.ok(moved.sand <= 100 && moved.silt <= 100 && moved.clay <= 100);
    }
    // Arrow travel matches the triangle: left moves the
    // drawn pin left, up moves it up.
    const startPoint = mixToPoint(start, STAGE_TRIANGLE);
    assert.ok(mixToPoint(left, STAGE_TRIANGLE).x < startPoint.x);
    assert.ok(mixToPoint(right, STAGE_TRIANGLE).x > startPoint.x);
    assert.ok(mixToPoint(up, STAGE_TRIANGLE).y < startPoint.y);
    assert.ok(mixToPoint(down, STAGE_TRIANGLE).y > startPoint.y);
  });

  it("stops at the triangle's edges instead of leaving it", () => {
    let mix = { sand: 100, silt: 0, clay: 0 };
    for (let i = 0; i < 60; i++) mix = movePin(mix, "left", PIN_STEP_PERCENT);
    assert.deepEqual(mix, { sand: 100, silt: 0, clay: 0 });
    mix = { sand: 0, silt: 0, clay: 100 };
    for (let i = 0; i < 60; i++) mix = movePin(mix, "up", PIN_STEP_PERCENT);
    assert.deepEqual(mix, { sand: 0, silt: 0, clay: 100 });
  });

  it("counts wrong landings per distinct region", () => {
    const seen = new Set<TextureClass>([]);
    assert.equal(landingOutcome(STAGE_TARGET, STAGE_TARGET, seen), "correct");
    assert.equal(landingOutcome("Clay loam", STAGE_TARGET, seen), "feedback");
    seen.add("Clay loam");
    assert.equal(landingOutcome("Clay loam", STAGE_TARGET, seen), "feedback");
    assert.equal(landingOutcome("Sandy clay", STAGE_TARGET, seen), "reveal");
    assert.equal(landingOutcome(STAGE_TARGET, STAGE_TARGET, seen), "correct");
  });

  it("names wrong landings by the region landed in", () => {
    assert.equal(wrongKey("Clay loam"), "soil-lab:triangle:Clay loam");
  });

  it("reads the pin's mix back in whole percents", () => {
    assert.equal(formatMix({ sand: 50, silt: 20, clay: 30 }), "Sand 50 · Silt 20 · Clay 30");
  });
});

function loadStageRenderer(reduced: boolean): () => string {
  const out = join(mkdtempSync(join(tmpdir(), "soil-stage-")), "render.cjs");
  const result = buildSync({
    stdin: {
      contents: `
        import { createElement } from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { SoilStage } from "./SoilStage.tsx";
        export const render = () =>
          renderToStaticMarkup(createElement(SoilStage, { onCorrect: () => {}, onWrong: () => {}, reduced: ${reduced} }));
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
  const mod = createRequire(import.meta.url)(out) as { render: () => string };
  return mod.render;
}

describe("stage render", () => {
  it("renders the pin as a button with the mix and the keys", () => {
    const markup = loadStageRenderer(false)();
    assert.match(markup, /data-testid="soil-pin"/);
    assert.match(markup, /Arrow keys move it, Enter places it/);
    assert.match(markup, /50% sand, 20% silt, and 30% clay/);
    assert.match(markup, /data-testid="soil-readout"/);
    assert.doesNotMatch(markup, /data-reduced="true"/);
  });

  it("marks the reduced render still, so the pin never travels", () => {
    const markup = loadStageRenderer(true)();
    assert.match(markup, /data-reduced="true"/);
    const css = readFileSync(join(here, "stage.css"), "utf8");
    assert.ok(css.includes('.soil-stage[data-reduced="true"] .soil-pin,'));
    assert.ok(css.includes("transition: none;"));
  });

  it("gives the pin a fingertip target in the stylesheet", () => {
    const css = readFileSync(join(here, "stage.css"), "utf8");
    assert.match(css, /\.soil-pin \{\s*position: absolute;\s*width: 48px;\s*height: 48px;/);
  });
});
