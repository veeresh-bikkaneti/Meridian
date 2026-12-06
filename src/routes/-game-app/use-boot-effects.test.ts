/**
 * use-boot-effects (TD-06.20a): the composer's boot listeners, tested
 * alone. The real hook is bundled with esbuild (the
 * use-play-main-props.test.ts pattern) with "@/game/audio/sfx" and
 * "@/game/palette-preference" stubbed to call recorders, and driven
 * through react-test-renderer against a fake window whose listener
 * registry honours `{ once: true }` the way the DOM does.
 *
 * Pins: initAudio stays silent until the first gesture and fires
 * exactly once (the `{ once: true }` options are load-bearing);
 * the palette applies exactly once at mount; unmount removes every
 * listener (cleanup runs); a bfcache restore (pageshow, persisted)
 * runs the composer's reset and a plain pageshow does not.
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

type Stub = { initAudio: number; palette: number };
const stub: Stub = { initAudio: 0, palette: 0 };
(globalThis as Record<string, unknown>).__bootFxStub = stub;

/* ---------------- fake window ---------------- */

type Listener = (e: unknown) => void;

class FakeWindow {
  listeners = new Map<string, Map<Listener, { once?: boolean }>>();
  removed: string[] = [];
  addEventListener(type: string, fn: Listener, options?: { once?: boolean }) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Map());
    this.listeners.get(type)!.set(fn, options ?? {});
  }
  removeEventListener(type: string, fn: Listener) {
    this.removed.push(type);
    this.listeners.get(type)?.delete(fn);
  }
  dispatch(type: string, event: unknown) {
    const fns = [...(this.listeners.get(type)?.entries() ?? [])];
    for (const [fn, options] of fns) {
      if (options.once) this.listeners.get(type)?.delete(fn);
      fn(event);
    }
  }
  optionsFor(type: string): { once?: boolean }[] {
    return [...(this.listeners.get(type)?.values() ?? [])];
  }
}

let fakeWindow: FakeWindow;

beforeEach(() => {
  stub.initAudio = 0;
  stub.palette = 0;
  fakeWindow = new FakeWindow();
  (globalThis as Record<string, unknown>).window = fakeWindow;
});

/* ---------------- bundle the real hooks ---------------- */

type HookModule = {
  create: (el: unknown) => { update: (el: unknown) => void; unmount: () => void };
  act: (fn: () => void) => void;
  createElement: (type: unknown, props: unknown, ...children: unknown[]) => unknown;
  Probe: (p: { restoreHome: () => void }) => unknown;
};

let bundleDir: string | null = null;

const loadHooks = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "boot-effects-test-"));
      const sfxStub = join(bundleDir, "sfx-stub.mjs");
      writeFileSync(
        sfxStub,
        "export function initAudio() { globalThis.__bootFxStub.initAudio += 1; }\n",
      );
      const paletteStub = join(bundleDir, "palette-stub.mjs");
      writeFileSync(
        paletteStub,
        "export function applyPalettePreference() { globalThis.__bootFxStub.palette += 1; }\n",
      );
      const entry = join(bundleDir, "entry.tsx");
      writeFileSync(
        entry,
        [
          `import { useBootEffects, useBfcacheHomeReset } from ${JSON.stringify(join(here, "use-boot-effects.ts"))};`,
          'import { createElement as ce } from "react";',
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          "export function Probe({ restoreHome }) { useBootEffects(); useBfcacheHomeReset(restoreHome); return ce('span', null, 'probe'); }",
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
            name: "boot-stubs",
            setup(b) {
              b.onResolve({ filter: /^@\/game\/audio\/sfx$/ }, () => ({ path: sfxStub }));
              b.onResolve({ filter: /^@\/game\/palette-preference$/ }, () => ({ path: paletteStub }));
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

async function mount(restoreHome: () => void) {
  const m = await loadHooks();
  let root!: { update: (el: unknown) => void; unmount: () => void };
  m.act(() => {
    root = m.create(m.createElement(m.Probe, { restoreHome })) as typeof root;
  });
  return { m, root };
}

/* ---------------- tests ---------------- */

describe("useBootEffects", () => {
  it("keeps initAudio silent until the first gesture, then fires it exactly once", async () => {
    const { m } = await mount(() => {});
    assert.equal(stub.initAudio, 0, "no audio before a gesture");
    assert.deepEqual(
      fakeWindow.optionsFor("pointerdown"),
      [{ once: true }],
      "pointerdown listener carries { once: true }",
    );
    assert.deepEqual(
      fakeWindow.optionsFor("keydown"),
      [{ once: true }],
      "keydown listener carries { once: true }",
    );
    m.act(() => fakeWindow.dispatch("pointerdown", {}));
    assert.equal(stub.initAudio, 1, "the first gesture boots audio");
    m.act(() => fakeWindow.dispatch("pointerdown", {}));
    assert.equal(stub.initAudio, 1, "the pointerdown listener is consumed (once:true)");
    m.act(() => fakeWindow.dispatch("keydown", {}));
    assert.equal(stub.initAudio, 2, "the keydown listener fires its own once");
    m.act(() => fakeWindow.dispatch("keydown", {}));
    assert.equal(stub.initAudio, 2, "the keydown listener is consumed too (once:true)");
  });

  it("applies the palette exactly once at mount", async () => {
    const { m, root } = await mount(() => {});
    assert.equal(stub.palette, 1);
    m.act(() => root.update(m.createElement(m.Probe, { restoreHome: () => {} })));
    assert.equal(stub.palette, 1, "a re-render does not re-apply the palette");
  });

  it("cleanup removes the gesture listeners on unmount", async () => {
    const { m, root } = await mount(() => {});
    m.act(() => root.unmount());
    assert.ok(fakeWindow.removed.includes("pointerdown"), "pointerdown removed");
    assert.ok(fakeWindow.removed.includes("keydown"), "keydown removed");
    m.act(() => fakeWindow.dispatch("pointerdown", {}));
    assert.equal(stub.initAudio, 0, "a gesture after unmount boots nothing");
  });
});

describe("useBfcacheHomeReset", () => {
  it("runs the reset only on a persisted pageshow, and cleans up on unmount", async () => {
    let resets = 0;
    const { m, root } = await mount(() => {
      resets += 1;
    });
    m.act(() => fakeWindow.dispatch("pageshow", { persisted: false }));
    assert.equal(resets, 0, "a plain pageshow is not a cache restore");
    m.act(() => fakeWindow.dispatch("pageshow", { persisted: true }));
    assert.equal(resets, 1, "a cache restore runs the reset");
    m.act(() => root.unmount());
    assert.ok(fakeWindow.removed.includes("pageshow"), "pageshow listener removed on unmount");
    m.act(() => fakeWindow.dispatch("pageshow", { persisted: true }));
    assert.equal(resets, 1, "no reset after unmount");
  });
});
