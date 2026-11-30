/**
 * TD-06.18b: the story cache in story-rewrite.ts fails closed. A
 * cached story that is missing, empty, or unreadable (a throwing
 * store) reads as null — a miss, so the story is built — never as
 * an empty string and never as a throw into the caller.
 *
 * Module resolution for `@/` imports, mirroring run-storage.test.ts:
 * story-rewrite.ts and its dependencies use `@/` specifiers, which
 * node:test cannot resolve natively, so the test registers a resolve
 * hook first and imports the module dynamically after it.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { register } from "node:module";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";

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

const { readCachedStory, writeCachedStory } = (await import(
  "./story-rewrite.ts"
)) as typeof import("./story-rewrite.ts");

interface FakeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function stubLocalStorage(initial: Record<string, string> = {}, throwing = false) {
  const data = { ...initial };
  const fake: FakeStorage = {
    getItem: (k) => {
      if (throwing) throw new Error("storage blocked");
      return k in data ? data[k]! : null;
    },
    setItem: (k, v) => {
      data[k] = v;
    },
    removeItem: (k) => {
      delete data[k];
    },
  };
  const prev = (globalThis as Record<string, unknown>).localStorage;
  (globalThis as Record<string, unknown>).localStorage = fake;
  return {
    data,
    restore: () => {
      (globalThis as Record<string, unknown>).localStorage = prev;
    },
  };
}

test("a missing cached story reads as null", () => {
  const s = stubLocalStorage();
  try {
    assert.equal(readCachedStory("place-missing"), null);
  } finally {
    s.restore();
  }
});

test("an empty or whitespace cached story reads as null", () => {
  const s = stubLocalStorage({
    "meridian.story.place-empty": "",
    "meridian.story.place-blank": "   ",
  });
  try {
    assert.equal(readCachedStory("place-empty"), null);
    assert.equal(readCachedStory("place-blank"), null);
  } finally {
    s.restore();
  }
});

test("an unreadable store reads as null, never a throw", () => {
  const s = stubLocalStorage({}, true);
  try {
    assert.equal(readCachedStory("place-blocked"), null);
  } finally {
    s.restore();
  }
});

test("a written story reads back verbatim", () => {
  const s = stubLocalStorage();
  try {
    writeCachedStory("place-1", "A story about a harbour town.");
    assert.equal(readCachedStory("place-1"), "A story about a harbour town.");
  } finally {
    s.restore();
  }
});
