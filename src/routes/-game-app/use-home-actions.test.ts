/**
 * use-home-actions (TD-06.20c): the composer's Home-surface
 * actions, tested alone. The real hook is bundled with esbuild (the
 * use-run-flow.test.ts pattern): the game/platform modules it
 * imports are stubbed to recorders and the hook is driven through
 * react-test-renderer with the composer deps passed in as props.
 *
 * Pins: the manual map-mode switch force-homes (run/menu/tutorial
 * cleared, loop + Cold Trail closed, starting + start error
 * cleared, the paused-run record removed) and sets the focus flag;
 * a challenge run is never force-homed; the focus landing fires on
 * the next commit once the heading exists and clears the flag;
 * reset returns the result and — only on a fully clean result —
 * replaces the session, fires the reset event and shows the success
 * toast (which is what bumps the history epoch); the tutorial
 * handlers mark seen / open the tour; review deck clears the drop
 * and starts the review.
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

type StubState = {
  events: string[];
  challenge: boolean;
  resetResult: { failed: string[] };
};
const stub: StubState = {
  events: [],
  challenge: false,
  resetResult: { failed: [] },
};
(globalThis as Record<string, unknown>).__homeActionsStub = stub;

/* ---------------- fake window / CustomEvent ---------------- */

type Listener = { type: string; fn: (e: unknown) => void };
let listeners: Listener[] = [];
let dispatchedTypes: string[] = [];

class FakeCustomEvent {
  type: string;
  detail: unknown;
  constructor(type: string, init?: { detail?: unknown }) {
    this.type = type;
    this.detail = init?.detail;
  }
}

beforeEach(() => {
  stub.events = [];
  stub.challenge = false;
  stub.resetResult = { failed: [] };
  listeners = [];
  dispatchedTypes = [];
  (globalThis as Record<string, unknown>).CustomEvent = FakeCustomEvent;
  (globalThis as Record<string, unknown>).window = {
    addEventListener: (type: string, fn: (e: unknown) => void) => {
      listeners.push({ type, fn });
    },
    removeEventListener: (type: string, fn: (e: unknown) => void) => {
      listeners = listeners.filter((l) => !(l.type === type && l.fn === fn));
    },
    dispatchEvent: (e: { type: string }) => {
      dispatchedTypes.push(e.type);
      return true;
    },
  };
});

/* ---------------- bundle the real hook ---------------- */

type Heading = { focus: (opts: unknown) => void } | null;

type Deps = {
  run: unknown;
  runStartGenRef: { current: number };
  setStarting: (v: unknown) => void;
  setStartError: (v: unknown) => void;
  setRun: (v: unknown) => void;
  setMenu: (v: unknown) => void;
  setTutorial: (v: unknown) => void;
  setLoopOpen: (v: boolean) => void;
  setColdTrailOpen: (v: boolean) => void;
  setInviteDismissed: (v: boolean) => void;
  setMapMode: (v: string) => void;
  setMapModeAnnouncement: (v: string) => void;
  setMapSwitchedNote: (v: unknown) => void;
  setAutoScoutNote: (v: boolean) => void;
  setScoutUpgradeEligible: (v: boolean) => void;
  writeStoredMapMode: (mode: string, source: string) => void;
  homeHeadingRef: { current: Heading };
  landHomeFocusRef: { current: boolean };
  replaceSession: (v: unknown) => void;
  showResetSuccess: () => void;
  openRun: (...args: unknown[]) => Promise<void>;
  startReview: () => void;
  difficultyChoice: string;
};

type Actions = {
  handleManualMapMode: (mode: string) => void;
  handleHomeMapMode: (mode: string) => void;
  handleResetHistory: () => { failed: string[] };
  handleReviewDeck: () => void;
  onTakeTour: () => void;
  onDismissInvite: () => void;
  endTutorial: () => void;
};

type Root = {
  update: (el: unknown) => void;
  unmount: () => void;
};

type HookModule = {
  create: (el: unknown) => Root;
  act: (fn: () => void) => void;
  createElement: (type: unknown, props: unknown, ...children: unknown[]) => unknown;
  Probe: (p: { deps: Deps; capture: (a: Actions) => void }) => unknown;
};

let bundleDir: string | null = null;

const STUBS: Record<string, string> = {
  helpers:
    "export function isChallengeRun() { return globalThis.__homeActionsStub.challenge; }",
  runStorage:
    "export function clearDrop() { globalThis.__homeActionsStub.events.push('clearDrop'); }",
  scoutCopy: [
    "export const SCOUT_COPY = {",
    "  toggleAnnounceOn: 'TOGGLE_ON', toggleAnnounceOff: 'TOGGLE_OFF',",
    "  homeAnnounceOn: 'HOME_ON', homeAnnounceOff: 'HOME_OFF',",
    "};",
  ].join("\n"),
  observability:
    "export function setReportMapMode(m) { globalThis.__homeActionsStub.events.push('report:' + m); }",
  keys: "export const STORAGE_KEYS = { pausedRun: 'KEY_PAUSED_RUN' };",
  browserStorage:
    "export function removeSessionStorageItem(k) { globalThis.__homeActionsStub.events.push('removeItem:' + k); }",
  loopStore:
    "export function writeLoopOpen(v) { globalThis.__homeActionsStub.events.push('writeLoopOpen:' + v); }",
  coldtrailStore:
    "export function writeColdTrailOpen(v) { globalThis.__homeActionsStub.events.push('writeColdTrailOpen:' + v); }",
  resetHistory:
    "export function resetHistory() { globalThis.__homeActionsStub.events.push('resetHistory'); return globalThis.__homeActionsStub.resetResult; }",
  tutorial: [
    "export const TUTORIAL_EDITION = 'ED_TOUR';",
    "export const TUTORIAL_REGION_ID = 'REG_TOUR';",
    "export const TUTORIAL_REGION_NAME = 'Tour Region';",
    "export const TUTORIAL_INVITE_DISMISS_EVENT = 'meridian:tutorial-dismiss';",
    "export function markTutorialSeen() { globalThis.__homeActionsStub.events.push('markSeen'); }",
  ].join("\n"),
};

const RESOLVES: Record<string, string> = {
  "@/game/shell-helpers": "helpers",
  "@/routes/-game-app/run-storage": "runStorage",
  "@/components/scout-copy.ts": "scoutCopy",
  "@/lib/observability": "observability",
  "@/platform/storage/keys.ts": "keys",
  "@/platform/storage/browser-storage.ts": "browserStorage",
  "@/game/loop/store": "loopStore",
  "@/game/coldtrail/store": "coldtrailStore",
  "@/game/reset-history": "resetHistory",
  "@/game/tutorial": "tutorial",
};

const loadHook = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "home-actions-test-"));
      const stubPaths: Record<string, string> = {};
      for (const [name, code] of Object.entries(STUBS)) {
        const p = join(bundleDir, `stub-${name}.mjs`);
        writeFileSync(p, code + "\n");
        stubPaths[name] = p;
      }
      const entry = join(bundleDir, "entry.tsx");
      writeFileSync(
        entry,
        [
          `import { useHomeActions } from ${JSON.stringify(join(here, "use-home-actions.ts"))};`,
          'import { createElement as ce } from "react";',
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          "export function Probe({ deps, capture }) { capture(useHomeActions(deps)); return ce('span', null, 'probe'); }",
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
            name: "home-actions-stubs",
            setup(b) {
              for (const [spec, name] of Object.entries(RESOLVES)) {
                b.onResolve({ filter: new RegExp("^" + spec.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$") }, () => ({
                  path: stubPaths[name],
                }));
              }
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

/* ---------------- mount helper ---------------- */

function makeDeps() {
  const calls: string[] = [];
  const openRunOpts: unknown[] = [];
  const rec =
    (name: string) =>
    (v: unknown) => {
      calls.push(`${name}:${String(v)}`);
    };
  const deps: Deps = {
    run: { id: "run-1" },
    runStartGenRef: { current: 7 },
    setStarting: rec("setStarting"),
    setStartError: rec("setStartError"),
    setRun: rec("setRun"),
    setMenu: rec("setMenu"),
    setTutorial: rec("setTutorial"),
    setLoopOpen: rec("setLoopOpen"),
    setColdTrailOpen: rec("setColdTrailOpen"),
    setInviteDismissed: rec("setInviteDismissed"),
    setMapMode: rec("setMapMode"),
    setMapModeAnnouncement: rec("setMapModeAnnouncement"),
    setMapSwitchedNote: rec("setMapSwitchedNote"),
    setAutoScoutNote: rec("setAutoScoutNote"),
    setScoutUpgradeEligible: rec("setScoutUpgradeEligible"),
    writeStoredMapMode: (mode, source) => {
      calls.push(`writeStored:${mode}:${source}`);
    },
    homeHeadingRef: { current: null },
    landHomeFocusRef: { current: false },
    replaceSession: rec("replaceSession"),
    showResetSuccess: () => {
      calls.push("showResetSuccess");
    },
    openRun: (...args: unknown[]) => {
      calls.push(`openRun:${args.map(String).join("|")}`);
      openRunOpts.push(args[args.length - 1]);
      return Promise.resolve();
    },
    startReview: () => {
      calls.push("startReview");
    },
    difficultyChoice: "easy",
  };
  return { deps, calls, openRunOpts };
}

async function mount() {
  const m = await loadHook();
  const { deps, calls, openRunOpts } = makeDeps();
  let latest: Actions | null = null;
  const capture = (a: Actions) => {
    latest = a;
  };
  let root: Root | null = null;
  m.act(() => {
    root = m.create(m.createElement(m.Probe, { deps, capture }));
  });
  return {
    m,
    deps,
    calls,
    openRunOpts,
    actions: () => latest as Actions,
    update: () => {
      m.act(() => {
        (root as Root).update(m.createElement(m.Probe, { deps, capture }));
      });
    },
    unmount: () => {
      m.act(() => {
        (root as Root).unmount();
      });
    },
  };
}

/* ---------------- tests ---------------- */

describe("useHomeActions manual map mode", () => {
  it("force-homes the run and sets the focus flag", async () => {
    const { deps, calls, actions } = await mount();
    actions().handleManualMapMode("scout");
    assert.equal(deps.landHomeFocusRef.current, true);
    assert.equal(deps.runStartGenRef.current, 8);
    for (const want of [
      "writeStored:scout:manual",
      "setMapMode:scout",
      "setMapModeAnnouncement:TOGGLE_ON",
      "setMapSwitchedNote:scout",
      "setStartError:null",
      "removeItem:KEY_PAUSED_RUN",
      "setRun:null",
      "setTutorial:null",
      "setMenu:null",
      "setAutoScoutNote:false",
      "setScoutUpgradeEligible:false",
      "writeLoopOpen:false",
      "setLoopOpen:false",
      "writeColdTrailOpen:false",
      "setColdTrailOpen:false",
      "setStarting:null",
    ]) {
      assert.ok(calls.includes(want) || stub.events.includes(want), `missing ${want}`);
    }
    assert.ok(stub.events.includes("clearDrop"), "the drop is cleared");
    assert.ok(stub.events.includes("report:scout"), "the report mode follows");
  });

  it("never force-homes a challenge run", async () => {
    stub.challenge = true;
    const { deps, calls, actions } = await mount();
    actions().handleManualMapMode("scout");
    assert.deepEqual(calls, []);
    assert.deepEqual(stub.events, []);
    assert.equal(deps.landHomeFocusRef.current, false);
    assert.equal(deps.runStartGenRef.current, 7);
  });

  it("home toggle writes the record and retires both notes", async () => {
    const { calls, actions } = await mount();
    actions().handleHomeMapMode("full");
    assert.deepEqual(calls, [
      "writeStored:full:manual",
      "setMapMode:full",
      "setMapModeAnnouncement:HOME_OFF",
      "setAutoScoutNote:false",
      "setScoutUpgradeEligible:false",
      "setMapSwitchedNote:null",
    ]);
  });
});

describe("useHomeActions focus landing", () => {
  it("lands focus on the heading once it exists, then clears the flag", async () => {
    const { deps, actions, update } = await mount();
    let focusOpts: unknown = null;
    deps.landHomeFocusRef.current = true;
    update(); // heading not mounted yet: the flag must survive
    assert.equal(deps.landHomeFocusRef.current, true);
    deps.homeHeadingRef.current = {
      focus: (opts: unknown) => {
        focusOpts = opts;
      },
    };
    update();
    assert.deepEqual(focusOpts, { preventScroll: true });
    assert.equal(deps.landHomeFocusRef.current, false);
    assert.ok(actions()); // the hook still returns its actions
  });
});

describe("useHomeActions reset history", () => {
  it("returns the result and, on a clean wipe, replaces the session and shows success", async () => {
    const { calls, actions } = await mount();
    const result = actions().handleResetHistory();
    assert.deepEqual(result, { failed: [] });
    assert.ok(stub.events.includes("resetHistory"));
    assert.ok(calls.includes("replaceSession:null"));
    assert.ok(calls.includes("showResetSuccess"), "the success toast bumps the epoch");
    assert.ok(dispatchedTypes.includes("meridian:history-reset"));
  });

  it("on a partial failure returns the result and changes nothing on screen", async () => {
    stub.resetResult = { failed: ["meridian.progress"] };
    const { calls, actions } = await mount();
    const result = actions().handleResetHistory();
    assert.deepEqual(result, { failed: ["meridian.progress"] });
    assert.ok(!calls.includes("replaceSession:null"));
    assert.ok(!calls.includes("showResetSuccess"));
    assert.deepEqual(dispatchedTypes, []);
  });
});

describe("useHomeActions review deck and tutorial", () => {
  it("review deck clears the drop, retires the switched note and starts the review", async () => {
    const { calls, actions } = await mount();
    actions().handleReviewDeck();
    assert.ok(stub.events.includes("clearDrop"));
    assert.deepEqual(calls, [
      "setRun:null",
      "setMenu:null",
      "setMapSwitchedNote:null",
      "startReview",
    ]);
  });

  it("take tour hides the invite and opens the tutorial run", async () => {
    const { calls, actions, openRunOpts } = await mount();
    actions().onTakeTour();
    assert.deepEqual(calls, [
      "setInviteDismissed:true",
      "openRun:ED_TOUR|REG_TOUR|Tour Region|easy|[object Object]",
    ]);
    assert.deepEqual(openRunOpts, [{ tutorial: true }]);
  });

  it("dismiss invite marks the tour seen and hides the invite", async () => {
    const { calls, actions } = await mount();
    actions().onDismissInvite();
    assert.ok(stub.events.includes("markSeen"));
    assert.deepEqual(calls, ["setInviteDismissed:true"]);
  });

  it("the figure-dismiss event dismisses the invite; unmount removes the listener", async () => {
    const { calls, unmount } = await mount();
    const entry = listeners.find((l) => l.type === "meridian:tutorial-dismiss");
    assert.ok(entry, "the dismiss listener is registered");
    entry.fn(new FakeCustomEvent("meridian:tutorial-dismiss"));
    assert.deepEqual(calls, ["setInviteDismissed:true"]);
    unmount();
    assert.equal(
      listeners.filter((l) => l.type === "meridian:tutorial-dismiss").length,
      0,
    );
  });

  it("end tutorial drops the paused record and returns to the menu state", async () => {
    const { calls, actions } = await mount();
    actions().endTutorial();
    assert.ok(stub.events.includes("removeItem:KEY_PAUSED_RUN"));
    assert.ok(stub.events.includes("clearDrop"));
    assert.deepEqual(calls, [
      "setStartError:null",
      "setRun:null",
      "setTutorial:null",
      "setMenu:null",
    ]);
  });
});
