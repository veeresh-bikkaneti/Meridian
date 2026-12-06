/**
 * use-run-flow (TD-06.20b): the composer's session actions, tested
 * alone. The real hook is bundled with esbuild (the
 * use-boot-effects.test.ts pattern): the game/platform modules it
 * imports are stubbed to recorders and functional fakes, and the
 * hook is driven through react-test-renderer with the session deps
 * passed in as props.
 *
 * Pins: bankScoredPlace banks exactly once and plays the streak
 * cheer only on a 10/25/50 crossing (never on a miss, never when
 * the milestone was already passed); openGeoDetective refuses a
 * locked band and otherwise fires the send-off event, writes the
 * open flag and sets the open state; handleEndGame returns the live
 * session's summary and clears the discarded shadow;
 * refreshForNewBuild stamps the stale-refresh key BEFORE reloading;
 * retryLastOpen reloads WITHOUT stamping (arming the stamp would
 * disable later stale-build detection).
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
  locked: boolean;
  celebrated: boolean;
  audible: boolean;
  bankedInputs: unknown[];
  celebration: unknown;
  loopOpenValue: boolean | null;
  summary: { totalScore: number; placesPlayed: number } | null;
};
const stub: StubState = {
  events: [],
  locked: false,
  celebrated: true,
  audible: true,
  bankedInputs: [],
  celebration: null,
  loopOpenValue: null,
  summary: null,
};
(globalThis as Record<string, unknown>).__runFlowStub = stub;

/* ---------------- fake window / CustomEvent ---------------- */

type Dispatched = { type: string; detail: unknown };
let dispatched: Dispatched[] = [];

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
  stub.locked = false;
  stub.celebrated = true;
  stub.audible = true;
  stub.bankedInputs = [];
  stub.celebration = null;
  stub.loopOpenValue = null;
  stub.summary = null;
  dispatched = [];
  (globalThis as Record<string, unknown>).CustomEvent = FakeCustomEvent;
  (globalThis as Record<string, unknown>).window = {
    location: {
      reload: () => {
        stub.events.push("reload");
      },
    },
    dispatchEvent: (e: Dispatched) => {
      dispatched.push(e);
      return true;
    },
  };
});

/* ---------------- bundle the real hook ---------------- */

type FakeSession = {
  dateKey: string;
  ended: boolean;
  bestStreak: number;
  banked?: unknown[];
} | null;

type Flow = {
  refreshForNewBuild: () => void;
  retryLastOpen: () => void;
  bankScoredPlace: (input: Record<string, unknown>) => void;
  openGeoDetective: () => boolean;
  handleEndGame: () => { totalScore: number; placesPlayed: number } | null;
};

type Deps = {
  updateSession: (fn: (prev: FakeSession) => FakeSession) => void;
  getSession: () => FakeSession;
  setCelebration: (spec: unknown) => void;
  setLoopOpen: (v: boolean) => void;
  ageBand: string | null;
};

type HookModule = {
  create: (el: unknown) => { update: (el: unknown) => void; unmount: () => void };
  act: (fn: () => void) => void;
  createElement: (type: unknown, props: unknown, ...children: unknown[]) => unknown;
  Probe: (p: { deps: Deps; capture: (f: Flow) => void }) => unknown;
  withCardTap: (edition: string, open: () => void) => (e: unknown) => void;
};

let bundleDir: string | null = null;

const STUBS: Record<string, string> = {
  sfx: [
    "export function playCardTap() { globalThis.__runFlowStub.events.push('cardTap'); }",
    "export function playWin() { globalThis.__runFlowStub.events.push('playWin'); return Promise.resolve(); }",
  ].join("\n"),
  guards: [
    "export function playCelebrationSound(name) { globalThis.__runFlowStub.events.push('cheer:' + name); }",
    "export function safePlay(fn) { globalThis.__runFlowStub.events.push('safePlay'); if (typeof fn === 'function') fn(); }",
    "export function soundAudible() { return globalThis.__runFlowStub.audible; }",
  ].join("\n"),
  facade: [
    "export function startSession(dateKey, now) { return { dateKey, ended: false, bestStreak: 0, startedAt: now }; }",
    "export function bankPlace(base, input) { globalThis.__runFlowStub.bankedInputs.push(input); return { ...base, banked: [...(base.banked ?? []), input] }; }",
    "export function isSessionLive(prev, dateKey) { return !!prev && !prev.ended && prev.dateKey === dateKey; }",
    "export function summarizeSession(base) { const s = { totalScore: 42, placesPlayed: 3 }; globalThis.__runFlowStub.summary = s; return s; }",
    "export function endSession(base) { return { ...base, ended: true }; }",
    "export function clearDiscardedShadow() { globalThis.__runFlowStub.events.push('clearShadow'); }",
  ].join("\n"),
  helpers: "export function trailDate() { return '2026-12-05'; }",
  celebration: [
    "export function celebrationSpec(kind, variant) { return { kind, variant }; }",
    "export function hasCelebratedFirstWin() { return globalThis.__runFlowStub.celebrated; }",
    "export function markFirstWinCelebrated() { globalThis.__runFlowStub.events.push('markFirstWin'); globalThis.__runFlowStub.celebrated = true; }",
  ].join("\n"),
  ageProfile: "export function isLoopLocked() { return globalThis.__runFlowStub.locked; }",
  loopStore: "export function writeLoopOpen(v) { globalThis.__runFlowStub.events.push('writeLoopOpen:' + v); }",
  keys: "export const STORAGE_KEYS = { staleRefresh: 'KEY_STALE_REFRESH' };",
  storage: "export function setSessionStorageItem(k, v) { globalThis.__runFlowStub.events.push('stamp:' + k + ':' + typeof v); }",
};

const RESOLVES: Record<string, string> = {
  "@/game/audio/sfx": "sfx",
  "@/game/audio/play-guards": "guards",
  "@/game/session-facade": "facade",
  "@/game/shell-helpers": "helpers",
  "@/components/ui/celebration-copy": "celebration",
  "@/game/age-profile": "ageProfile",
  "@/game/loop/store": "loopStore",
  "@/platform/storage/keys.ts": "keys",
  "@/platform/storage/browser-storage.ts": "storage",
};

const loadHook = (() => {
  let modPromise: Promise<HookModule> | null = null;
  return (): Promise<HookModule> => {
    if (modPromise) return modPromise;
    modPromise = (async () => {
      bundleDir = mkdtempSync(join(tmpdir(), "run-flow-test-"));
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
          `import { useRunFlow, withCardTap } from ${JSON.stringify(join(here, "use-run-flow.ts"))};`,
          'import { createElement as ce } from "react";',
          'export { createElement } from "react";',
          'export { create, act } from "react-test-renderer";',
          "export function Probe({ deps, capture }) { capture(useRunFlow(deps)); return ce('span', null, 'probe'); }",
          "export { withCardTap };",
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
            name: "run-flow-stubs",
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

async function mount(session: FakeSession, ageBand: string | null = "18+") {
  const m = await loadHook();
  let slot: FakeSession = session;
  let updates = 0;
  const deps: Deps = {
    updateSession: (fn) => {
      updates += 1;
      slot = fn(slot);
    },
    getSession: () => slot,
    setCelebration: (spec) => {
      stub.celebration = spec;
    },
    setLoopOpen: (v) => {
      stub.loopOpenValue = v;
    },
    ageBand,
  };
  let latest: Flow | null = null;
  const capture = (f: Flow) => {
    latest = f;
  };
  m.act(() => {
    m.create(m.createElement(m.Probe, { deps, capture }));
  });
  return {
    m,
    flow: () => latest as Flow,
    session: () => slot,
    updates: () => updates,
  };
}

const liveSession = (bestStreak = 0): FakeSession => ({
  dateKey: "2026-12-05",
  ended: false,
  bestStreak,
});

const bankInput = (over: Record<string, unknown> = {}) => ({
  edition: "globe",
  score: 900,
  hit: true,
  distanceKm: 12,
  streakAfter: 4,
  difficultyChoice: "easy",
  regionId: "r1",
  regionName: "Region One",
  ...over,
});

/* ---------------- tests ---------------- */

describe("useRunFlow reload actions", () => {
  it("refreshForNewBuild stamps the stale-refresh key, then reloads", async () => {
    const { flow } = await mount(liveSession());
    flow().refreshForNewBuild();
    assert.deepEqual(stub.events, ["stamp:KEY_STALE_REFRESH:number", "reload"]);
  });

  it("retryLastOpen reloads without arming the stale-refresh stamp", async () => {
    const { flow } = await mount(liveSession());
    flow().retryLastOpen();
    assert.deepEqual(stub.events, ["reload"], "a plain reload — no stamp event before it");
  });
});

describe("useRunFlow bankScoredPlace", () => {
  it("banks exactly once into the live session", async () => {
    const { flow, session, updates } = await mount(liveSession(3));
    flow().bankScoredPlace(bankInput());
    assert.equal(updates(), 1, "one session update");
    assert.equal(stub.bankedInputs.length, 1, "bankPlace ran once");
    assert.deepEqual(stub.bankedInputs[0], bankInput(), "the input travels verbatim");
    assert.equal((session()?.banked ?? []).length, 1, "the banked place is on the session");
  });

  it("plays the streak cheer only on a 10/25/50 crossing", async () => {
    const crossing = await mount(liveSession(9));
    crossing.flow().bankScoredPlace(bankInput({ streakAfter: 10 }));
    assert.deepEqual(
      stub.events.filter((e) => e.startsWith("cheer:")),
      ["cheer:smallCheer"],
      "crossing 10 cheers once",
    );

    stub.events = [];
    const already = await mount(liveSession(10));
    already.flow().bankScoredPlace(bankInput({ streakAfter: 11 }));
    assert.deepEqual(
      stub.events.filter((e) => e.startsWith("cheer:")),
      [],
      "no cheer when the milestone was already passed",
    );

    stub.events = [];
    const miss = await mount(liveSession(9));
    miss.flow().bankScoredPlace(bankInput({ streakAfter: 10, hit: false }));
    assert.deepEqual(
      stub.events.filter((e) => e.startsWith("cheer:")),
      [],
      "a miss never cheers, even at a crossing number",
    );
  });

  it("celebrates a first-ever win once: mark, win sound, Parade spec", async () => {
    stub.celebrated = false;
    const { flow } = await mount(liveSession(0));
    flow().bankScoredPlace(bankInput({ streakAfter: 1 }));
    assert.ok(stub.events.includes("markFirstWin"), "the lifetime mark is set");
    assert.ok(stub.events.includes("safePlay"), "the win sound plays through the guard");
    assert.deepEqual(stub.celebration, { kind: "mystery-solved", variant: "first-win" });
  });
});

describe("useRunFlow openGeoDetective", () => {
  it("refuses a locked band: no event, no flag, no state", async () => {
    stub.locked = true;
    const { flow } = await mount(liveSession(), "7-10");
    assert.equal(flow().openGeoDetective(), false);
    assert.equal(dispatched.length, 0, "no send-off event");
    assert.deepEqual(stub.events, [], "no open flag written");
    assert.equal(stub.loopOpenValue, null, "the open state is untouched");
  });

  it("opens an unlocked band: send-off event, flag written, state set", async () => {
    const { flow } = await mount(liveSession(), "18+");
    assert.equal(flow().openGeoDetective(), true);
    assert.equal(dispatched.length, 1, "one send-off event");
    assert.equal(dispatched[0].type, "meridian:storyteller-sendoff");
    assert.deepEqual(dispatched[0].detail, { loop: "geodetective" });
    assert.deepEqual(stub.events, ["writeLoopOpen:true"], "the persisted flag is written");
    assert.equal(stub.loopOpenValue, true, "the open state is set");
  });
});

describe("useRunFlow handleEndGame", () => {
  it("returns the live session's summary and clears the discarded shadow", async () => {
    const { flow, session } = await mount(liveSession(5));
    const summary = flow().handleEndGame();
    assert.deepEqual(summary, { totalScore: 42, placesPlayed: 3 }, "the session summary, not the run's");
    assert.deepEqual(stub.events, ["clearShadow"], "the shadow is cleared exactly once");
    assert.equal(session()?.ended, true, "the session is ended, so the next game starts fresh");
  });
});

describe("withCardTap", () => {
  it("plays the tap sound, then opens — no timer in the click path", async () => {
    const m = await loadHook();
    const handler = m.withCardTap("globe", () => {
      stub.events.push("open");
    });
    handler({});
    assert.deepEqual(stub.events, ["cardTap", "open"], "sound first, immediate open");
  });
});
