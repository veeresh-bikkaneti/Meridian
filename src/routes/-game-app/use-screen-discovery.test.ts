/**
 * use-screen-discovery (TD-06.20b): the composer's screen-registry
 * discovery, tested alone. The real hook is bundled with esbuild
 * (the use-boot-effects.test.ts pattern) with the registry's
 * discoverScreens stubbed to a controllable promise, and driven
 * through react-test-renderer.
 *
 * Pins: a resolved discovery lands in `screens`; a rejected one
 * lands in `screensError` (Home must not go down); a discovery that
 * resolves after unmount changes nothing (the alive guard).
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

type StubState = {
  calls: number;
  resolve: ((found: unknown[]) => void) | null;
  reject: ((error: unknown) => void) | null;
};
const stub: StubState = { calls: 0, resolve: null, reject: null };
(globalThis as Record<string, unknown>).__discoveryStub = stub;

beforeEach(() => {
  stub.calls = 0;
  stub.resolve = null;
  stub.reject = null;
});

type Discovery = { screens: unknown[] | null; screensError: unknown };

type HookModule = {
  create: (el: unknown) => { update: (el: unknown) => void; unmount: () => void };
  act: (fn: () => void) => void;
  createElement: (type: unknown, props: unknown, ...children: unknown[]) => unknown;
  Probe: (p: { capture: (d: Discovery) => void }) => unknown;
};

let bundleDir: string | null = null;

const loadHook = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "screen-discovery-test-"));
      const registryStub = join(bundleDir, "registry-stub.mjs");
      writeFileSync(
        registryStub,
        [
          "export function discoverScreens() {",
          "  const s = globalThis.__discoveryStub;",
          "  s.calls += 1;",
          "  return new Promise((resolve, reject) => { s.resolve = resolve; s.reject = reject; });",
          "}",
        ].join("\n") + "\n",
      );
      const entry = join(bundleDir, "entry.tsx");
      writeFileSync(
        entry,
        [
          `import { useScreenDiscovery } from ${JSON.stringify(join(here, "use-screen-discovery.ts"))};`,
          'import { createElement as ce } from "react";',
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          "export function Probe({ capture }) { capture(useScreenDiscovery()); return ce('span', null, 'probe'); }",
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
            name: "discovery-stub",
            setup(b) {
              b.onResolve({ filter: /screen-registry$/ }, () => ({ path: registryStub }));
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

// Sync act + a macrotask flush (the use-journal-prefetch.test.ts
// pattern): the discovery promise's .then settles in microtasks, so
// one setImmediate turn is enough for the state to land. (The
// renderer's async act left a suspended scope that kept this file's
// process alive; sync act does not.)
function flush(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

async function mount() {
  const m = await loadHook();
  let latest: Discovery | null = null;
  const capture = (d: Discovery) => {
    latest = d;
  };
  let root!: { update: (el: unknown) => void; unmount: () => void };
  m.act(() => {
    root = m.create(m.createElement(m.Probe, { capture })) as typeof root;
  });
  await flush();
  const settle = async () => {
    await flush();
    m.act(() => {
      root.update(m.createElement(m.Probe, { capture }));
    });
  };
  return { m, root, settle, state: () => latest as Discovery };
}

describe("useScreenDiscovery", () => {
  it("starts empty, discovers once, and lands the found screens", async () => {
    const { settle, state } = await mount();
    assert.equal(state().screens, null, "nothing before discovery resolves");
    assert.equal(state().screensError, null);
    assert.equal(stub.calls, 1, "discovery ran exactly once at mount");
    stub.resolve?.([{ id: "home" }]);
    await settle();
    assert.deepEqual(state().screens, [{ id: "home" }], "the found screens land in state");
    assert.equal(state().screensError, null);
  });

  it("stores a discovery failure instead of throwing (Home stays up)", async () => {
    const { settle, state } = await mount();
    const boom = new Error("registry glob failed");
    stub.reject?.(boom);
    await settle();
    assert.equal(state().screens, null);
    assert.equal(state().screensError, boom, "the failure is stored for the session frame");
  });

  it("ignores a discovery that resolves after unmount", async () => {
    const { m, root, settle, state } = await mount();
    m.act(() => {
      root.unmount();
    });
    stub.resolve?.([{ id: "late" }]);
    await settle();
    assert.equal(state().screens, null, "the alive guard drops the late result");
  });
});
