import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pairMomentPoses, pairSpokenText, pairVoiceParams } from "./pair-host-line.ts";
import { PAIR_SCRIPTS } from "../../game/loop/detective/pair-scripts.ts";

describe("pair host", () => {
  it("celebrates correct/finished and cheers up wrong/unsolved", () => {
    assert.equal(pairMomentPoses("correct").holmes, "celebrate-jump");
    assert.equal(pairMomentPoses("finished").watson, "handshake");
    assert.equal(pairMomentPoses("wrong").holmes, "ack");
    assert.equal(pairMomentPoses("unsolved").watson, "station-idle");
  });
  it("speaks catalogue line plus shown question only, never an answer", () => {
    const spoken = pairSpokenText(PAIR_SCRIPTS, "flags", "question", "Which flag belongs to Japan?");
    assert.equal(spoken, `${PAIR_SCRIPTS.flags.question.text} Which flag belongs to Japan?`);
    // Non-question moments never append question/answer text.
    assert.equal(pairSpokenText(PAIR_SCRIPTS, "flags", "correct", "Japan"), PAIR_SCRIPTS.flags.correct.text);
    assert.equal(pairSpokenText(PAIR_SCRIPTS, "flags", "wrong"), PAIR_SCRIPTS.flags.wrong.text);
  });
  it("open lines greet kids and voices differ per speaker", () => {
    for (const surface of Object.keys(PAIR_SCRIPTS) as Array<keyof typeof PAIR_SCRIPTS>) {
      assert.match(PAIR_SCRIPTS[surface].open.text, /Hey kids/);
    }
    assert.notEqual(pairVoiceParams("holmes").pitch, pairVoiceParams("watson").pitch);
  });
});

import { pairDisplayMoment, pairMomentMotion, pairShouldAutoSpeak, pairSpeechWatchdogMs, PAIR_MOTION_BUDGET_MS, pairMotionWindowResets } from "./pair-host-line.ts";
describe("pair host motion + greeting", () => {
  it("greets open on mount, then shows the real moment", () => {
    assert.equal(pairDisplayMoment(false, "question"), "open");
    assert.equal(pairDisplayMoment(true, "question"), "question");
    assert.equal(pairDisplayMoment(false, "open"), "open");
  });
  it("maps moments to articulated motion, never a still", () => {
    assert.equal(pairMomentMotion("open"), "walk");
    assert.equal(pairMomentMotion("question"), "talk");
    assert.equal(pairMomentMotion("correct"), "jump");
    assert.equal(pairMomentMotion("finished"), "handshake");
    assert.equal(pairMomentMotion("wrong"), "cheer");
    assert.equal(pairMomentMotion("unsolved"), "cheer");
    assert.equal(pairMomentPoses("open").holmes, "walk");
    assert.equal(pairMomentPoses("correct").watson, "clap");
  });
  it("tap-to-hear surfaces never auto-speak, greeting included (leak cure)", () => {
    assert.equal(pairShouldAutoSpeak(false, "open"), false);
    assert.equal(pairShouldAutoSpeak(false, "question"), false);
    assert.equal(pairShouldAutoSpeak(false, "finished"), false);
    assert.equal(pairShouldAutoSpeak(true, "correct"), true);
  });
  it("muted gate blocks auto-speech (behaviour)", () => {
    const gate = { prefAllowsAuto: true, soundOn: true, muted: true, connectionAllowsAuto: true, autoBeatsUsed: 0 };
    assert.equal(pairShouldAutoSpeak(true, "correct", gate), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...gate, muted: false }), true);
  });
  it("speech watchdog always releases the voice claim", () => {
    assert.ok(pairSpeechWatchdogMs("Hey kids!") >= 4000);
    assert.ok(pairSpeechWatchdogMs("x".repeat(500)) <= 20000);
  });
});

import { pairClaimAutoLine, pairConnectionAllowsAuto, pairResetAutoLinesForTest } from "./pair-host-line.ts";
describe("pair host review cure gates", () => {
  it("sometimes/never pref, mute, save-data and beat cap block auto-speech", () => {
    const base = { prefAllowsAuto: true, soundOn: true, muted: false, connectionAllowsAuto: true, autoBeatsUsed: 0 };
    assert.equal(pairShouldAutoSpeak(true, "open", base), true);
    assert.equal(pairShouldAutoSpeak(true, "open", { ...base, prefAllowsAuto: false }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, muted: true }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, soundOn: false }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, connectionAllowsAuto: false }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, autoBeatsUsed: 2 }), false);
  });
  it("save-data and slow-2g block auto, absent API fails open", () => {
    assert.equal(pairConnectionAllowsAuto({ saveData: true }), false);
    assert.equal(pairConnectionAllowsAuto({ effectiveType: "slow-2g" }), false);
    assert.equal(pairConnectionAllowsAuto({ effectiveType: "2g" }), false);
    assert.equal(pairConnectionAllowsAuto({ effectiveType: "4g" }), true);
    assert.equal(pairConnectionAllowsAuto(undefined), true);
  });
  it("auto line dedup: ending speaks once", () => {
    pairResetAutoLinesForTest();
    assert.equal(pairClaimAutoLine("flags:finished:x"), true);
    assert.equal(pairClaimAutoLine("flags:finished:x"), false);
  });
});

describe("pair motion window (WCAG 2.2.2 chained paths)", () => {
  it("greeting -> question shares one budget; result beats reset", () => {
    assert.ok(PAIR_MOTION_BUDGET_MS < 5000);
    assert.equal(pairMotionWindowResets("open", "question"), false);
    assert.equal(pairMotionWindowResets("question", "correct"), true);
    assert.equal(pairMotionWindowResets("question", "wrong"), true);
    assert.equal(pairMotionWindowResets("open", "correct"), true);
    assert.equal(pairMotionWindowResets("correct", "correct"), false);
  });
});

/* AC-4 behavioural unmount-while-open (rock required fix): render
 * the real PairHost (esbuild bundle, react-test-renderer — the
 * grandpa pattern) over a fake DOM that models inert focus
 * semantics (focusing an inert element is a no-op), open the
 * film, unmount, and assert where focus lands + inert cleared.
 * Fails if the unmount cleanup's un-inert, pre-film focus
 * restore, or next-focusable fallback is removed. */
import { after } from "node:test";
import { build, type Plugin } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement, type ReactElement } from "react";
import TestRenderer, { act } from "react-test-renderer";
import type { PairHostDeps, PairMoment, PairSurface } from "./pair-host-line.ts";

const here = dirname(fileURLToPath(import.meta.url));

class FakeElement {
  parentElement: FakeElement | null = null;
  children: FakeElement[] = [];
  isConnected = true;
  order = 0;
  paused = true;
  error: unknown = null;
  networkState = 0;
  currentTime = 0;
  muted = false;
  attrs = new Map<string, string>();
  tag: string;
  props: Record<string, unknown>;
  constructor(tag: string, props: Record<string, unknown>) { this.tag = tag; this.props = props; }
  setAttribute(name: string, value: string): void { this.attrs.set(name, value); }
  removeAttribute(name: string): void { this.attrs.delete(name); }
  hasAttribute(name: string): boolean { return this.attrs.has(name); }
  pause(): void {}
  contains(el: FakeElement | null): boolean {
    for (let n: FakeElement | null = el; n; n = n.parentElement) if (n === this) return true;
    return false;
  }
  closest(selector: string): FakeElement | null {
    if (selector !== "[inert]") return null;
    for (let n: FakeElement | null = this; n; n = n.parentElement) {
      if (n.hasAttribute("inert")) return n;
    }
    return null;
  }
  compareDocumentPosition(el: FakeElement): number {
    return el.order > this.order ? 4 : 2;
  }
  focus(): void {
    if (this.closest("[inert]")) return; // browser: inert focus is a no-op
    fakeDocument.activeElement = this;
  }
}

const fakeDocument = {
  body: new FakeElement("body", {}),
  activeElement: null as FakeElement | null,
  focusables: [] as FakeElement[],
  addEventListener: () => {},
  removeEventListener: () => {},
  querySelectorAll: () => fakeDocument.focusables,
};

const flagsStub: Plugin = {
  name: "pair-flags-stub",
  setup(b) {
    b.onResolve({ filter: /lib\/flags(\.ts)?$/ }, () => ({ path: "flags", namespace: "stub" }));
    b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
      contents: "export const loadFlags = async () => {}; export const isEnabled = () => true;",
      loader: "ts",
    }));
    b.onResolve({ filter: /^@\// }, (args) => ({
      path: join(here, "../..", args.path.slice(2)),
    }));
  },
};

type PairHostModule = {
  PairHost: (props: {
    deps: PairHostDeps; surface: PairSurface; moment: PairMoment;
    speakKey: string; autoSpeak?: boolean; greet?: boolean;
  }) => ReactElement | null;
};

let pairModule: Promise<PairHostModule> | undefined;
let pairBundleDir: string | undefined;
after(() => {
  if (pairBundleDir) rmSync(pairBundleDir, { recursive: true, force: true });
});

function loadPairHost(): Promise<PairHostModule> {
  pairModule ??= (async () => {
    const repoRoot = join(here, "../../..");
    pairBundleDir = mkdtempSync(join(repoRoot, "node_modules", ".pair-host-"));
    const entry = join(pairBundleDir, "entry.tsx");
    writeFileSync(entry, `export { PairHost } from ${JSON.stringify(join(here, "pair-host.tsx"))};`);
    const outfile = join(pairBundleDir, "bundle.mjs");
    await build({
      entryPoints: [entry], bundle: true, platform: "node", format: "esm",
      outfile, external: ["react", "scheduler"],
      define: { "import.meta.env": JSON.stringify({ BASE_URL: "/" }) },
      loader: { ".css": "empty" }, plugins: [flagsStub], logLevel: "silent",
    });
    return (await import(pathToFileURL(outfile).href)) as PairHostModule;
  })();
  return pairModule;
}

const SURFACES: PairSurface[] = ["flags", "expedition", "review-misses"];
const MOMENTS: PairMoment[] = ["open", "question", "correct", "wrong", "finished", "unsolved"];

function fakeDeps(): PairHostDeps {
  const scripts = Object.fromEntries(SURFACES.map((s) => [s,
    Object.fromEntries(MOMENTS.map((m) => [m, { who: "holmes", text: "line", gesture: "talk" }]))])) as PairHostDeps["scripts"];
  return {
    scripts,
    claimVoice: () => null,
    isSoundEnabled: () => false,
    prefAllowsAuto: () => false,
  };
}

async function mountOpenFilm(preFilm: "outside" | "watch") {
  const m = await loadPairHost();
  const g = globalThis as Record<string, unknown>;
  g.document = fakeDocument;
  g.window = { addEventListener: () => {}, removeEventListener: () => {} };
  g.HTMLElement = FakeElement;
  g.Node = { DOCUMENT_POSITION_FOLLOWING: 4 };
  g.IS_REACT_ACT_ENVIRONMENT = true;

  const mocks: FakeElement[] = [];
  let renderer!: ReturnType<typeof TestRenderer.create>;
  await act(async () => {
    renderer = TestRenderer.create(
      createElement(m.PairHost, {
        deps: fakeDeps(), surface: "flags", moment: "correct",
        speakKey: "k1", autoSpeak: false, greet: false,
      }),
      { createNodeMock: (el) => {
          const mock = new FakeElement(el.type as string, el.props as Record<string, unknown>);
          mocks.push(mock);
          // Born attached, as in a real DOM: overlay/watch parent
          // is the host element created before them.
          const hostMock = mocks.find((x) => x.props["data-testid"] === "pair-host");
          const watchMock = mocks.find((x) => x.props.children === "Watch Holmes & Watson");
          if (hostMock && mock !== hostMock
            && (mock.props.className === "pair-film-overlay" || mock === watchMock)) {
            mock.parentElement = hostMock;
            hostMock.children = watchMock ? [watchMock, mock] : [mock];
          }
          return mock;
        } },
    );
  });
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });

  const byClass = (cls: string) => mocks.find((x) => x.props.className === cls);
  const host = mocks.find((x) => x.props["data-testid"] === "pair-host");
  const watch = mocks.find((x) => x.props.children === "Watch Holmes & Watson");
  assert.ok(host && watch, "host and Watch render after flags load");

  // Fake page tree: body > [wrapper > [host, wrapperSibling], background]
  const body = new FakeElement("body", {});
  const wrapper = new FakeElement("div", {});
  const wrapperSibling = new FakeElement("div", {});
  const background = new FakeElement("div", {});
  const preFilmBtn = new FakeElement("button", {});
  const nextBtn = new FakeElement("button", {});
  body.children = [wrapper, background];
  wrapper.parentElement = body; background.parentElement = body;
  wrapper.children = [host, wrapperSibling];
  host.parentElement = wrapper; wrapperSibling.parentElement = wrapper;
  background.children = [preFilmBtn, nextBtn];
  preFilmBtn.parentElement = background; nextBtn.parentElement = background;
  watch.parentElement = host;
  preFilmBtn.order = 0; host.order = 5; watch.order = 6; nextBtn.order = 10;
  fakeDocument.body = body;
  fakeDocument.focusables = [preFilmBtn, watch, nextBtn];
  fakeDocument.activeElement = preFilm === "outside" ? preFilmBtn : watch;

  const watchBtn = renderer.root.findAllByType("button")
    .find((b) => b.props.children === "Watch Holmes & Watson");
  assert.ok(watchBtn, "Watch button present");
  await act(async () => { watchBtn.props.onClick(); });

  const overlay = byClass("pair-film-overlay");
  assert.ok(overlay, "film overlay opens");
  overlay.parentElement = host;
  host.children = [watch, overlay];
  // The modal effect inerted against unwired mocks on first open;
  // close and reopen so it runs against the wired fake tree, as
  // in a real DOM where the overlay is born attached.
  const toggle = () => renderer.root.findAllByType("button")
    .find((b) => b.props.children === "Watch Holmes & Watson" || b.props.children === "Hide film");
  await act(async () => { toggle()?.props.onClick(); });
  fakeDocument.activeElement = preFilm === "outside" ? preFilmBtn : watch;
  await act(async () => { toggle()?.props.onClick(); });
  assert.equal(background.hasAttribute("inert"), true, "background inert while film open");
  assert.equal(wrapperSibling.hasAttribute("inert"), true, "wrapper sibling inert while film open");
  const play = [...mocks].reverse().find((x) => Array.isArray(x.props.children)
    && (x.props.children as unknown[]).includes("Play film"));
  assert.ok(fakeDocument.activeElement === play, "initial focus is Play film");
  return { renderer, host, watch, overlay, background, wrapperSibling, preFilmBtn, nextBtn, mocks };
}

describe("pair host unmount-while-open (AC-4 behaviour)", () => {
  it("restores pre-film focus outside the host and clears inert", async () => {
    const s = await mountOpenFilm("outside");
    await act(async () => { s.renderer.unmount(); });
    assert.ok(fakeDocument.activeElement === s.preFilmBtn,
      "focus returns to the element focused before Watch opened the film");
    assert.equal(s.background.hasAttribute("inert"), false, "background un-inerted");
    assert.equal(s.wrapperSibling.hasAttribute("inert"), false, "wrapper sibling un-inerted");
  });

  it("falls back to the next focusable after the host when Watch had focus", async () => {
    const s = await mountOpenFilm("watch");
    await act(async () => { s.renderer.unmount(); });
            assert.ok(fakeDocument.activeElement === s.nextBtn,
      "focus hands to the next focusable after the host, not body");
    assert.equal(s.background.hasAttribute("inert"), false, "background un-inerted");
  });
});

describe("pair surface/moment copies match the catalogue (nit)", () => {
  it("pair-host-line types and pair-scripts keys are the same sets", () => {
    // PairSurface/PairMoment are declared in both modules (the
    // shared-ui copy must not import game code); this guard fails
    // if either copy gains/loses a surface or moment alone.
    assert.deepEqual(Object.keys(PAIR_SCRIPTS).sort(), [...SURFACES].sort());
    for (const surface of SURFACES) {
      assert.deepEqual(Object.keys(PAIR_SCRIPTS[surface]).sort(), [...MOMENTS].sort(),
        `${surface} moments`);
    }
  });
});
