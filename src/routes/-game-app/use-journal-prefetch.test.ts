/**
 * useJournalPrefetch (TD-06.20a): the composer's journal pre-warm,
 * tested alone. The real hook is bundled with esbuild (the
 * use-play-main-props.test.ts pattern) with "@/components/home-journal"
 * and "@/components/journal-prefetch" stubbed: the journal stub serves
 * one note per window (window 5 current, 6 next), the prefetch stub
 * records resolve/start calls and honours the warmed-ids skip the way
 * the real resolver does. A fake document reports "visible".
 *
 * Pins: no warm while no round is active; activation warms the current
 * + next window exactly once; run-identity churn mid-round (a new run
 * object, the round still active) never re-resolves and never aborts —
 * the effect keys on the round-active boolean, not on `run`; a second
 * round in the same window re-resolves but starts nothing new (the
 * warmed ids are offered as skips); cleanup aborts the in-flight warm
 * when the round ends and on unmount.
 */
import { describe, it, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { build, stop } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);

/* ---------------- stub state (read by the bundled stubs) ---------------- */

type PrefetchStub = {
  resolveCalls: { noteIds: string[]; warmedIds: string[] }[];
  startCalls: string[][];
  aborts: number;
};
const stub: PrefetchStub = { resolveCalls: [], startCalls: [], aborts: 0 };
(globalThis as Record<string, unknown>).__prefetchStub = stub;

/* ---------------- fake document ---------------- */

class FakeDocument {
  visibilityState = "visible";
  added: string[] = [];
  removed: string[] = [];
  addEventListener(type: string) {
    this.added.push(type);
  }
  removeEventListener(type: string) {
    this.removed.push(type);
  }
}

let fakeDocument: FakeDocument;

beforeEach(() => {
  stub.resolveCalls = [];
  stub.startCalls = [];
  stub.aborts = 0;
  fakeDocument = new FakeDocument();
  (globalThis as Record<string, unknown>).document = fakeDocument;
});

/* ---------------- bundle the real hook ---------------- */

type HookModule = {
  create: (el: unknown) => { update: (el: unknown) => void; unmount: () => void };
  act: (fn: () => void) => void;
  createElement: (type: unknown, props: unknown, ...children: unknown[]) => unknown;
  Probe: (p: { run: unknown; loopOpen: boolean }) => unknown;
};

let bundleDir: string | null = null;

const loadHook = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "journal-prefetch-test-"));
      const journalStub = join(bundleDir, "home-journal-stub.mjs");
      writeFileSync(
        journalStub,
        [
          "const SETS = { 5: { notes: [{ id: 'a' }] }, 6: { notes: [{ id: 'b' }] } };",
          "export function journalSetIndexAt() { return 5; }",
          "export function journalSetByIndex(i) { return SETS[i] ?? null; }",
          "export function journalSetAt() { return SETS[5]; }",
          "export function journalSetCount() { return 106; }",
        ].join("\n"),
      );
      const prefetchStub = join(bundleDir, "journal-prefetch-stub.mjs");
      writeFileSync(
        prefetchStub,
        [
          "export function isJournalPrefetchAllowedNow() { return true; }",
          "export function resolveJournalPrefetchEntries(noteIds, opts) {",
          "  const s = globalThis.__prefetchStub;",
          "  s.resolveCalls.push({ noteIds: [...noteIds], warmedIds: [...opts.warmedIds] });",
          "  const fresh = noteIds.filter((id) => !opts.warmedIds.has(id));",
          "  return Promise.resolve(fresh.map((id) => ({ noteId: id, url: 'https://x/' + id })));",
          "}",
          "export function startJournalPrefetch(urls, opts) {",
          "  const s = globalThis.__prefetchStub;",
          "  s.startCalls.push([...urls]);",
          "  for (const url of urls) opts.onWarmed(url, true);",
          "  return { abort() { s.aborts += 1; } };",
          "}",
        ].join("\n"),
      );
      const entry = join(bundleDir, "entry.tsx");
      writeFileSync(
        entry,
        [
          `import { useJournalPrefetch } from ${JSON.stringify(join(here, "use-journal-prefetch.ts"))};`,
          'import { createElement as ce } from "react";',
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          "export function Probe({ run, loopOpen }) { useJournalPrefetch(run, loopOpen); return ce('span', null, 'probe'); }",
        ].join("\n"),
      );
      const outfile = join(bundleDir, "bundle.mjs");
      await build({
        entryPoints: [entry],
        bundle: true,
        platform: "node",
        format: "esm",
        outfile,
        banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
        alias: {
          react: dirname(req.resolve("react/package.json")),
          "react-dom": dirname(req.resolve("react-dom/package.json")),
          "react-test-renderer": dirname(req.resolve("react-test-renderer/package.json")),
          scheduler: dirname(req.resolve("scheduler/package.json")),
        },
        plugins: [
          {
            name: "prefetch-stubs",
            setup(b) {
              b.onResolve({ filter: /^@\/components\/home-journal$/ }, () => ({ path: journalStub }));
              b.onResolve({ filter: /^@\/components\/journal-prefetch$/ }, () => ({ path: prefetchStub }));
            },
          },
        ],
        loader: { ".css": "empty" },
        logLevel: "silent",
      });
      return (await import(pathToFileURL(outfile).href)) as HookModule;
    })();
    return modPromise;
  };
})();

after(async () => {
  if (bundleDir) rmSync(bundleDir, { recursive: true, force: true });
  await stop();
});

// Sync act + a macrotask flush: the resolver promise's .then (which
// starts the warm) settles in microtasks, so one setImmediate turn is
// enough for every assertion below to see the started warm. (The
// renderer's async act left a suspended scope that kept this file's
// process alive; sync act does not.)
function flush(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

async function render(m: HookModule, run: unknown, loopOpen: boolean) {
  let root!: { update: (el: unknown) => void; unmount: () => void };
  m.act(() => {
    root = m.create(m.createElement(m.Probe, { run, loopOpen })) as typeof root;
  });
  await flush();
  return root;
}

async function rerender(
  m: HookModule,
  root: { update: (el: unknown) => void },
  run: unknown,
  loopOpen: boolean,
) {
  m.act(() => {
    root.update(m.createElement(m.Probe, { run, loopOpen }));
  });
  await flush();
}

/* ---------------- tests ---------------- */

describe("useJournalPrefetch", () => {
  it("warms nothing while no round is active", async () => {
    const m = await loadHook();
    await render(m, null, false);
    assert.equal(stub.resolveCalls.length, 0, "no resolve without a round");
    assert.equal(stub.startCalls.length, 0, "no warm without a round");
  });

  it("warms the current and next windows once when a round starts", async () => {
    const m = await loadHook();
    await render(m, { id: "run-1" }, false);
    assert.equal(stub.resolveCalls.length, 1, "one resolve on activation");
    assert.deepEqual(stub.resolveCalls[0].noteIds, ["a", "b"], "current + next window notes");
    assert.deepEqual(stub.startCalls, [["https://x/a", "https://x/b"]], "both urls warmed");
    assert.ok(fakeDocument.added.includes("visibilitychange"), "visibility listener registered");
  });

  it("run-identity churn mid-round never re-resolves and never aborts", async () => {
    const m = await loadHook();
    const root = await render(m, { id: "run-1" }, false);
    assert.equal(stub.resolveCalls.length, 1);
    await rerender(m, root, { id: "run-1" }, false); // a pin drop: new run object
    await rerender(m, root, { id: "run-1" }, false); // a phase change: another
    assert.equal(stub.resolveCalls.length, 1, "still one resolve — the key is roundActive, not run");
    assert.equal(stub.startCalls.length, 1, "still one warm");
    assert.equal(stub.aborts, 0, "the in-flight warm is never aborted by churn");
  });

  it("a second round in the same window starts nothing new; cleanup aborts", async () => {
    const m = await loadHook();
    const root = await render(m, { id: "run-1" }, false);
    assert.equal(stub.startCalls.length, 1);
    await rerender(m, root, null, false); // round ends: cleanup runs
    assert.equal(stub.aborts, 1, "cleanup aborts the warm when the round ends");
    assert.ok(fakeDocument.removed.includes("visibilitychange"), "visibility listener removed");
    await rerender(m, root, { id: "run-2" }, false); // a later round, same window
    assert.equal(stub.resolveCalls.length, 2, "the new round re-resolves");
    assert.deepEqual(
      [...stub.resolveCalls[1].warmedIds].sort(),
      ["a", "b"],
      "the already-warmed ids are offered as skips",
    );
    assert.equal(stub.startCalls.length, 1, "no entry is ever warmed twice");
  });

  it("unmount aborts the in-flight warm", async () => {
    const m = await loadHook();
    const root = await render(m, { id: "run-1" }, false);
    m.act(() => root.unmount());
    assert.equal(stub.aborts, 1, "unmount cleanup aborts");
  });
});
