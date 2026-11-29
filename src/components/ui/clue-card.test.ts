/**
 * ClueCard render contract (TD-04.4a): the card moved verbatim out of
 * LoopScreen, so the locked vs revealed DOM must match the original
 * exactly — aria-label, eyebrow, bodies. Rendering uses renderToString
 * (node:test runs without jsdom), following the read-aloud-button /
 * answer-card precedent: a .tsx transpile hook plus extensionless
 * relative resolution so clue-card.tsx can import ./rise.
 */
import assert from "node:assert/strict";
import test from "node:test";

import { register } from "node:module";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const HOOKS_SOURCE = [
  "import { statSync, readFileSync } from 'node:fs';",
  "import { fileURLToPath, pathToFileURL } from 'node:url';",
  "import { dirname, resolve as resolvePath } from 'node:path';",
  "const ROOT = " + JSON.stringify(REPO_ROOT) + ";",
  "const TS_URL = pathToFileURL(resolvePath(ROOT, 'node_modules/typescript/lib/typescript.js')).href;",
  "function isFile(p) { try { return statSync(p).isFile(); } catch (e) { return false; } }",
  "function tryBase(base) {",
  "  for (const ext of ['', '.ts', '.tsx']) { const c = base + ext; if (isFile(c)) return { url: pathToFileURL(c).href, shortCircuit: true }; }",
  "  return null;",
  "}",
  "export async function resolve(specifier, context, nextResolve) {",
  "  if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL && context.parentURL.startsWith('file://')) {",
  "    const hit = tryBase(resolvePath(dirname(fileURLToPath(context.parentURL)), specifier));",
  "    if (hit) return hit;",
  "  }",
  "  return nextResolve(specifier, context);",
  "}",
  "export async function load(url, context, nextLoad) {",
  "  if (url.endsWith('.tsx')) {",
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

const { ClueCard } = (await import("./clue-card.tsx")) as typeof import("./clue-card.tsx");

function render(props: {
  tier: string;
  index: number;
  text: string;
  revealed: boolean;
  reduced: boolean;
}) {
  return renderToString(createElement(ClueCard, props));
}

test("locked: aria-label carries (locked), body is the unlock hint", () => {
  const html = render({ tier: "Clip captions", index: 0, text: "The caption text", revealed: false, reduced: false });
  assert.match(html, /aria-label="Clue 1: Clip captions \(locked\)"/);
  // React separates adjacent text expressions with <!-- --> under SSR.
  assert.match(html, /Clue <!-- -->1<!-- --> · <!-- -->Clip captions/);
  assert.match(html, /Unlocks after your next guess\./);
  assert.doesNotMatch(html, /The caption text/);
});

test("revealed: aria-label drops (locked), body is the clue text in a Rise", () => {
  const html = render({ tier: "Clip captions", index: 0, text: "The caption text", revealed: true, reduced: false });
  assert.match(html, /aria-label="Clue 1: Clip captions"/);
  assert.doesNotMatch(html, /\(locked\)/);
  assert.match(html, /The caption text/);
  // Rise initial state (rAF never runs under renderToString): pre-enter
  // classes, 400ms snap-settle, zero delay for clue index 0.
  assert.match(html, /translate-y-4 opacity-0/);
  assert.match(html, /transition-duration:400ms/);
  assert.match(html, /transition-delay:0ms/);
});

test("revealed under reduced motion: Rise fades, 150ms, no stagger", () => {
  const html = render({ tier: "Geography", index: 2, text: "Third clue", revealed: true, reduced: true });
  assert.match(html, /aria-label="Clue 3: Geography"/);
  assert.match(html, /opacity-0/);
  assert.match(html, /transition-duration:150ms/);
  assert.match(html, /transition-delay:0ms/);
});
