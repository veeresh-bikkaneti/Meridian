import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { read } from "./pair-guards-css.test.ts";
import { pairImportScan } from "./pair-guards-imports.test.ts";
import { assertCoMatchFinite, assertFiniteCss } from "./pair-guards-motion.test.ts";

/** TD-04.6 hardening sabotage fixtures: every shape below evaded
 * the guard before this lane; each must now fail closed, and the
 * neighbouring legal shape must stay green. */
describe("pair guards hardening (TD-04.6)", () => {
  it("non-import loaders fail closed", () => {
    const evil: [string, string][] = [
      ["worker url", 'new Worker(new URL("./pair-host.tsx", import.meta.url));'],
      ["shared worker", 'new SharedWorker("./pair-host.js");'],
      ["importScripts", 'importScripts("./pair-host.js");'],
      ["createRequire", 'import { createRequire } from "node:module"; const r = createRequire(import.meta.url); r("./pair-host");'],
      ["module.require", 'module.require("./pair-host");'],
      ["aliased require", 'const r = require; r("./pair-host");'],
      ["aliased module.require", 'const r = module.require; r("./pair-host");'],
      ["destructured require", 'const { require: r } = module; r("./pair-host");'],
      ["import-equals", 'import host = require("./pair-host");'],
      ["eval", 'eval("import(\\"./pair-host\\")");'],
      ["Function", 'new Function("return import(\\"./pair-host\\")")();'],
      ["blob url", 'const u = URL.createObjectURL(new Blob(["x"])); import(u);'],
      ["test module import", 'import { x } from "./pair-guards.test.ts";'],
      ["pair-scripts elsewhere", 'import { PAIR_SCRIPTS } from "@/game/loop/detective/pair-scripts";'],
      ["detective.css elsewhere", 'import "@/game/loop/detective/detective.css";'],
      ["film String.raw", "const f = String.raw`pair-film.mp4`;"],
      ["film join", 'const f = ["pair", "film.mp4"].join("-");'],
      ["film fromCharCode", "const f = String.fromCharCode(112,97,105,114,45,102,105,108,109);"],
    ];
    for (const [name, src] of evil) {
      assert.ok(pairImportScan("components/evil.tsx", src).violations.length > 0,
        `${name} must fail closed`);
    }
    // Neighbouring legal shapes stay green.
    assert.deepEqual(pairImportScan("components/play-loaded.tsx",
      'import { PAIR_SCRIPTS } from "@/game/loop/detective/pair-scripts";').violations, []);
    assert.deepEqual(pairImportScan("components/ok.tsx",
      'const label = ["pair", "host"].join("-");').violations, []);
  });

  it("cross-selector pair rules are finite-motion scanned", () => {
    for (const css of [
      ":is(.pair-host) { animation: x 1s infinite; }",
      "[class*=pair-host] { animation: x 1s infinite; }",
      "[class~=pair-host] { animation: x 6s; }",
      ".wrap [class^=pair-host] { animation: x 1s infinite; }",
      ":where(.pair-host) { animation-duration: 9s; }",
    ]) {
      assert.throws(() => assertFiniteCss(css, true), css);
    }
    assert.equal(assertFiniteCss(".other { animation: x 1s infinite; }", true), 0);
    // Budget is the 4.8s motion window, not <5s.
    assert.throws(() => assertFiniteCss(".pair-host { animation: x 4.9s; }", true));
    assert.ok(assertFiniteCss(".pair-host { animation: x 0.3s 16; }", true) >= 1);
  });

  it("cross-selector co-match compounds duration x count (AC-5)", () => {
    // Each selector alone is inside budget; together 2s x 3 = 6s.
    assert.throws(() => assertCoMatchFinite(
      ".pair-host { animation-duration: 2s; } [class*=pair-host] { animation-iteration-count: 3; }"));
    assert.throws(() => assertCoMatchFinite(
      ":is(.pair-host) { animation: x 2s; } .pair-host { animation-iteration-count: infinite; }"));
    assert.throws(() => assertCoMatchFinite(
      ".pair-host { animation: x 1s; } div { animation-iteration-count: 9; }"));
    // Neighbouring legal compound stays green: 0.3s x 16 = 4.8s.
    assert.ok(assertCoMatchFinite(
      ".pair-host { animation-duration: 0.3s; } [class*=pair-host] { animation-iteration-count: 16; }") >= 1);
    // Shipped stylesheet compounds inside budget.
    const css = read("../../game/loop/detective/detective.css");
    assert.ok(assertCoMatchFinite(css) >= 1, "shipped pair motion co-match checked");
  });

  it("a11y focus pins: rings, inert aria, unmount restore (AC-4)", () => {
    const css = read("../../game/loop/detective/detective.css");
    assert.ok(css.includes(".pair-film-transcript summary:focus-visible"),
      "transcript summary focus-visible ring");
    assert.ok(css.includes(".pair-host-film:focus-visible"),
      "video focus-visible ring");
    const host = read("./pair-host.tsx");
    // Ring without a Tab stop: Play/seek/sound/transcript/Close
    // are the film controls; the video itself stays out of the
    // Tab cycle (tabIndex -1, still focusable on click/programmatic).
    assert.ok(host.includes('className="pair-host-film" tabIndex={-1}'),
      "video keeps focus ring but no Tab stop");
    assert.ok(host.includes("aria-expanded={filmOpen ? undefined : false}"),
      "Watch does not advertise aria-expanded while inert");
    assert.ok(host.includes("filmOpenRef.current"),
      "unmount-while-open cleanup exists");
    assert.ok(host.includes("preFilmFocusRef"),
      "unmount-while-open restores pre-film focus");
    assert.ok(host.includes('el.removeAttribute("inert")'),
      "unmount-while-open un-inerts background");
  });
});
