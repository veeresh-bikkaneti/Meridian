import assert from "node:assert/strict";
import test from "node:test";
import { gzipSync } from "node:zlib";

// Module resolution for `@/` imports + `.tsx` transpile, mirroring
// read-aloud-button.test.ts. Components are imported dynamically AFTER
// register() so the hook is in place when their specifiers resolve.
import { register } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");

const HOOKS_SOURCE = [
  "import { statSync } from 'node:fs';",
  "import { fileURLToPath, pathToFileURL } from 'node:url';",
  "import { dirname, resolve as resolvePath } from 'node:path';",
  "const ROOT = " + JSON.stringify(REPO_ROOT) + ";",
  "const TS_URL = pathToFileURL(resolvePath(ROOT, 'node_modules/typescript/lib/typescript.js')).href;",
  "const PROBE_EXTS = ['', '.ts', '.tsx'];",
  "function isFile(p) { try { return statSync(p).isFile(); } catch (e) { return false; } }",
  "export async function resolve(specifier, context, nextResolve) {",
  "  if (specifier.startsWith('@/')) {",
  "    const base = resolvePath(ROOT, 'src', specifier.slice(2));",
  "    for (const ext of PROBE_EXTS) {",
  "      const cand = base + ext;",
  "      if (isFile(cand)) return { url: pathToFileURL(cand).href, shortCircuit: true };",
  "    }",
  "  }",
  "  return nextResolve(specifier, context);",
  "}",
  "export async function load(url, context, nextLoad) {",
  "  if (url.endsWith('.tsx')) {",
  "    const { readFileSync } = await import('node:fs');",
  "    const ts = await import(TS_URL);",
  "    const out = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {",
  "      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },",
  "    });",
  "    return { format: 'module', source: out.outputText, shortCircuit: true };",
  "  }",
  "  return nextLoad(url, context);",
  "}",
].join("\n");

register("data:text/javascript," + encodeURIComponent(HOOKS_SOURCE));

const { HolmesRig, WatsonRig, CELEBRATE_LAYOUT } =
  (await import("../../../components/ui/DetectivePair.tsx")) as typeof import("../../../components/ui/DetectivePair.tsx");
const { HOLMES_POSES, WATSON_POSES } =
  (await import("./detective-poses.ts")) as typeof import("./detective-poses.ts");

function renderHolmes(pose: (typeof HOLMES_POSES)[number], facing: "left" | "right", speaking = false) {
  return renderToString(createElement(HolmesRig, { pose, facing, speaking }));
}

function renderWatson(pose: (typeof WATSON_POSES)[number], facing: "left" | "right", speaking = false) {
  return renderToString(createElement(WatsonRig, { pose, facing, speaking }));
}

test("pose enums are exactly the U5 contract sets", () => {
  assert.deepEqual([...HOLMES_POSES], [
    "dock",
    "walk",
    "search",
    "berth-think",
    "ack",
    "announce",
    "gaze-up",
    "card-look",
    "celebrate-jump",
    "high-five",
    "clap",
    "pout",
  ]);
  assert.deepEqual([...WATSON_POSES], [
    "walk",
    "read",
    "think",
    "station-idle",
    "notebook-mark",
    "gasp",
    "celebrate-jump",
    "high-five",
    "clap",
    "pout",
  ]);
});

test("every Holmes pose renders the painted figure, both facings", () => {
  for (const pose of HOLMES_POSES) {
    for (const facing of ["left", "right"] as const) {
      const html = renderHolmes(pose, facing);
      assert.ok(html.includes("pair-drawing"), `${pose}/${facing} renders the figure box`);
      assert.ok(html.includes(`detective-pose-${pose}`), `${pose} carries its pose class`);
      assert.ok(html.includes('aria-hidden="true"'), `${pose} is decorative`);
      assert.ok(html.includes('data-pair-rig="holmes"'), `${pose} is Holmes`);
      assert.ok(html.includes("pair-holmes.webp"), `${pose} paints the approved Holmes pose`);
      assert.ok(html.includes('alt=""'), `${pose} img is decorative`);
      assert.ok(!html.includes("<svg") && !html.includes("data-part"), `${pose} has no flat rig shapes`);
    }
  }
});

test("every Watson pose renders the painted figure, both facings", () => {
  for (const pose of WATSON_POSES) {
    for (const facing of ["left", "right"] as const) {
      const html = renderWatson(pose, facing);
      assert.ok(html.includes("pair-drawing"), `${pose}/${facing} renders the figure box`);
      assert.ok(html.includes(`detective-pose-${pose}`), `${pose} carries its pose class`);
      assert.ok(html.includes('aria-hidden="true"'), `${pose} is decorative`);
      assert.ok(html.includes('data-pair-rig="watson"'), `${pose} is Watson`);
      assert.ok(html.includes("pair-watson.webp"), `${pose} paints the approved Watson pose`);
      assert.ok(html.includes('alt=""'), `${pose} img is decorative`);
      assert.ok(!html.includes("<svg") && !html.includes("data-part"), `${pose} has no flat rig shapes`);
    }
  }
});

test("facing flips via transform, never by duplicating art", () => {
  assert.ok(renderHolmes("dock", "left").includes("scaleX(-1)"), "Holmes left flips");
  assert.ok(!renderHolmes("dock", "right").includes("scaleX(-1)"), "Holmes right is base art");
  assert.ok(renderWatson("read", "right").includes("scaleX(-1)"), "Watson right flips (base art profiles left)");
  assert.ok(!renderWatson("read", "left").includes("scaleX(-1)"), "Watson left is base art");
});

test("no pipe anywhere, and no banned colours sneak back", () => {
  const all = [
    ...HOLMES_POSES.map((p) => renderHolmes(p, "right")),
    ...WATSON_POSES.map((p) => renderWatson(p, "right")),
  ].join("\n");
  assert.ok(!/pipe/i.test(all), "no pipe substring in any pose");
  // The pre-approval palette: Holmes teal family, Watson browns as coat.
  for (const banned of ["#0f766e", "#134e4a", "#5f4b32", "#6b543a", "#7a6248"]) {
    assert.ok(!all.toLowerCase().includes(banned), `banned colour ${banned} absent`);
  }
});

test("speaking bobs the whole figure via the speaking class only", () => {
  assert.ok(renderHolmes("ack", "right", true).includes("detective-speaking"), "Holmes speaking class");
  assert.ok(renderWatson("read", "right", true).includes("detective-speaking"), "Watson speaking class");
  assert.ok(!renderWatson("read", "right", false).includes("detective-speaking"), "silent Watson has no bob class");
});

test("figures carry no backdrop (owner ruling 2026-12-20: bg invisible)", () => {
  assert.ok(!renderHolmes("dock", "right").includes("data-halo"), "Holmes has no halo");
  assert.ok(!renderWatson("station-idle", "right").includes("data-halo"), "Watson has no halo");
  assert.ok(!renderHolmes("dock", "right").includes("pair-halo"), "no halo element");
});

test("size budget: both figures' markup is at most 15 KB gz combined", () => {
  const combined =
    renderHolmes("dock", "right") + renderWatson("station-idle", "right");
  const gz = gzipSync(combined).length;
  assert.ok(gz <= 15 * 1024, `combined gz ${gz} B exceeds the 15 KB budget`);
});

test("U8 celebrate layout: painted pair side by side, feet level, spark over the gap", () => {
  const { holmesContactPx, watsonOffsetPx, rigHeightPx } = CELEBRATE_LAYOUT;
  assert.equal(rigHeightPx, 104);
  // Watson stands right of Holmes's 70px box edge-to-edge-ish and
  // his feet stay level with Holmes's (no palm-contact lift).
  assert.ok(Math.abs(watsonOffsetPx.x - 53.75) < 0.05);
  assert.equal(watsonOffsetPx.y, 0);
  // Spark anchor sits above the figures' shoulders, between heads.
  assert.ok(holmesContactPx.x > 49 && holmesContactPx.x < 78, "spark over the gap");
  assert.ok(holmesContactPx.y < 40, "spark crowns, never masks");
});
