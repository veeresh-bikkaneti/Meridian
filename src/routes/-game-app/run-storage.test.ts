/**
 * TD-06.18a: the run storage helpers fail closed. A saved run that
 * is missing, unreadable (corrupt JSON, a throwing store), or fails
 * validation (a record shape this build cannot trust — the retired
 * "wrong version" save) reads as null, never as a partial run and
 * never as a throw into the boot path. The clearers remove exactly
 * their own slot.
 *
 * Module resolution for `@/` imports, mirroring privacy-copy.test.ts:
 * run-storage.ts and its domain dependencies use `@/` specifiers,
 * which node:test cannot resolve natively, so the test registers a
 * resolve hook first and imports the module dynamically after it.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { register } from "node:module";
import { dirname, resolve as resolvePath } from "node:path";
import { fileURLToPath } from "node:url";
import { STORAGE_KEYS } from "../../platform/storage/keys.ts";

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

const {
  clearDrop,
  clearMc2Run,
  clearMc3Run,
  readMc2Run,
  readMc3Run,
  readRun,
} = (await import("./run-storage.ts")) as typeof import("./run-storage.ts");

interface FakeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function stubSessionStorage(initial: Record<string, string> = {}, throwing = false) {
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
  const prev = (globalThis as Record<string, unknown>).sessionStorage;
  (globalThis as Record<string, unknown>).sessionStorage = fake;
  return {
    data,
    restore: () => {
      (globalThis as Record<string, unknown>).sessionStorage = prev;
    },
  };
}

const VALID_RUN = {
  edition: "globe",
  regionId: "world",
  regionName: "World",
  dateKey: "2026-11-29",
  index: 3,
  hits: 2,
  phase: "aim",
};

test("missing slots read as null", () => {
  const s = stubSessionStorage();
  try {
    assert.equal(readRun(), null);
    assert.equal(readMc2Run(), null);
    assert.equal(readMc3Run(), null);
  } finally {
    s.restore();
  }
});

test("corrupt JSON in the slot reads as null, never a throw", () => {
  const s = stubSessionStorage({ [STORAGE_KEYS.pausedRun.key]: "{not json" });
  try {
    assert.equal(readRun(), null);
  } finally {
    s.restore();
  }
});

test("a throwing store reads as null, never a throw", () => {
  const s = stubSessionStorage({}, true);
  try {
    assert.equal(readRun(), null);
    assert.equal(readMc3Run(), null);
  } finally {
    s.restore();
  }
});

test("a record that fails validation reads as null", () => {
  const wrongEdition = stubSessionStorage({
    [STORAGE_KEYS.pausedRun.key]: JSON.stringify({ ...VALID_RUN, edition: "moon" }),
  });
  try {
    assert.equal(readRun(), null, "unknown edition must fail closed");
  } finally {
    wrongEdition.restore();
  }

  const runawayIndex = stubSessionStorage({
    [STORAGE_KEYS.pausedRun.key]: JSON.stringify({ ...VALID_RUN, index: 20_001 }),
  });
  try {
    assert.equal(readRun(), null, "an out-of-range index must fail closed");
  } finally {
    runawayIndex.restore();
  }

  const wrongPhase = stubSessionStorage({
    [STORAGE_KEYS.pausedRun.key]: JSON.stringify({ ...VALID_RUN, phase: "warp" }),
  });
  try {
    assert.equal(readRun(), null, "unknown phase must fail closed");
  } finally {
    wrongPhase.restore();
  }
});

test("a valid saved run reads back with its fields intact", () => {
  const s = stubSessionStorage({
    [STORAGE_KEYS.pausedRun.key]: JSON.stringify(VALID_RUN),
  });
  try {
    const run = readRun();
    assert.ok(run, "a valid save must restore");
    assert.equal(run.edition, "globe");
    assert.equal(run.regionId, "world");
    assert.equal(run.index, 3);
    assert.equal(run.hits, 2);
    assert.equal(run.phase, "aim");
  } finally {
    s.restore();
  }
});

test("each clearer removes exactly its own slot", () => {
  const s = stubSessionStorage({
    [STORAGE_KEYS.pausedRun.key]: JSON.stringify(VALID_RUN),
    [STORAGE_KEYS.pausedRunMc2.key]: JSON.stringify(VALID_RUN),
    [STORAGE_KEYS.pausedRunMc3.key]: JSON.stringify(VALID_RUN),
    [STORAGE_KEYS.pausedDrop.key]: JSON.stringify({ placeId: "x" }),
  });
  try {
    clearMc2Run();
    assert.equal(s.data[STORAGE_KEYS.pausedRunMc2.key], undefined);
    assert.ok(s.data[STORAGE_KEYS.pausedRun.key], "mc1 slot untouched");
    assert.ok(s.data[STORAGE_KEYS.pausedRunMc3.key], "mc3 slot untouched");

    clearMc3Run();
    assert.equal(s.data[STORAGE_KEYS.pausedRunMc3.key], undefined);

    clearDrop();
    assert.equal(s.data[STORAGE_KEYS.pausedDrop.key], undefined);
    assert.ok(s.data[STORAGE_KEYS.pausedRun.key], "mc1 slot still untouched");
  } finally {
    s.restore();
  }
});
