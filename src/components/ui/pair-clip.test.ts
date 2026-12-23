import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PAIR_CLIPS, pairClipAutoSound, pairClipClaimAutoPlay,
  pairClipEligible, pairClipEngineAllowsAlpha, pairClipMomentFor,
  pairClipResetAutoPlayedForTest,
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

  it("Safari/WebKit takes the painted pair even if it claims VP9", () => {
    const safari = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15";
    const chromeIos = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/124.0 Mobile/15E148 Safari/604.1";
    const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
    const edge = `${chrome} Edg/124.0`;
    const firefox = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0";
    assert.equal(pairClipEngineAllowsAlpha(safari), false);
    assert.equal(pairClipEngineAllowsAlpha(chromeIos), false);
    assert.equal(pairClipEngineAllowsAlpha(""), false);
    assert.equal(pairClipEngineAllowsAlpha(chrome), true);
    assert.equal(pairClipEngineAllowsAlpha(edge), true);
    assert.equal(pairClipEngineAllowsAlpha(firefox), true);
  });

  it("a beat key auto-plays once per session across remounts", () => {
    pairClipResetAutoPlayedForTest();
    assert.equal(pairClipClaimAutoPlay("greet:subject:open:1"), true);
    assert.equal(pairClipClaimAutoPlay("greet:subject:open:1"), false);
    assert.equal(pairClipClaimAutoPlay("greet:subject:open:2"), true);
    pairClipResetAutoPlayedForTest();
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

function fakeClipDeps(
  state: { soundOn: boolean },
  claim: { grant?: boolean; releases?: number; stop?: (() => void) | null } = {},
) {
  const listeners = new Set<(on: boolean) => void>();
  const deps: PairHostDeps = {
    claimVoice: (_owner, stop) => {
      claim.stop = stop;
      if (claim.grant === false) return null;
      return { release: () => { claim.releases = (claim.releases ?? 0) + 1; } };
    },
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
  const visibilityListeners = new Set<() => void>();
  const fakeDoc = {
    hidden: false,
    createElement: () => ({ canPlayType: () => "probably" }),
    addEventListener: (type: string, fn: () => void) => {
      if (type === "visibilitychange") visibilityListeners.add(fn);
    },
    removeEventListener: (type: string, fn: () => void) => {
      if (type === "visibilitychange") visibilityListeners.delete(fn);
    },
  };
  g.document = fakeDoc;
  const setHidden = (hidden: boolean) => {
    fakeDoc.hidden = hidden;
    for (const fn of [...visibilityListeners]) fn();
  };
  Object.defineProperty(globalThis, "navigator", {
    value: {
      userActivation: { hasBeenActive: true },
      userAgent: "Mozilla/5.0 Chrome/124.0 Safari/537.36",
    },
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
  const videoEl = () => renderer.root.findAllByType("video")[0];
  const painted = () => renderer.root.findAllByType("img")
    .filter((i) => String(i.props.src).includes("pair-holmes.webp"));
  return { renderer, button, clipDiv, update, setHidden, videoEl, painted };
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

  it("painted flip mid-clip stops it and releases the voice claim", async () => {
    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const claim: { releases?: number } = {};
    const { deps } = fakeClipDeps({ soundOn: true }, claim);
    const base = { deps, moment: "question", playKey: "cure-flip-1" };
    const s = await mountClip(base, video);
    assert.equal(video.muted, false, "audible before flip");
    await s.update({ ...base, forcePainted: true });
    assert.ok(video.pauseCalls >= 1, "clip paused on flip");
    assert.ok((claim.releases ?? 0) >= 1, "voice claim released");
    assert.equal(s.clipDiv()?.props["data-playing"], "false");
    await act(async () => { s.renderer.unmount(); });
  });

  it("hidden tab stops the clip and releases the claim, no resume", async () => {
    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const claim: { releases?: number } = {};
    const { deps } = fakeClipDeps({ soundOn: true }, claim);
    const s = await mountClip(
      { deps, moment: "question", playKey: "cure-hidden-1" }, video,
    );
    assert.equal(video.playCalls, 1);
    await act(async () => { s.setHidden(true); });
    assert.ok(video.pauseCalls >= 1, "paused when hidden");
    assert.ok((claim.releases ?? 0) >= 1, "claim released");
    assert.equal(s.clipDiv()?.props["data-playing"], "false");
    await act(async () => { s.setHidden(false); });
    assert.equal(video.playCalls, 1, "no auto-resume on return");
    await act(async () => { s.renderer.unmount(); });
  });

  it("one voice: denied claim stays muted; claim stop halts the clip", async () => {
    pairClipResetAutoPlayedForTest();
    const deniedVideo = new FakeVideo();
    const denied = fakeClipDeps({ soundOn: true }, { grant: false });
    const s1 = await mountClip(
      { deps: denied.deps, moment: "question", playKey: "cure-voice-1" },
      deniedVideo,
    );
    assert.equal(deniedVideo.muted, true, "denied claim never unmutes");
    await act(async () => { s1.renderer.unmount(); });

    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const claim: { releases?: number; stop?: (() => void) | null } = {};
    const { deps } = fakeClipDeps({ soundOn: true }, claim);
    const s2 = await mountClip(
      { deps, moment: "question", playKey: "cure-voice-2" }, video,
    );
    assert.equal(video.muted, false);
    await act(async () => { claim.stop?.(); });
    assert.ok(video.pauseCalls >= 1, "another voice stops this clip");
    assert.equal(s2.clipDiv()?.props["data-playing"], "false");
    await act(async () => { s2.renderer.unmount(); });
  });

  it("remount with the same beat key does not auto-replay; onEnded fires", async () => {
    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const { deps } = fakeClipDeps({ soundOn: true });
    let ended = 0;
    const props = {
      deps, moment: "open", playKey: "cure-remount-1",
      onEnded: () => { ended += 1; },
    };
    const s1 = await mountClip(props, video);
    assert.equal(video.playCalls, 1);
    await act(async () => { s1.videoEl().props.onEnded(); });
    assert.equal(ended, 1, "host notified at natural end");
    await act(async () => { s1.renderer.unmount(); });
    const s2 = await mountClip(props, video);
    assert.equal(video.playCalls, 1, "re-expand does not replay");
    await act(async () => { s2.renderer.unmount(); });
  });
});

describe("pair clip onStopped (greet beat advance)", () => {
  it("fires on Stop tap, clip error, and hidden tab", async () => {
    const { deps } = fakeClipDeps({ soundOn: false });
    let stopped = 0;
    const onStopped = () => { stopped += 1; };

    const v1 = new FakeVideo();
    const s1 = await mountClip(
      { deps, moment: "open", playKey: "cure-stopped-1", onStopped }, v1,
    );
    await act(async () => { s1.button().props.onClick(); }); // Stop
    assert.equal(stopped, 1, "Stop tap notifies");
    await act(async () => { s1.renderer.unmount(); });

    const v2 = new FakeVideo();
    const s2 = await mountClip(
      { deps, moment: "open", playKey: "cure-stopped-2", onStopped }, v2,
    );
    await act(async () => { s2.videoEl().props.onError(); });
    assert.equal(stopped, 2, "clip error notifies");
    await act(async () => { s2.renderer.unmount(); });

    const v3 = new FakeVideo();
    const s3 = await mountClip(
      { deps, moment: "open", playKey: "cure-stopped-3", onStopped }, v3,
    );
    await act(async () => { s3.setHidden(true); });
    assert.equal(stopped, 3, "hidden tab notifies");
    await act(async () => { s3.renderer.unmount(); });
  });
});

describe("pair clip rock cure (remount / muted / film resume)", () => {
  it("remount same beat shows painted pair until Hear, never empty box", async () => {
    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const { deps } = fakeClipDeps({ soundOn: true });
    const props = { deps, moment: "question", playKey: "rock-remount-1" };
    const s1 = await mountClip(props, video);
    assert.equal(video.playCalls, 1);
    await act(async () => { s1.renderer.unmount(); });
    const s2 = await mountClip(props, video);
    assert.equal(video.playCalls, 1, "no auto-replay on remount");
    assert.equal(s2.painted().length, 1, "painted pair shown, not blank video");
    assert.equal(s2.videoEl(), undefined, "no empty preload=none video");
    await act(async () => { s2.button().props.onClick(); }); // Hear it
    assert.equal(video.playCalls, 2, "Hear plays the clip");
    assert.equal(video.muted, false, "Hear is audible");
    assert.equal(s2.painted().length, 0, "clip replaces painted pair");
    await act(async () => { s2.renderer.unmount(); });
  });

  it("muted mount never starts, shows painted, unmute plays beat once", async () => {
    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const { deps } = fakeClipDeps({ soundOn: true });
    let stopped = 0;
    const base = {
      deps, moment: "open", playKey: "rock-muted-1",
      onStopped: () => { stopped += 1; },
    };
    const s = await mountClip({ ...base, muted: true }, video);
    assert.equal(video.playCalls, 0, "muted mount does not start clip");
    assert.equal(s.painted().length, 1, "painted pair while muted");
    assert.equal(s.videoEl(), undefined);
    assert.equal(stopped, 1, "greet beat advances once, not stranded");
    assert.equal(s.button().props.children, "Muted");
    await s.update({ ...base, muted: false });
    assert.equal(video.playCalls, 1, "unmute plays the unclaimed beat");
    assert.equal(video.muted, false, "unmuted beat audible");
    await act(async () => { s.renderer.unmount(); });
  });

  it("film pause/resume keeps audible sound (no second dedup)", async () => {
    pairClipResetAutoPlayedForTest();
    const video = new FakeVideo();
    const { deps } = fakeClipDeps({ soundOn: true });
    const base = { deps, moment: "correct", playKey: "rock-film-1" };
    const s = await mountClip(base, video);
    assert.equal(video.playCalls, 1);
    assert.equal(video.muted, false, "audible start");
    await s.update({ ...base, deferred: true });
    await s.update({ ...base, deferred: false });
    assert.equal(video.playCalls, 2, "resumed after film");
    assert.equal(video.muted, false, "resume stays audible");
    await act(async () => { s.renderer.unmount(); });
  });
});
