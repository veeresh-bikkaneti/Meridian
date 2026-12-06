/**
 * use-run-start-state (TD-06.20b): the composer's run-start state,
 * tested alone. The real hook is bundled with esbuild (the
 * use-boot-effects.test.ts pattern) and driven through
 * react-test-renderer against a fake window/document.
 *
 * Pins: the generation ref is one stable object across renders (the
 * run controller and the manual map-mode switch must share it); the
 * start notice clears when run.index or run.phase moves, but NOT
 * when a fresh run object carries the same index/phase (the effect
 * deps are the two scalars, not [run]); dismissStartError clears the
 * error and lands focus on the "Next place" button after a frame.
 * The last block pins the composer wiring in source: both new hooks
 * are called above `if (!ready)`, and the ref the hook returns is
 * the one handed to useRunController.
 */
import { describe, it, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { build, stop } from "esbuild";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const here = dirname(fileURLToPath(import.meta.url));
const req = createRequire(import.meta.url);

/* ---------------- fake window / document ---------------- */

type FakeButton = { textContent: string; focused: number; focus: () => void };

let rafQueue: Array<() => void> = [];
let buttons: FakeButton[] = [];

function makeButton(textContent: string): FakeButton {
  const b: FakeButton = {
    textContent,
    focused: 0,
    focus: () => {
      b.focused += 1;
    },
  };
  return b;
}

beforeEach(() => {
  rafQueue = [];
  buttons = [makeButton("Back"), makeButton("Next place →")];
  (globalThis as Record<string, unknown>).window = {
    requestAnimationFrame: (cb: () => void) => {
      rafQueue.push(cb);
      return rafQueue.length;
    },
  };
  (globalThis as Record<string, unknown>).document = {
    querySelectorAll: () => buttons,
  };
});

function flushFrames() {
  const q = rafQueue;
  rafQueue = [];
  for (const cb of q) cb();
}

/* ---------------- bundle the real hook ---------------- */

type RunLike = { index: number; phase: string } | null;

type StartState = {
  starting: unknown;
  startError: { message: string } | null;
  setStartError: (e: { message: string; staleBuild: boolean } | null) => void;
  runStartGenRef: { current: number };
  dismissStartError: () => void;
};

type HookModule = {
  create: (el: unknown) => { update: (el: unknown) => void; unmount: () => void };
  act: (fn: () => void) => void;
  createElement: (type: unknown, props: unknown, ...children: unknown[]) => unknown;
  Probe: (p: { run: RunLike; capture: (s: StartState) => void }) => unknown;
};

let bundleDir: string | null = null;

const loadHook = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "run-start-state-test-"));
      const entry = join(bundleDir, "entry.tsx");
      writeFileSync(
        entry,
        [
          `import { useRunStartState } from ${JSON.stringify(join(here, "use-run-start-state.ts"))};`,
          'import { createElement as ce } from "react";',
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          "export function Probe({ run, capture }) { capture(useRunStartState(run)); return ce('span', null, 'probe'); }",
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

async function mount(run: RunLike) {
  const m = await loadHook();
  let latest: StartState | null = null;
  const capture = (s: StartState) => {
    latest = s;
  };
  let root!: { update: (el: unknown) => void; unmount: () => void };
  m.act(() => {
    root = m.create(m.createElement(m.Probe, { run, capture })) as typeof root;
  });
  const update = (next: RunLike) => {
    m.act(() => {
      root.update(m.createElement(m.Probe, { run: next, capture }));
    });
  };
  return {
    m,
    update,
    state: () => latest as StartState,
  };
}

const anError = { message: "chunk failed", staleBuild: false };

/* ---------------- tests ---------------- */

describe("useRunStartState", () => {
  it("keeps one generation ref object across renders", async () => {
    const { m, update, state } = await mount(null);
    const first = state().runStartGenRef;
    assert.equal(first.current, 0);
    m.act(() => {
      first.current += 1;
    });
    update({ index: 0, phase: "aim" });
    assert.equal(state().runStartGenRef, first, "the ref object is identical after a re-render");
    assert.equal(state().runStartGenRef.current, 1, "a bump survives re-renders (no fresh ref)");
  });

  it("clears the start notice when run.index or run.phase moves", async () => {
    const { m, update, state } = await mount({ index: 0, phase: "aim" });
    m.act(() => state().setStartError(anError));
    assert.ok(state().startError, "the error is parked");
    update({ index: 1, phase: "aim" });
    assert.equal(state().startError, null, "the next place dealt clears the notice");
    m.act(() => state().setStartError(anError));
    assert.ok(state().startError, "the error is parked again");
    update({ index: 1, phase: "summary" });
    assert.equal(state().startError, null, "a phase change clears the notice");
  });

  it("does NOT clear the notice for a fresh run object with the same index/phase", async () => {
    const { m, update, state } = await mount({ index: 2, phase: "aim" });
    m.act(() => state().setStartError(anError));
    update({ index: 2, phase: "aim" });
    assert.ok(
      state().startError,
      "deps are [run?.index, run?.phase]: a new object with the same scalars keeps the notice",
    );
  });

  it("dismissStartError clears the error and focuses Next place after a frame", async () => {
    const { m, state } = await mount({ index: 0, phase: "aim" });
    m.act(() => state().setStartError(anError));
    assert.ok(state().startError);
    m.act(() => state().dismissStartError());
    assert.equal(state().startError, null, "the error clears immediately");
    assert.equal(buttons[1].focused, 0, "focus waits for the frame (the box unmounts first)");
    m.act(() => flushFrames());
    assert.equal(buttons[1].focused, 1, "the Next place button takes focus after the frame");
    assert.equal(buttons[0].focused, 0, "no other button is focused");
  });
});

describe("composer wiring (source pins)", () => {
  const composer = readFileSync(join(here, "../-game-app.tsx"), "utf8");

  it("calls both new hooks above the if (!ready) early return", () => {
    const gate = composer.indexOf("if (!ready) {");
    assert.ok(gate > 0, "the boot gate exists");
    const startStateAt = composer.indexOf("useRunStartState(run)");
    const runFlowAt = composer.indexOf("useRunFlow({");
    assert.ok(startStateAt > 0 && startStateAt < gate, "useRunStartState is called above the gate");
    assert.ok(runFlowAt > 0 && runFlowAt < gate, "useRunFlow is called above the gate");
  });

  it("hands the hook's generation ref to useRunController", () => {
    assert.match(
      composer,
      /useRunController\(\{\s*runStartGenRef,/,
      "the controller receives the ref the start-state hook created",
    );
    assert.match(
      composer,
      /runStartGenRef,\s*dismissStartError,\s*\} = useRunStartState\(run\);/,
      "the composer destructures the ref from the hook (one shared object)",
    );
  });
});
