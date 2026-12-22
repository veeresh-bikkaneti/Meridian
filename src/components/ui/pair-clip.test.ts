import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PAIR_CLIPS, pairClipAutoSound, pairClipEligible, pairClipMomentFor,
} from "./pair-clip-line.ts";

describe("pair dialogue clips", () => {
  it("maps every case moment to its clip with the exact caption", () => {
    assert.equal(pairClipMomentFor("open"), "greet");
    assert.equal(pairClipMomentFor("question"), "question");
    assert.equal(pairClipMomentFor("correct"), "celebrate");
    assert.equal(pairClipMomentFor("wrong"), "cheer-up");
    assert.equal(pairClipMomentFor("unsolved"), "cheer-up");
    assert.equal(pairClipMomentFor("finished"), "finished");
    assert.equal(PAIR_CLIPS.greet.caption, "Hello! Let's solve the case together!");
    assert.equal(PAIR_CLIPS.question.caption, "Hmm... what do you think?");
    assert.equal(PAIR_CLIPS.celebrate.caption, "Brilliant work!");
    assert.equal(PAIR_CLIPS["cheer-up"].caption, "Good try. Let's look at the clues together.");
    assert.equal(PAIR_CLIPS.finished.caption, "Case solved. Well done!");
    for (const clip of Object.values(PAIR_CLIPS)) {
      assert.match(clip.file, /^pair-clip-[a-z-]+\.webm$/);
    }
  });

  it("falls back to the painted pair on reduced motion, no VP9-alpha, or Save-Data", () => {
    const ok = { reducedMotion: false, vp9Alpha: true, saveData: false };
    assert.equal(pairClipEligible(ok), true);
    assert.equal(pairClipEligible({ ...ok, reducedMotion: true }), false);
    assert.equal(pairClipEligible({ ...ok, vp9Alpha: false }), false);
    assert.equal(pairClipEligible({ ...ok, saveData: true }), false);
  });

  it("auto sound needs prefs on, unmuted, and a prior user gesture", () => {
    const ok = {
      soundOn: true, prefAllowsAuto: true, muted: false,
      hasUserActivation: true, saveData: false,
    };
    assert.equal(pairClipAutoSound(ok), true);
    assert.equal(pairClipAutoSound({ ...ok, soundOn: false }), false);
    assert.equal(pairClipAutoSound({ ...ok, prefAllowsAuto: false }), false);
    assert.equal(pairClipAutoSound({ ...ok, muted: true }), false);
    assert.equal(pairClipAutoSound({ ...ok, hasUserActivation: false }), false);
    assert.equal(pairClipAutoSound({ ...ok, saveData: true }), false);
  });

  it("clip plays once, lazy, one voice, caption in the DOM", () => {
    const source = readFileSync(new URL("./pair-clip.tsx", import.meta.url), "utf8");
    assert.ok(source.includes('preload="none"'));
    assert.ok(!/\bloop(\s|=|\})/.test(source), "no loop attribute/prop");
    assert.ok(source.includes('claimVoice("pair-clip"'));
    assert.ok(source.includes('data-testid="pair-clip-caption"'));
    assert.ok(source.includes("pair-holmes.webp") && source.includes("pair-watson.webp"),
      "painted fallback figures");
  });

  it("home Map Games card carries no pair figures or label", () => {
    const choose = readFileSync(new URL("../choose.tsx", import.meta.url), "utf8");
    assert.ok(!choose.includes("mg-pair"));
    assert.ok(!choose.includes("pair-holmes.webp"));
    assert.ok(!choose.includes("Holmes &amp; Watson</span>"));
    assert.ok(choose.includes("geodetectiveFilm.stillUrl"), "GeoDetective still kept");
  });
});

/* Behavioural PairClip harness (PR #963 cure): render the real
 * component (esbuild bundle, react-test-renderer — the pair-host
 * pattern) over a fake video whose play() promise the test
 * settles by hand. The Stop-resurrect case fails on the old
 * code: its catch replayed muted after Stop. */
import { after } from "node:test";
import { build, type Plugin } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement, type ReactElement } from "react";
import TestRenderer, { act } from "react-test-renderer";
import type { PairHostDeps } from "./pair-host-line.ts";
import { pairClipTapSound } from "./pair-clip-line.ts";

describe("pair clip tap-to-hear gate", () => {
  it("never overrides pair mute or global sound-off", () => {
    assert.equal(pairClipTapSound({ muted: false, soundOn: true }), true);
    assert.equal(pairClipTapSound({ muted: true, soundOn: true }), false);
    assert.equal(pairClipTapSound({ muted: false, soundOn: false }), false);
  });
});

const clipHere = dirname(fileURLToPath(import.meta.url));
const aliasStub: Plugin = {
  name: "pair-clip-alias",
  setup(b) {
    b.onResolve({ filter: /^@\// }, (args) => ({
      path: join(clipHere, "../..", args.path.slice(2)),
    }));
  },
};

type PairClipModule = {
  PairClip: (props: Record<string, unknown>) => ReactElement;
};
let clipModule: Promise<PairClipModule> | undefined;
let clipBundleDir: string | undefined;
after(() => {
  if (clipBundleDir) rmSync(clipBundleDir, { recursive: true, force: true });
});
function loadPairClip(): Promise<PairClipModule> {
  clipModule ??= (async () => {
    const repoRoot = join(clipHere, "../../..");
    clipBundleDir = mkdtempSync(join(repoRoot, "node_modules", ".pair-clip-"));
    const entry = join(clipBundleDir, "entry.tsx");
    writeFileSync(entry, `export { PairClip } from ${JSON.stringify(join(clipHere, "pair-clip.tsx"))};`);
    const outfile = join(clipBundleDir, "bundle.mjs");
    await build({
      entryPoints: [entry], bundle: true, platform: "node", format: "esm",
      outfile, external: ["react", "scheduler"],
      define: { "import.meta.env": JSON.stringify({ BASE_URL: "/" }) },
      loader: { ".css": "empty" }, plugins: [aliasStub], logLevel: "silent",
    });
    return (await import(pathToFileURL(outfile).href)) as PairClipModule;
  })();
  return clipModule;
}

class FakeVideo {
  muted = true;
  paused = true;
  currentTime = 0;
  playCalls = 0;
  pauseCalls = 0;
  playImpl: () => Promise<void> = () => Promise.resolve();
  play(): Promise<void> {
    this.playCalls += 1;
    this.paused = false;
    return this.playImpl();
  }
  pause(): void {
    this.pauseCalls += 1;
    this.paused = true;
  }
}

function fakeClipDeps(state: { soundOn: boolean }) {
  const listeners = new Set<(on: boolean) => void>();
  const deps: PairHostDeps = {
    claimVoice: () => ({ release: () => {} }),
    isSoundEnabled: () => state.soundOn,
    onSoundChanged: (listener) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    prefAllowsAuto: () => true,
  };
  const setSound = (on: boolean) => {
    state.soundOn = on;
    for (const listener of [...listeners]) listener(on);
  };
  return { deps, setSound };
}

async function mountClip(
  props: Record<string, unknown>,
  video: FakeVideo,
) {
  const m = await loadPairClip();
  const g = globalThis as Record<string, unknown>;
  g.window = {
    matchMedia: () => ({
      matches: false, addEventListener: () => {}, removeEventListener: () => {},
    }),
  };
  g.document = { createElement: () => ({ canPlayType: () => "probably" }) };
  Object.defineProperty(globalThis, "navigator", {
    value: { userActivation: { hasBeenActive: true } },
    configurable: true,
  });
  g.IS_REACT_ACT_ENVIRONMENT = true;
  let renderer!: ReturnType<typeof TestRenderer.create>;
  await act(async () => {
    renderer = TestRenderer.create(
      createElement(m.PairClip, props),
      { createNodeMock: (el) => (el.type === "video" ? video : {}) },
    );
  });
  const button = () => renderer.root.findAllByType("button")[0];
  const clipDiv = () => renderer.root.findAllByType("div")
    .find((d) => d.props["data-testid"] === "pair-clip");
  const update = async (next: Record<string, unknown>) => {
    await act(async () => {
      renderer.update(createElement(m.PairClip, next));
    });
  };
  return { renderer, button, clipDiv, update };
}

describe("pair clip behaviour (PR #963 cure)", () => {
  it("Stop cannot be resurrected by a late play() refusal", async () => {
    const video = new FakeVideo();
    let rejectPlay!: (error: Error) => void;
    video.playImpl = () => new Promise<void>((_resolve, reject) => {
      rejectPlay = reject;
    });
    const { deps } = fakeClipDeps({ soundOn: true });
    const s = await mountClip(
      { deps, moment: "question", playKey: "cure-stop-1" }, video,
    );
    assert.equal(video.playCalls, 1, "auto clip started");
    assert.equal(video.muted, false, "auto sound after gesture");
    assert.equal(s.button().props.children, "Stop");
    await act(async () => { s.button().props.onClick(); });
    assert.equal(s.button().props.children, "Hear it");
    const refused = new Error("refused");
    refused.name = "NotAllowedError";
    await act(async () => {
      rejectPlay(refused);
      await Promise.resolve();
      await Promise.resolve();
    });
    assert.equal(video.playCalls, 1, "no muted replay after Stop");
    assert.equal(s.clipDiv()?.props["data-playing"], "false");
    await act(async () => { s.renderer.unmount(); });
  });

  it("film-open defers the beat unburned, then resumes it", async () => {
    const video = new FakeVideo();
    const { deps } = fakeClipDeps({ soundOn: false });
    const base = { deps, moment: "correct", playKey: "cure-defer-1" };
    const s = await mountClip({ ...base, deferred: true }, video);
    assert.equal(video.playCalls, 0, "no play behind the film");
    await s.update({ ...base, deferred: false });
    assert.equal(video.playCalls, 1, "beat plays when film closes");
    await s.update({ ...base, deferred: true });
    assert.ok(video.pauseCalls >= 1, "mid-play clip pauses for film");
    await s.update({ ...base, deferred: false });
    assert.equal(video.playCalls, 2, "paused beat resumes, not burned");
    await act(async () => { s.renderer.unmount(); });
  });

  it("sound-off: button reflects it and a tap stays muted", async () => {
    const video = new FakeVideo();
    const state = { soundOn: false };
    const { deps, setSound } = fakeClipDeps(state);
    const s = await mountClip(
      { deps, moment: "question", playKey: "cure-sound-1" }, video,
    );
    assert.equal(video.muted, true, "auto clip muted with sound off");
    await act(async () => { s.button().props.onClick(); }); // Stop
    assert.equal(s.button().props.children, "Sound off");
    assert.equal(s.button().props.disabled, true);
    // Even if a tap reaches the handler, the gate holds.
    await act(async () => { s.button().props.onClick(); });
    assert.equal(video.muted, true, "tap never overrides sound-off");
    await act(async () => { setSound(true); });
    await act(async () => { s.button().props.onClick(); }); // Stop
    assert.equal(s.button().props.children, "Hear it");
    assert.equal(s.button().props.disabled, false);
    await act(async () => { s.button().props.onClick(); }); // Hear
    assert.equal(video.muted, false, "tap hears once sound is on");
    await act(async () => { s.renderer.unmount(); });
  });
});
