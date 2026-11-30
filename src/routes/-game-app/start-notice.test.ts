/**
 * TD-06.18b: startNoticeTarget is pure. Staying in the same place and
 * changing only the learning path names the band ("Try Medium");
 * moving to another place names the place, and the Globe target is
 * always "the Globe".
 *
 * Module resolution for `@/` imports, mirroring run-storage.test.ts:
 * the test registers a resolve hook first and imports the module
 * dynamically after it (start-notice.ts itself imports types only).
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { register } from "node:module";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import type { Run } from "../../game/run.ts";

const REPO_ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const HOOKS_SOURCE = [
  "import { statSync } from 'node:fs';",
  "import { fileURLToPath, pathToFileURL } from 'node:url';",
  "import { dirname, resolve as resolvePath } from 'node:path';",
  "const ROOT = " + JSON.stringify(REPO_ROOT) + ";",
  "const TS_URL = pathToFileURL(resolvePath(ROOT, 'node_modules/typescript/lib/typescript.js')).href;",
  "const PROBE_EXTS = ['', '.ts', '.tsx', '.mts', '.js', '.mjs', '.json'];",
  "function isFile(p) { try { return statSync(p).isFile(); } catch (e) { return false; } }",
  "export async function resolve(specifier, context, nextResolve) {",
  "  if (specifier.startsWith('@/')) {",
  "    const base = resolvePath(ROOT, 'src', specifier.slice(2));",
  "    for (const ext of PROBE_EXTS) {",
  "      const cand = base + ext;",
  "      if (isFile(cand)) return { url: pathToFileURL(cand).href, shortCircuit: true };",
  "    }",
  "    for (const ext of PROBE_EXTS.slice(1)) {",
  "      const cand = resolvePath(base, 'index' + ext);",
  "      if (isFile(cand)) return { url: pathToFileURL(cand).href, shortCircuit: true };",
  "    }",
  "  }",
  "  if ((specifier.startsWith('./') || specifier.startsWith('../')) && !/\\.[a-zA-Z0-9]+$/.test(specifier) && context.parentURL && context.parentURL.startsWith('file:')) {",
  "    const base = resolvePath(dirname(fileURLToPath(context.parentURL)), specifier);",
  "    for (const ext of PROBE_EXTS.slice(1)) {",
  "      const cand = base + ext;",
  "      if (isFile(cand)) return { url: pathToFileURL(cand).href, shortCircuit: true };",
  "    }",
  "  }",
  "  return nextResolve(specifier, context);",
  "}",
  "export async function load(url, context, nextLoad) {",
  "  if (/\\.(css|webp|png|jpe?g|svg|woff2?)$/.test(url)) {",
  "    return { format: 'module', source: '', shortCircuit: true };",
  "  }",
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

const { startNoticeTarget } = (await import(
  "./start-notice.ts"
)) as typeof import("./start-notice.ts");

// startNoticeTarget reads only edition + regionId off the run.
const run = { edition: "country", regionId: "france" } as unknown as Run;

test("same place, new learning path names the band", () => {
  assert.deepEqual(
    startNoticeTarget(run, {
      edition: "country",
      regionId: "france",
      regionName: "France",
      choice: "medium",
    }),
    { label: "Medium", scope: "band" },
  );
  assert.deepEqual(
    startNoticeTarget(run, {
      edition: "country",
      regionId: "france",
      regionName: "France",
      choice: "easy",
    }),
    { label: "Easy", scope: "band" },
  );
  assert.deepEqual(
    startNoticeTarget(run, {
      edition: "country",
      regionId: "france",
      regionName: "France",
      choice: "hard",
    }),
    { label: "Hard", scope: "band" },
  );
});

test("another place names the place, with region scope", () => {
  assert.deepEqual(
    startNoticeTarget(run, {
      edition: "country",
      regionId: "spain",
      regionName: "Spain",
      choice: "medium",
    }),
    { label: "Spain", scope: "region" },
  );
});

test("the Globe target is always named the Globe", () => {
  assert.deepEqual(
    startNoticeTarget(run, {
      edition: "globe",
      regionId: "globe",
      regionName: "World",
      choice: "medium",
    }),
    { label: "the Globe", scope: "region" },
  );
});
