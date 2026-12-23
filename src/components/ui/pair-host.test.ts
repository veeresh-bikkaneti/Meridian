import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  pairClaimAutoLine, pairDisplayMoment, pairGreetCapMs,
  pairResetAutoLinesForTest,
} from "./pair-host-line.ts";

describe("pair host", () => {
  it("greets open on mount, then shows the real moment", () => {
    assert.equal(pairDisplayMoment(false, "question"), "open");
    assert.equal(pairDisplayMoment(true, "question"), "question");
    assert.equal(pairDisplayMoment(false, "open"), "open");
  });
  it("greet cap never cuts the 7s greet clip; painted stays short", () => {
    assert.ok(pairGreetCapMs(true) > 7008, "cap past greet clip end");
    assert.equal(pairGreetCapMs(false), 2600);
  });
  it("auto line dedup: ending speaks once per beat key", () => {
    pairResetAutoLinesForTest();
    assert.equal(pairClaimAutoLine("flags:finished:x"), true);
    assert.equal(pairClaimAutoLine("flags:finished:x"), false);
    assert.equal(pairClaimAutoLine("flags:finished:y"), true);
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
  play(): Promise<void> { videoPlayCalls += 1; this.paused = false; return Promise.resolve(); }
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

let videoPlayCalls = 0;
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


function fakeDeps(): PairHostDeps {
  return {
    claimVoice: () => null,
    isSoundEnabled: () => false,
    onSoundChanged: () => () => {},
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

/* Repeat-case + greet-stop behaviour (opera P1/P2 cure): render
 * the real PairHost over a clip-capable fake DOM. A second case
 * mount with the identical surface/moment/speakKey must play
 * again (the session claim scopes to the case instance, not the
 * page session), and stopping the greet clip advances to the
 * question beat at once instead of waiting out the greet cap. */
async function mountPairHost(props: {
  moment: PairMoment; speakKey: string; greet?: boolean;
}) {
  const m = await loadPairHost();
  const g = globalThis as Record<string, unknown>;
  g.document = {
    ...fakeDocument,
    hidden: false,
    createElement: () => ({ canPlayType: () => "probably" }),
  };
  g.window = {
    matchMedia: () => ({
      matches: false, addEventListener: () => {}, removeEventListener: () => {},
    }),
    addEventListener: () => {}, removeEventListener: () => {},
  };
  g.HTMLElement = FakeElement;
  g.Node = { DOCUMENT_POSITION_FOLLOWING: 4 };
  Object.defineProperty(globalThis, "navigator", {
    value: {
      userActivation: { hasBeenActive: false },
      userAgent: "Mozilla/5.0 Chrome/124.0 Safari/537.36",
    },
    configurable: true,
  });
  g.IS_REACT_ACT_ENVIRONMENT = true;
  let renderer!: ReturnType<typeof TestRenderer.create>;
  await act(async () => {
    renderer = TestRenderer.create(
      createElement(m.PairHost, {
        deps: fakeDeps(), surface: "flags", ...props,
      }),
      { createNodeMock: (el) => new FakeElement(el.type as string, el.props as Record<string, unknown>) },
    );
  });
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });
  const caption = () => renderer.root.findAllByType("p")
    .find((el) => el.props["data-testid"] === "pair-clip-caption")?.props.children;
  return { renderer, caption };
}

describe("pair host repeat case + greet stop (opera cure)", () => {
  it("second case with the same beat key plays again", async () => {
    const props = { moment: "finished" as PairMoment, speakKey: "repeat-case", greet: false };
    const before = videoPlayCalls;
    const first = await mountPairHost(props);
    assert.equal(videoPlayCalls, before + 1, "first case finished clip plays");
    await act(async () => { first.renderer.unmount(); });
    const second = await mountPairHost(props);
    assert.equal(videoPlayCalls, before + 2,
      "second case same beat is not suppressed for the session");
    await act(async () => { second.renderer.unmount(); });
  });

  it("stopping the greet clip advances to the question beat at once", async () => {
    const s = await mountPairHost({ moment: "question", speakKey: "greet-stop" });
    assert.equal(s.caption(), "Hello! Let's solve the case together!");
    const stop = s.renderer.root.findAllByType("button")
      .find((b) => b.props.children === "Stop");
    assert.ok(stop, "greet clip playing with a Stop control");
    await act(async () => { stop.props.onClick(); });
    assert.equal(s.caption(), "Hmm... what do you think?",
      "question beat starts on greet stop, no greet-cap wait");
    await act(async () => { s.renderer.unmount(); });
  });
});
