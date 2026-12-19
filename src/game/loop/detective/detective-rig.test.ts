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

const { HolmesRig, WatsonRig, HIGH_FIVE_CONTACT, CELEBRATE_LAYOUT, HANDSHAKE_LAYOUT, RIG_GEOMETRY } =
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

test("every Holmes pose renders to a non-empty SVG, both facings", () => {
  for (const pose of HOLMES_POSES) {
    for (const facing of ["left", "right"] as const) {
      const html = renderHolmes(pose, facing);
      assert.ok(html.includes("pair-drawing"), `${pose}/${facing} renders a new drawing`);
      assert.ok(html.includes(`detective-pose-${pose}`), `${pose} carries its pose class`);
      assert.ok(html.includes('aria-hidden="true"'), `${pose} is decorative`);
      assert.ok(html.includes('data-pair-rig="holmes"'), `${pose} is the whole-limb rig`);
      for (const part of ["leg-front","shin-front","foot-front","arm-front","fore-front","hand-front","head"]) {
        assert.ok(html.includes(`data-part="${part}"`), `${pose} has whole part ${part}`);
      }
      assert.ok(!html.includes("<image") && !html.includes("clipPath"), `${pose} has no sliced drawing`);
    }
  }
});

test("every Watson pose renders to a non-empty SVG, both facings", () => {
  for (const pose of WATSON_POSES) {
    for (const facing of ["left", "right"] as const) {
      const html = renderWatson(pose, facing);
      assert.ok(html.includes("pair-drawing"), `${pose}/${facing} renders a new drawing`);
      assert.ok(html.includes(`detective-pose-${pose}`), `${pose} carries its pose class`);
      assert.ok(html.includes('aria-hidden="true"'), `${pose} is decorative`);
      assert.ok(html.includes('data-pair-rig="watson"'), `${pose} is the whole-limb rig`);
      assert.ok(!html.includes("<image") && !html.includes("clipPath"), `${pose} has no sliced drawing`);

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

test("speaking flaps the mouth via the speaking class only", () => {
  assert.ok(renderHolmes("ack", "right", true).includes("detective-speaking"), "Holmes speaking class");
  assert.ok(renderWatson("read", "right", true).includes("detective-speaking"), "Watson speaking class");
  assert.ok(!renderWatson("read", "right", false).includes("detective-speaking"), "silent Watson has no flap class");
});

test("size budget: both rigs' SVG markup is at most 15 KB gz combined", () => {
  const combined =
    renderHolmes("dock", "right") + renderWatson("station-idle", "right");
  const gz = gzipSync(combined).length;
  assert.ok(gz <= 15 * 1024, `combined gz ${gz} B exceeds the 15 KB budget`);
});

test("U8 celebrate layout: CELEBRATE_LAYOUT offset makes the two contact anchors coincide exactly", () => {
  const { holmesContactPx, watsonContactPx, watsonOffsetPx } = CELEBRATE_LAYOUT;
  // Watson placed at watsonOffsetPx: his contact lands on Holmes's.
  const placedWatson = {
    x: watsonOffsetPx.x + watsonContactPx.x,
    y: watsonOffsetPx.y + watsonContactPx.y,
  };
  assert.ok(Math.abs(placedWatson.x - holmesContactPx.x) < 1e-9, "anchors coincide on x");
  assert.ok(Math.abs(placedWatson.y - holmesContactPx.y) < 1e-9, "anchors coincide on y");
  // FK-solved rig palms: Holmes facing right 108,44 and Watson
  // facing left 16,53, both ×104/178; Watson stands to the right.
  assert.ok(Math.abs(holmesContactPx.x - 63.1) < 0.05);
  assert.ok(Math.abs(holmesContactPx.y - 25.71) < 0.05);
  assert.ok(Math.abs(watsonOffsetPx.x - 53.75) < 0.05);
  assert.ok(Math.abs(watsonOffsetPx.y - -5.26) < 0.05);
  assert.equal(HIGH_FIVE_CONTACT.holmes, RIG_GEOMETRY.holmes.highFivePalm);
});

test("handshake layout + mouth inside face + closed at rest", () => {
  const s = 104 / 178;
  // Watson in flow after Holmes (120 units wide): palms coincide.
  const watsonPalmX = 120 * s + HANDSHAKE_LAYOUT.watsonOffsetPx.x + RIG_GEOMETRY.watson.handshakePalm.x * s;
  assert.ok(Math.abs(watsonPalmX - RIG_GEOMETRY.holmes.handshakePalm.x * s) < 1e-9);
  assert.ok(Math.abs(HANDSHAKE_LAYOUT.watsonOffsetPx.y + RIG_GEOMETRY.watson.handshakePalm.y * s
    - RIG_GEOMETRY.holmes.handshakePalm.y * s) < 1e-9);
  for (const who of ["holmes", "watson"] as const) {
    const { mouth, face } = RIG_GEOMETRY[who];
    const d = ((mouth.x - face.cx) / face.rx) ** 2 + ((mouth.y - face.cy) / face.ry) ** 2;
    assert.ok(d < 1, `${who} mouth inside face ellipse (${d})`);
  }
  assert.ok(renderHolmes("ack", "right", false).includes('data-mouth="closed"'));
  assert.ok(renderHolmes("ack", "right", true).includes('data-mouth="open"'));
});

test("palm anchors pinned to FK-solved pose landings (sabotage guard)", () => {
  assert.deepEqual(RIG_GEOMETRY.holmes.handshakePalm, { x: 110, y: 106 });
  assert.deepEqual(RIG_GEOMETRY.watson.handshakePalm, { x: 6, y: 110 });
  assert.deepEqual(RIG_GEOMETRY.holmes.highFivePalm, { x: 108, y: 44 });
  assert.deepEqual(RIG_GEOMETRY.watson.highFivePalm, { x: 16, y: 53 });
});
