import { __resetDetectiveManifestCache } from "../../../../tests/harness/module-seams.ts";
import assert from "node:assert/strict";
import test from "node:test";

import {
  createDetectiveSpeech,
  isEndingRef,
  loadDetectiveManifest,
  loadDetectiveManifestFor,
  resolveDetectiveClip,
  type DetectiveManifest,
  type DetectiveSpeechOptions,
  type DetectiveSpeaker,
} from "./detective-audio.ts";
import type { SpeakRef } from "./detective-state.ts";
import {
  setVoiceFactory,
  stopAllVoices,
} from "../../audio/voice-channel.ts";
import { createVoice } from "../../../platform/audio/browser-voice.ts";
import { createFakeVoicePort } from "../../../platform/audio/fake-voice.ts";

const MANIFEST: DetectiveManifest = {
  v: 1,
  voices: { holmes: "avocado_v2:atlas", watson: "avocado_v2:pb1_music_02" },
  fixed: {
    "ack-1": { file: "fixed/ack-1.mp3", voice: "avocado_v2:atlas" },
    suspicion: { file: "fixed/suspicion.mp3", voice: "avocado_v2:atlas" },
    "debrief-frame": { file: "fixed/debrief-frame.mp3", voice: "avocado_v2:atlas" },
    "debrief-close": { file: "fixed/debrief-close.mp3", voice: "avocado_v2:atlas" },
  },
  cases: {
    "387": {
      clues: [
        { file: "case-387/clue-1.mp3", voice: "avocado_v2:pb1_music_02" },
        { file: "case-387/clue-2.mp3", voice: "avocado_v2:pb1_music_02" },
        null,
        null,
        null,
      ],
      answer: { file: "case-387/answer.mp3", voice: "avocado_v2:atlas" },
    },
  },
  names: {
    "323786": { file: "names/323786.mp3", voice: "avocado_v2:atlas" },
  },
};

const BASE = "/";
function resolve(ref: SpeakRef, caseIndex = 387) {
  return resolveDetectiveClip(MANIFEST, ref, caseIndex, BASE);
}

test("resolve: clue refs are 1-based Watson reads under audio/detective", () => {
  assert.deepEqual(resolve({ kind: "clue", clueIndex: 1 }), {
    url: "/audio/detective/case-387/clue-1.mp3",
    who: "watson",
  });
  assert.deepEqual(resolve({ kind: "clue", clueIndex: 2 }), {
    url: "/audio/detective/case-387/clue-2.mp3",
    who: "watson",
  });
});

test("resolve: fixed, answer, name (geonames: prefix stripped), debrief", () => {
  assert.deepEqual(resolve({ kind: "fixed", id: "ack-1" }), {
    url: "/audio/detective/fixed/ack-1.mp3",
    who: "holmes",
  });
  assert.deepEqual(resolve({ kind: "answer" }), {
    url: "/audio/detective/case-387/answer.mp3",
    who: "holmes",
  });
  assert.deepEqual(resolve({ kind: "name", placeId: "geonames:323786" }), {
    url: "/audio/detective/names/323786.mp3",
    who: "holmes",
  });
  assert.deepEqual(resolve({ kind: "name", placeId: "323786" }), {
    url: "/audio/detective/names/323786.mp3",
    who: "holmes",
  });
  assert.deepEqual(resolve({ kind: "debrief" }), {
    url: "/audio/detective/fixed/debrief-frame.mp3",
    who: "holmes",
  });
});

test("resolve: entry presence is coverage — missing entries resolve null", () => {
  assert.equal(resolve({ kind: "clue", clueIndex: 3 }), null); // null slot
  assert.equal(resolve({ kind: "clue", clueIndex: 1 }, 0), null); // unknown case
  assert.equal(resolve({ kind: "fixed", id: "ask-next" }), null); // not rendered
  assert.equal(resolve({ kind: "name", placeId: "geonames:1" }), null);
  assert.equal(resolveDetectiveClip(null, { kind: "fixed", id: "ack-1" }, 387, BASE), null);
});

/* ------------------------------------------------------------------ */
/* Queue behaviour, via the injected play function                     */
/* ------------------------------------------------------------------ */

const tick = () => new Promise((r) => setTimeout(r, 5));

function harness(overrides: {
  playClip?: (clip: { url: string; who: DetectiveSpeaker }) => Promise<void>;
  isSoundOn?: () => boolean;
  canAutoPlay?: () => boolean;
} = {}) {
  const played: string[] = [];
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    loadManifest: async () => MANIFEST,
    playClip:
      overrides.playClip ??
      (async (clip) => {
        played.push(clip.url);
      }),
    isSoundOn: overrides.isSoundOn ?? (() => true),
    canAutoPlay: overrides.canAutoPlay ?? (() => true),
    onSpeakingChange: (who) => speaking.push(who),
  });
  return { player, played, speaking };
}

test("queue: refs play strictly in enqueue order; speaking tracks each voice, then drains null", async () => {
  const { player, played, speaking } = harness();
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  player.enqueue({ kind: "name", placeId: "geonames:323786" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
    "/audio/detective/names/323786.mp3",
    "/audio/detective/fixed/suspicion.mp3",
  ]);
  assert.deepEqual(speaking, ["watson", "holmes", "holmes", "holmes", null]);
  player.dispose();
});

test("queue: a rejecting clip is skipped — the queue never stalls", async () => {
  const played: string[] = [];
  const { player, speaking } = harness({
    playClip: async (clip) => {
      if (clip.url.includes("ack-1")) throw new Error("codec boom");
      played.push(clip.url);
    },
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/suspicion.mp3",
  ]);
  assert.equal(speaking[speaking.length - 1], null);
  player.dispose();
});

test("queue: uncovered refs skip silently and the drain still fires", async () => {
  const { player, played, speaking } = harness();
  player.enqueue({ kind: "fixed", id: "ask-next" }); // not in manifest
  player.enqueue({ kind: "clue", clueIndex: 2 });
  await tick();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-2.mp3"]);
  assert.deepEqual(speaking, ["watson", null]);
  player.dispose();
});

test("queue: sound off at play time drops items (no plays) but still drains", async () => {
  const { player, played, speaking } = harness({ isSoundOn: () => false });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual(played, []);
  assert.deepEqual(speaking, [null]); // drain only — ladder advances muted
  player.dispose();
});

test("queue: read-aloud veto (canAutoPlay false) drops items and drains", async () => {
  const { player, played, speaking } = harness({ canAutoPlay: () => false });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual(played, []);
  assert.deepEqual(speaking, [null]);
  player.dispose();
});

test("queue: manifest load failure degrades to silent coverage", async () => {
  const played: string[] = [];
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    loadManifest: async () => null,
    playClip: async (clip) => {
      played.push(clip.url);
    },
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: (who) => speaking.push(who),
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual(played, []);
  assert.deepEqual(speaking, [null]);
  player.dispose();
});

test("stopAll: clears the pending queue; later items never play", async () => {
  const played: string[] = [];
  let releaseFirst: (() => void) | null = null;
  const { player, speaking } = harness({
    playClip: (clip) => {
      played.push(clip.url);
      if (played.length === 1) {
        return new Promise<void>((r) => {
          releaseFirst = r;
        });
      }
      return Promise.resolve();
    },
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  await tick();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]);
  player.stopAll();
  releaseFirst!();
  await tick();
  // The two queued items were dropped by stopAll, not played late.
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]);
  assert.equal(speaking[speaking.length - 1], null);
  player.dispose();
});

test("setCaseIndex rebinds clue/answer resolution", async () => {
  const { player, played } = harness();
  player.setCaseIndex(0); // case 0 has no manifest entry
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual(played, []);
  player.setCaseIndex(387);
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]);
  player.dispose();
});

/* ------------------------------------------------------------------ */
/* U7 — uncovered pick at player level + the real manifest's shape     */
/* ------------------------------------------------------------------ */

test("U7 queue: an uncovered name plays suspicion only — no stall, no error, one drain", async () => {
  const { player, played, speaking } = harness();
  // geonames:424242 has NO entry in the manifest — the name goes silent
  // and the queue moves straight to the suspicion line.
  player.enqueue({ kind: "name", placeId: "geonames:424242" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  await tick();
  assert.deepEqual(played, ["/audio/detective/fixed/suspicion.mp3"]);
  assert.equal(speaking[speaking.length - 1], null); // drained exactly once at the end
  player.dispose();
});

test("U7 manifest (real, on disk): exactly ONE suspicion asset; names present 1,460 of 1,548 planned", async () => {
  const { readFileSync } = await import("node:fs");
  const url = new URL(
    "../../../../public/audio/detective/manifest.json",
    import.meta.url,
  );
  const real = JSON.parse(readFileSync(url, "utf8")) as DetectiveManifest;
  // One suspicion line in the whole fixed table — a second entry would
  // be a second voice for the same beat, and a leak surface.
  const suspicionKeys = Object.keys(real.fixed).filter((k) =>
    k.includes("suspicion"),
  );
  assert.deepEqual(suspicionKeys, ["suspicion"]);
  assert.equal(real.fixed["suspicion"]!.file, "fixed/suspicion.mp3");
  // Coverage reality (BRANCH_STATUS, U7): 1,460 name reads rendered of
  // the 1,548 planned (88 backend-refused) — the missing 88 fall back to
  // suspicion-only by design (entry presence is the rule).
  assert.equal(Object.keys(real.names).length, 1460);
  // A covered pick resolves; an uncovered one resolves null (silent).
  assert.deepEqual(
    resolveDetectiveClip(real, { kind: "name", placeId: "geonames:5506956" }, 137, BASE),
    { url: "/audio/detective/names/5506956.mp3", who: "holmes" },
  );
  assert.equal(
    resolveDetectiveClip(real, { kind: "name", placeId: "geonames:424242" }, 137, BASE),
    null,
  );
  assert.deepEqual(
    resolveDetectiveClip(real, { kind: "fixed", id: "suspicion" }, 137, BASE),
    { url: "/audio/detective/fixed/suspicion.mp3", who: "holmes" },
  );
});

test("U8 debrief at player level: a missing answer-name entry (the Tallinn case) leaves frame → close, coherent", async () => {
  const { player, played, speaking } = harness();
  // The machine's DEBRIEF sequence for an answer whose placeId has NO
  // names entry in the manifest: the name ref resolves null and is
  // skipped silently — frame and close still play, in order, and the
  // queue drains (the ladder never stalls on a debrief).
  player.enqueue({ kind: "fixed", id: "debrief-frame" });
  player.enqueue({ kind: "name", placeId: "geonames:588409" }); // absent from this manifest
  player.enqueue({ kind: "fixed", id: "debrief-close" });
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/fixed/debrief-frame.mp3",
    "/audio/detective/fixed/debrief-close.mp3",
  ]);
  assert.equal(speaking[speaking.length - 1], null);
  player.dispose();
});

/* ------------------------------------------------------------------ */
/* U9 — speech modes: tap-mode hold + replay, off mode                 */
/* ------------------------------------------------------------------ */

function modeHarness(
  mode: "auto" | "tap" | "off",
  overrides: {
    isSoundOn?: () => boolean;
    canAutoPlay?: () => boolean;
  } = {},
) {
  const played: string[] = [];
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    speechMode: mode,
    loadManifest: async () => MANIFEST,
    playClip: async (clip) => {
      played.push(clip.url);
    },
    isSoundOn: overrides.isSoundOn ?? (() => true),
    canAutoPlay: overrides.canAutoPlay ?? (() => true),
    onSpeakingChange: (who) => speaking.push(who),
  });
  return { player, played, speaking };
}

test("U9 tap mode: a skipped clue does not drain — the chain is held until Listen", async () => {
  const { player, played, speaking } = modeHarness("tap");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual(played, []); // nothing auto-plays
  assert.deepEqual(speaking, []); // no drain — the ladder stays on this card
  assert.deepEqual(player.heldRefs(), [
    { kind: "clue", clueIndex: 1 },
    { kind: "fixed", id: "ack-1" },
  ]);
  player.dispose();
});

test("U9 tap mode: selection / ask-next / instruction refs are NOT held", async () => {
  const { player } = modeHarness("tap");
  player.enqueue({ kind: "clue", clueIndex: 2 });
  player.enqueue({ kind: "name", placeId: "geonames:323786" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.enqueue({ kind: "fixed", id: "ask-next" });
  player.enqueue({ kind: "fixed", id: "instructions-holmes" });
  await tick();
  assert.deepEqual(player.heldRefs(), [{ kind: "clue", clueIndex: 2 }]);
  player.dispose();
});

test("U9 tap mode: a new clue replaces the held chain", async () => {
  const { player } = modeHarness("tap");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  player.enqueue({ kind: "clue", clueIndex: 2 });
  await tick();
  assert.deepEqual(player.heldRefs(), [{ kind: "clue", clueIndex: 2 }]);
  player.dispose();
});

test("U9 playHeldSequence: plays the held chain for real, in order, then drains", async () => {
  const { player, played, speaking } = modeHarness("tap");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual(played, []);
  await player.playHeldSequence();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  assert.equal(speaking[speaking.length - 1], null);
  player.dispose();
});

test("U9 playHeldSequence: the autoplay veto does NOT block a tap, the sound gate DOES", async () => {
  // canAutoPlay false (pref "never") — a tap still plays.
  const vetoed = modeHarness("tap", { canAutoPlay: () => false });
  vetoed.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  await vetoed.player.playHeldSequence();
  assert.deepEqual(vetoed.played, ["/audio/detective/case-387/clue-1.mp3"]);
  vetoed.player.dispose();
  // Sound off at play time — silence.
  let sound = true;
  const muted = modeHarness("tap", { isSoundOn: () => sound });
  muted.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  sound = false;
  await muted.player.playHeldSequence();
  assert.deepEqual(muted.played, []);
  muted.player.dispose();
});

test("U9 off mode: items resolve skipped, nothing is held, replay is a no-op", async () => {
  const { player, played, speaking } = modeHarness("off");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual(played, []);
  assert.deepEqual(speaking, [null]); // drain — the ladder never stalls
  assert.deepEqual(player.heldRefs(), []);
  await player.playHeldSequence();
  assert.deepEqual(played, []);
  player.dispose();
});

test("U9 setSpeechMode: leaving tap for off drops the hold (Unit A: auto retains — see below)", async () => {
  const { player, played } = modeHarness("tap");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.equal(player.heldRefs().length, 1);
  player.setSpeechMode("off");
  assert.deepEqual(player.heldRefs(), []);
  assert.equal(player.getSpeechMode(), "off");
  player.setSpeechMode("auto");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]); // auto behaviour restored
  // Unit A supersedes this test's title claim: auto mode DOES retain
  // the chain now (the assertion below was [] before Unit A) — the
  // mode-switch behaviour this test was written for (off drops the
  // hold, auto plays again) is unchanged.
  assert.deepEqual(player.heldRefs(), [{ kind: "clue", clueIndex: 1 }]);
  player.dispose();
});

/* ------------------------------------------------------------------ */
/* Cure 3 — tap mode: the guess read is gesture-initiated speech.      */
/* The host arms the player around its guessConfirmed dispatch; the    */
/* refs enqueued inside the window are the guess read (name +          */
/* suspicion) and must PLAY in tap mode — before the cure they         */
/* resolved as skipped like ambient speech, so a confirmed guess in    */
/* the owner's tap-mode configuration landed in silence.               */
/* ------------------------------------------------------------------ */

test("cure 3 tap mode: an armed guess read (name + suspicion) plays for real, in order, and drains once", async () => {
  const { player, played, speaking } = modeHarness("tap");
  // Unarmed, the shipped tap rule stands: suspicion resolves skipped.
  player.enqueue({ kind: "fixed", id: "suspicion" });
  await tick();
  assert.deepEqual(played, []);
  // Armed (the host's guessConfirmed window): the whole burst plays.
  player.armGuessRead();
  player.enqueue({ kind: "name", placeId: "geonames:323786" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.disarmGuessRead();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/names/323786.mp3",
    "/audio/detective/fixed/suspicion.mp3",
  ]);
  // Disarmed again: ambient refs are skipped as before.
  player.enqueue({ kind: "fixed", id: "suspicion" });
  await tick();
  assert.equal(played.length, 2);
  // The ladder is never left with a stuck speaker: the last
  // speaking change is a drain.
  assert.equal(speaking[speaking.length - 1], null);
  player.dispose();
});

test("cure 3 tap mode: the sound gate still silences an armed guess read", async () => {
  const { player, played } = modeHarness("tap", {
    isSoundOn: () => false,
  });
  player.armGuessRead();
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.disarmGuessRead();
  await tick();
  assert.deepEqual(played, []); // gesture-initiated ≠ ungated
  player.dispose();
});

test("cure 3 tap mode: a pick read never splices out a queued guess read", async () => {
  // A slow first clip keeps the queue occupied: the guess read waits
  // unstarted behind it while a NEW pick read arrives. The selection
  // path's latest-wins splice may only remove a queued SELECTION
  // item — the spent guess's suspicion must survive and play.
  const played: string[] = [];
  let releaseFirst: () => void = () => {};
  const firstGate = new Promise<void>((r) => {
    releaseFirst = r;
  });
  let first = true;
  const player = createDetectiveSpeech({
    caseIndex: 387,
    speechMode: "tap",
    loadManifest: async () => MANIFEST,
    playClip: async (clip) => {
      played.push(clip.url);
      if (first) {
        first = false;
        await firstGate;
      }
    },
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: () => {},
  });
  player.enqueue({ kind: "name", placeId: "geonames:323786", selection: true });
  await tick(); // the pick read is now playing (blocked on the gate)
  player.armGuessRead();
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.disarmGuessRead();
  // A second pick lands while suspicion is still queued.
  player.enqueue({ kind: "name", placeId: "geonames:323786", selection: true });
  releaseFirst();
  await tick();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/names/323786.mp3", // the first pick read
    "/audio/detective/fixed/suspicion.mp3", // the guess read — NOT spliced
    "/audio/detective/names/323786.mp3", // the second pick read
  ]);
  player.dispose();
});

test("cure 3 auto mode: arming changes nothing — the guess read plays as shipped", async () => {
  const { player, played } = modeHarness("auto");
  player.armGuessRead();
  player.enqueue({ kind: "name", placeId: "geonames:323786" });
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.disarmGuessRead();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/names/323786.mp3",
    "/audio/detective/fixed/suspicion.mp3",
  ]);
  player.dispose();
});

/* ------------------------------------------------------------------ */
/* Unit A — tap-Watson replay: retention + replay in auto mode         */
/* ------------------------------------------------------------------ */

test("Unit A auto mode: the clue chain is retained while it plays", async () => {
  const { player, played } = modeHarness("auto");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  assert.deepEqual(player.heldRefs(), [
    { kind: "clue", clueIndex: 1 },
    { kind: "fixed", id: "ack-1" },
  ]);
  player.dispose();
});

test("Unit A auto mode: replay after the chain drained plays it again, in order", async () => {
  const { player, played, speaking } = modeHarness("auto");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  await player.playHeldSequence();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  assert.equal(speaking[speaking.length - 1], null);
  player.dispose();
});

test("Unit A auto mode: an autoplay-vetoed chain is still retained, and a tap replays it", async () => {
  const { player, played } = modeHarness("auto", { canAutoPlay: () => false });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual(played, []); // the veto still drops auto playback
  assert.deepEqual(player.heldRefs(), [
    { kind: "clue", clueIndex: 1 },
    { kind: "fixed", id: "ack-1" },
  ]);
  await player.playHeldSequence(); // a tap is explicit — the veto does not govern it
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  player.dispose();
});

test("Unit A auto mode: replay mid-play restarts the held sequence from item 1", async () => {
  const played: string[] = [];
  const speaking: Array<DetectiveSpeaker | null> = [];
  let calls = 0;
  let releaseFirst: (() => void) | null = null;
  const player = createDetectiveSpeech({
    caseIndex: 387,
    speechMode: "auto",
    loadManifest: async () => MANIFEST,
    playClip: (clip) => {
      calls += 1;
      played.push(clip.url);
      if (calls === 1) {
        return new Promise<void>((r) => {
          releaseFirst = r;
        });
      }
      return Promise.resolve();
    },
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: (who) => speaking.push(who),
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  // The first clip is in flight; the FULL chain is already held
  // (retention is at enqueue time, not play time).
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]);
  assert.deepEqual(player.heldRefs(), [
    { kind: "clue", clueIndex: 1 },
    { kind: "fixed", id: "ack-1" },
  ]);
  const replay = player.playHeldSequence();
  await tick();
  // Restarted from item 1: clue again, then the ack — the interrupted
  // queue's pending ack never plays a second time.
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  releaseFirst!();
  await replay;
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  // Exactly one drain, from the replay — the interrupted queue's drain
  // is suppressed, so the ladder advances once, not twice.
  assert.deepEqual(speaking, ["watson", "watson", "holmes", null]);
  player.dispose();
});

test("Unit A: a second replay tap during a replay restarts it from item 1", async () => {
  const played: string[] = [];
  let calls = 0;
  let releaseFirst: (() => void) | null = null;
  const player = createDetectiveSpeech({
    caseIndex: 387,
    speechMode: "tap",
    loadManifest: async () => MANIFEST,
    playClip: (clip) => {
      calls += 1;
      played.push(clip.url);
      if (calls === 1) {
        return new Promise<void>((r) => {
          releaseFirst = r;
        });
      }
      return Promise.resolve();
    },
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: () => {},
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  const first = player.playHeldSequence();
  await tick();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]); // first replay in flight
  const second = player.playHeldSequence();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  releaseFirst!();
  await Promise.all([first, second]);
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  player.dispose();
});

test("Unit A setSpeechMode: auto ↔ tap keeps the hold; entering off drops it", async () => {
  const { player } = modeHarness("auto");
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.equal(player.heldRefs().length, 1);
  player.setSpeechMode("tap");
  assert.equal(player.heldRefs().length, 1);
  player.setSpeechMode("auto");
  assert.equal(player.heldRefs().length, 1);
  player.setSpeechMode("off");
  assert.deepEqual(player.heldRefs(), []);
  player.dispose();
});

test("Unit A auto mode: sound off at replay time still drops the replay", async () => {
  let sound = true;
  const { player, played } = modeHarness("auto", { isSoundOn: () => sound });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]);
  sound = false;
  await player.playHeldSequence();
  assert.deepEqual(played, ["/audio/detective/case-387/clue-1.mp3"]); // unchanged — silence
  player.dispose();
});

/* ------------------------------------------------------------------ */
/* Gesture-wait resurrection (cure, panel round 1): the DEFAULT clip  */
/* player parks in waitForGesture() before its Audio element exists. */
/* The cure registers the stop handle BEFORE the wait, so a stopAll  */
/* in that window (a mute, a case change) settles the parked clip    */
/* exactly like a playing one, and the sound gate is re-checked at   */
/* wake. These tests drive the real default player with a stubbed    */
/* window/Audio and the real voice factory registered, so the        */
/* default player sounds through the port.                           */
/* ------------------------------------------------------------------ */

function stubBrowserAudio(playedUrls: string[]): () => void {
  const listeners = new Map<string, () => void>();
  class FakeAudio {
    private handlers = new Map<string, () => void>();
    url: string;
    constructor(url: string) {
      this.url = url;
    }
    addEventListener(type: string, fn: () => void) {
      this.handlers.set(type, fn);
    }
    play() {
      playedUrls.push(this.url);
      // Finish on the next microtask, like a very short clip.
      queueMicrotask(() => this.handlers.get("ended")?.());
      return Promise.resolve();
    }
    pause() {}
  }
  const g = globalThis as Record<string, unknown>;
  g.window = {
    addEventListener: (type: string, fn: () => void) => {
      listeners.set(type, fn);
    },
    removeEventListener: (type: string) => {
      listeners.delete(type);
    },
  };
  g.Audio = FakeAudio;
  // The default player sounds through the registered voice factory;
  // the factory's element is this stub (the port's default).
  setVoiceFactory(createVoice);
  return () => {
    // Fire the parked first-gesture listener, if one is armed.
    listeners.get("pointerdown")?.();
  };
}

function unplugBrowserAudio(): void {
  const g = globalThis as Record<string, unknown>;
  delete g.window;
  delete g.Audio;
  setVoiceFactory(undefined);
  stopAllVoices();
}

test("gesture wait: a stopAll during the wait keeps the parked clip silent when the gesture lands", async () => {
  const playedUrls: string[] = [];
  const fireGesture = stubBrowserAudio(playedUrls);
  try {
    const player = createDetectiveSpeech({
      caseIndex: 387,
      loadManifest: async () => MANIFEST,
      isSoundOn: () => true,
      canAutoPlay: () => true,
    });
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    await tick();
    // The clip is parked in waitForGesture (no Audio exists yet).
    assert.deepEqual(playedUrls, []);
    // The mute path: stopAll lands while the clip is parked — then
    // the gesture lands with sound reading on again (the keyboard
    // mute/unmute cycle from the panel). The parked clip must stay
    // silent: stopAll settled it through the pre-registered stopper.
    player.stopAll();
    fireGesture();
    await tick();
    await tick();
    assert.deepEqual(playedUrls, []);
    player.dispose();
  } finally {
    unplugBrowserAudio();
  }
});

test("gesture wait: with no stop, the parked clip plays when the gesture lands", async () => {
  const playedUrls: string[] = [];
  const fireGesture = stubBrowserAudio(playedUrls);
  try {
    const player = createDetectiveSpeech({
      caseIndex: 387,
      loadManifest: async () => MANIFEST,
      isSoundOn: () => true,
      canAutoPlay: () => true,
    });
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    await tick();
    assert.deepEqual(playedUrls, []);
    fireGesture();
    await tick();
    await tick();
    assert.deepEqual(playedUrls, ["/audio/detective/case-387/clue-1.mp3"]);
    player.dispose();
  } finally {
    unplugBrowserAudio();
  }
});

test("gesture wait: a sound gate closed at wake (no stopAll) keeps the parked clip silent", async () => {
  const playedUrls: string[] = [];
  const fireGesture = stubBrowserAudio(playedUrls);
  let soundOn = true;
  try {
    const player = createDetectiveSpeech({
      caseIndex: 387,
      loadManifest: async () => MANIFEST,
      isSoundOn: () => soundOn,
      canAutoPlay: () => true,
    });
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    await tick();
    assert.deepEqual(playedUrls, []);
    // The gate closes while parked, without a stopAll reaching the
    // player — the wake-time gate re-check must still hold the clip.
    soundOn = false;
    fireGesture();
    await tick();
    await tick();
    assert.deepEqual(playedUrls, []);
    player.dispose();
  } finally {
    unplugBrowserAudio();
  }
});

/* ------------------------------------------------------------------ */
/* Owner fixes, 2026-11-10                                             */
/* ------------------------------------------------------------------ */

test("stopAll then an immediate enqueue: the new line still plays (no stranded queue)", async () => {
  const played: string[] = [];
  let releaseFirst: (() => void) | null = null;
  const { player } = harness({
    playClip: (clip) => {
      played.push(clip.url);
      if (played.length === 1) {
        return new Promise<void>((r) => {
          releaseFirst = r;
        });
      }
      return Promise.resolve();
    },
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  // A pin lands mid-read: stop, then the pick's lines queue at once
  // (the old loop still holds `processing` at this instant).
  player.stopAll();
  player.enqueue({ kind: "fixed", id: "suspicion" });
  releaseFirst!();
  await tick();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/suspicion.mp3",
  ]);
  player.dispose();
});

test("tap mode: ending lines play for real (they follow the kid's confirm tap)", async () => {
  const { player, played } = harness();
  player.setSpeechMode("tap");
  player.enqueue({ kind: "clue", clueIndex: 1 }); // held, not played
  player.enqueue({ kind: "fixed", id: "debrief-frame" });
  player.enqueue({ kind: "fixed", id: "debrief-close" });
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/fixed/debrief-frame.mp3",
    "/audio/detective/fixed/debrief-close.mp3",
  ]);
  player.dispose();
});

test("isEndingRef: win/debrief/answer/truce and the debrief name; never clues, acks or pick reads", () => {
  assert.equal(isEndingRef({ kind: "fixed", id: "win-holmes" }), true);
  assert.equal(isEndingRef({ kind: "fixed", id: "truce-watson" }), true);
  assert.equal(isEndingRef({ kind: "answer" }), true);
  assert.equal(isEndingRef({ kind: "name", placeId: "geonames:1" }), true);
  assert.equal(isEndingRef({ kind: "name", placeId: "geonames:1", selection: true }), false);
  assert.equal(isEndingRef({ kind: "clue", clueIndex: 2 }), false);
  assert.equal(isEndingRef({ kind: "fixed", id: "ack-3" }), false);
});

/* ------------------------------------------------------------------ */
/* One voice at a time (the owner's rule: "if one speak the other      */
/* needs to shut up")                                                  */
/* ------------------------------------------------------------------ */

/** A fake clip player that stays "open" until it is aborted or the test
 * finishes it by hand, and records every start and stop. `open` is the
 * set of clips sounding right now — it must never hold two. */
function openClipHarness() {
  const log: string[] = [];
  const open = new Set<string>();
  let maxOpen = 0;
  const finishers = new Map<string, () => void>();
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    loadManifest: async () => MANIFEST,
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: (who) => speaking.push(who),
    playClip: (clip, signal) =>
      new Promise<void>((resolveClip) => {
        const name = clip.url.split("/").pop()!;
        open.add(name);
        maxOpen = Math.max(maxOpen, open.size);
        log.push(`start ${name}`);
        const end = (why: string) => {
          if (!open.delete(name)) return;
          log.push(`${why} ${name}`);
          resolveClip();
        };
        finishers.set(name, () => end("end"));
        signal.addEventListener("abort", () => end("stop"), { once: true });
      }),
  });
  return {
    player,
    log,
    open,
    speaking,
    maxOpen: () => maxOpen,
    finish: (name: string) => finishers.get(name)?.(),
  };
}

test("one voice: a pick while the replay plays Watson stops Watson before Holmes starts", async () => {
  const h = openClipHarness();
  h.player.setSpeechMode("tap");
  h.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  const replay = h.player.playHeldSequence();
  await tick();
  assert.deepEqual([...h.open], ["clue-1.mp3"]);
  h.player.enqueue({ kind: "name", placeId: "geonames:323786", selection: true });
  await tick();
  assert.deepEqual(h.log, [
    "start clue-1.mp3",
    "stop clue-1.mp3",
    "start 323786.mp3",
  ]);
  assert.equal(h.maxOpen(), 1, "never two clips open at once");
  h.finish("323786.mp3");
  await replay;
  await tick();
  assert.deepEqual(h.speaking, ["watson", "holmes", null], "exactly one drain");
  h.player.dispose();
});

test("one voice: a pick while the queue plays Watson stops Watson, then Holmes answers", async () => {
  const h = openClipHarness();
  h.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  assert.deepEqual([...h.open], ["clue-1.mp3"]);
  h.player.enqueue({ kind: "name", placeId: "geonames:323786", selection: true });
  await tick();
  assert.deepEqual(h.log.slice(0, 3), [
    "start clue-1.mp3",
    "stop clue-1.mp3",
    "start 323786.mp3",
  ]);
  assert.equal(h.maxOpen(), 1);
  h.player.dispose();
});

test("one voice: a pick never interrupts Holmes (only Watson is cut)", async () => {
  const h = openClipHarness();
  h.player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  h.player.enqueue({ kind: "name", placeId: "geonames:323786", selection: true });
  await tick();
  assert.deepEqual(h.log, ["start ack-1.mp3"], "Holmes finishes first");
  h.finish("ack-1.mp3");
  await tick();
  assert.deepEqual(h.log.slice(1), ["end ack-1.mp3", "start 323786.mp3"]);
  assert.equal(h.maxOpen(), 1);
  h.player.dispose();
});

test("one voice: a replay while Holmes speaks stops Holmes before Watson starts", async () => {
  const h = openClipHarness();
  h.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  h.finish("clue-1.mp3");
  await tick();
  h.player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  assert.deepEqual([...h.open], ["ack-1.mp3"]);
  const replay = h.player.playHeldSequence();
  await tick();
  assert.deepEqual(h.log.slice(-3), [
    "start ack-1.mp3",
    "stop ack-1.mp3",
    "start clue-1.mp3",
  ]);
  assert.equal(h.maxOpen(), 1);
  h.player.stopAll();
  await replay;
  h.player.dispose();
});

test("one voice: after a replay and then a pick, stopAll stops every open clip", async () => {
  const h = openClipHarness();
  h.player.setSpeechMode("tap");
  h.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  const replay = h.player.playHeldSequence();
  await tick();
  h.player.enqueue({ kind: "name", placeId: "geonames:323786", selection: true });
  await tick();
  assert.deepEqual([...h.open], ["323786.mp3"]);
  h.player.stopAll();
  await replay;
  assert.equal(h.open.size, 0, "nothing is left sounding");
  assert.equal(h.maxOpen(), 1);
  h.player.dispose();
});

test("one voice: a confirmed guess burst cuts Watson and keeps its own order", async () => {
  const h = openClipHarness();
  h.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  h.player.armGuessRead();
  h.player.enqueue({ kind: "name", placeId: "geonames:323786" });
  h.player.enqueue({ kind: "fixed", id: "suspicion" });
  h.player.disarmGuessRead();
  await tick();
  assert.deepEqual(h.log.slice(0, 3), [
    "start clue-1.mp3",
    "stop clue-1.mp3",
    "start 323786.mp3",
  ]);
  h.finish("323786.mp3");
  await tick();
  assert.equal(h.log.at(-1), "start suspicion.mp3");
  assert.equal(h.maxOpen(), 1);
  h.player.dispose();
});

test("one voice: exactly one drain per finished line, none from a superseded loop", async () => {
  const h = openClipHarness();
  h.player.setSpeechMode("tap");
  h.player.enqueue({ kind: "clue", clueIndex: 1 });
  await tick();
  const first = h.player.playHeldSequence();
  await tick();
  const second = h.player.playHeldSequence(); // restart: first is superseded
  await tick();
  h.finish("clue-1.mp3");
  await Promise.all([first, second]);
  await tick();
  assert.equal(h.speaking.filter((w) => w === null).length, 1);
  h.player.dispose();
});

/* ------------------------------------------------------------------ */
/* Default clip player through the voice port (ports slice)            */
/* The default player no longer builds its own Audio element: it       */
/* sounds through a voice factory — injected per player, or the       */
/* startup-registered one — and a clip with no factory resolves as     */
/* skipped, never a stall.                                             */
/* ------------------------------------------------------------------ */

function defaultPlayerHarness(overrides: {
  createVoice?: DetectiveSpeechOptions["createVoice"];
} = {}) {
  const { port, handles } = createFakeVoicePort({
    soundEnabled: () => true,
    audible: () => true,
  });
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    loadManifest: async () => MANIFEST,
    createVoice: overrides.createVoice ?? port.createVoice,
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: (who) => speaking.push(who),
  });
  return { player, handles, speaking };
}

test("default clip player: the clip plays through the injected voice factory and drains", async () => {
  const { player, handles, speaking } = defaultPlayerHarness();
  try {
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    assert.equal(handles.length, 1);
    assert.equal(
      handles[0]!.src,
      "/audio/detective/case-387/clue-1.mp3",
    );
    assert.equal(handles[0]!.playCalls, 1);
    handles[0]!.simulateEnded();
    await tick();
    assert.deepEqual(speaking, ["watson", null]);
  } finally {
    player.dispose();
    stopAllVoices();
  }
});

test("default clip player: without an options factory it uses the startup-registered voice factory", async () => {
  const { port, handles } = createFakeVoicePort({
    soundEnabled: () => true,
    audible: () => true,
  });
  setVoiceFactory(port.createVoice);
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    loadManifest: async () => MANIFEST,
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: (who) => speaking.push(who),
  });
  try {
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    assert.equal(handles.length, 1);
    handles[0]!.simulateEnded();
    await tick();
    assert.deepEqual(speaking, ["watson", null]);
  } finally {
    player.dispose();
    setVoiceFactory(undefined);
    stopAllVoices();
  }
});

test("default clip player: with no voice factory the clip resolves as skipped and the queue drains", async () => {
  setVoiceFactory(undefined);
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 387,
    loadManifest: async () => MANIFEST,
    isSoundOn: () => true,
    canAutoPlay: () => true,
    onSpeakingChange: (who) => speaking.push(who),
  });
  try {
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    assert.deepEqual(speaking, ["watson", null]);
  } finally {
    player.dispose();
    stopAllVoices();
  }
});

test("default clip player: stopAll aborts the sounding clip", async () => {
  const { player, handles, speaking } = defaultPlayerHarness();
  try {
    player.enqueue({ kind: "clue", clueIndex: 1 });
    await tick();
    assert.equal(handles.length, 1);
    player.stopAll();
    await tick();
    assert.equal(handles[0]!.stopCalls, 1);
    assert.deepEqual(speaking, ["watson", null]);
  } finally {
    player.dispose();
    stopAllVoices();
  }
});

test("loadDetectiveManifest: an injected fetch supplies the manifest; a failed load degrades to null", async () => {
  const fetchOk = (async () =>
    ({
      ok: true,
      json: async () => MANIFEST,
    }) as unknown as Response) as typeof fetch;
  const fetchDown = (async () => {
    throw new Error("offline");
  }) as typeof fetch;
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifest(fetchOk);
    assert.equal(manifest?.v, 1);
    __resetDetectiveManifestCache();
    assert.equal(await loadDetectiveManifest(fetchDown), null);
  } finally {
    __resetDetectiveManifestCache();
  }
});

/* ------------------------------------------------------------------ */
/* Per-case shards (#377). The monolith stays the fallback.            */
/* ------------------------------------------------------------------ */

const SPLIT_INDEX = {
  v: 1 as const,
  split: 1 as const,
  voices: MANIFEST.voices,
  fixed: MANIFEST.fixed,
};

function scriptedFetch(
  routes: Record<string, { status?: number; body?: unknown }>,
): typeof fetch & { urls: string[] } {
  const urls: string[] = [];
  const fn = (async (input: RequestInfo | URL) => {
    const url = String(input);
    urls.push(url);
    const key = Object.keys(routes).find((k) => url.endsWith(k));
    if (!key) {
      return { ok: false, status: 404, json: async () => null } as Response;
    }
    const status = routes[key]!.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => routes[key]!.body,
    } as Response;
  }) as typeof fetch & { urls: string[] };
  fn.urls = urls;
  return fn;
}

test("loadDetectiveManifestFor: a clue fetches the index and that case, not the monolith", async () => {
  const fetchImpl = scriptedFetch({
    "split/index.json": { body: SPLIT_INDEX },
    "split/cases/387.json": { body: MANIFEST.cases["387"] },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifestFor({ kind: "clue", clueIndex: 1 }, 387, fetchImpl);
    assert.deepEqual(resolveDetectiveClip(manifest, { kind: "clue", clueIndex: 1 }, 387, BASE), {
      url: "/audio/detective/case-387/clue-1.mp3",
      who: "watson",
    });
    assert.deepEqual(
      fetchImpl.urls.map((u) => u.split("/audio/detective/")[1]),
      ["split/index.json", "split/cases/387.json"],
    );
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("loadDetectiveManifestFor: a fixed line fetches only the index", async () => {
  const fetchImpl = scriptedFetch({
    "split/index.json": { body: SPLIT_INDEX },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifestFor({ kind: "fixed", id: "ack-1" }, 387, fetchImpl);
    assert.deepEqual(resolveDetectiveClip(manifest, { kind: "fixed", id: "ack-1" }, 387, BASE), {
      url: "/audio/detective/fixed/ack-1.mp3",
      who: "holmes",
    });
    assert.deepEqual(fetchImpl.urls.map((u) => u.split("/audio/detective/")[1]), ["split/index.json"]);
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("loadDetectiveManifestFor: a name fetches the names file, not the case", async () => {
  const fetchImpl = scriptedFetch({
    "split/index.json": { body: SPLIT_INDEX },
    "split/names.json": { body: MANIFEST.names },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifestFor(
      { kind: "name", placeId: "geonames:323786" },
      387,
      fetchImpl,
    );
    assert.deepEqual(
      resolveDetectiveClip(manifest, { kind: "name", placeId: "geonames:323786" }, 387, BASE),
      { url: "/audio/detective/names/323786.mp3", who: "holmes" },
    );
    assert.deepEqual(
      fetchImpl.urls.map((u) => u.split("/audio/detective/")[1]),
      ["split/index.json", "split/names.json"],
    );
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("loadDetectiveManifestFor: a 404 case is silent and does not fetch the monolith", async () => {
  const fetchImpl = scriptedFetch({
    "split/index.json": { body: SPLIT_INDEX },
    "split/cases/387.json": { status: 404 },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifestFor({ kind: "clue", clueIndex: 1 }, 387, fetchImpl);
    assert.equal(resolveDetectiveClip(manifest, { kind: "clue", clueIndex: 1 }, 387, BASE), null);
    assert.ok(fetchImpl.urls.every((u) => !u.endsWith("manifest.json")));
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("loadDetectiveManifestFor: a missing index falls back to manifest.json", async () => {
  const fetchImpl = scriptedFetch({
    "manifest.json": { body: MANIFEST },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifestFor({ kind: "clue", clueIndex: 1 }, 387, fetchImpl);
    assert.deepEqual(resolveDetectiveClip(manifest, { kind: "clue", clueIndex: 1 }, 387, BASE), {
      url: "/audio/detective/case-387/clue-1.mp3",
      who: "watson",
    });
    assert.ok(fetchImpl.urls.some((u) => u.endsWith("audio/detective/manifest.json")));
    assert.ok(fetchImpl.urls.every((u) => !u.includes("/split/cases/")));
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("loadDetectiveManifestFor: a case shard that errors falls back to the monolith", async () => {
  const fetchImpl = scriptedFetch({
    "split/index.json": { body: SPLIT_INDEX },
    "split/cases/387.json": { status: 500 },
    "manifest.json": { body: MANIFEST },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifestFor({ kind: "clue", clueIndex: 1 }, 387, fetchImpl);
    assert.equal(
      resolveDetectiveClip(manifest, { kind: "answer" }, 387, BASE)?.url,
      "/audio/detective/case-387/answer.mp3",
    );
    assert.ok(fetchImpl.urls.some((u) => u.endsWith("audio/detective/manifest.json")));
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("loadDetectiveManifest: a split index supplies fixed lines and skips the monolith", async () => {
  const fetchImpl = scriptedFetch({
    "split/index.json": { body: SPLIT_INDEX },
  });
  try {
    __resetDetectiveManifestCache();
    const manifest = await loadDetectiveManifest(fetchImpl);
    assert.equal(manifest?.fixed["ack-1"]?.file, "fixed/ack-1.mp3");
    assert.deepEqual(manifest?.cases, {});
    assert.deepEqual(fetchImpl.urls.map((u) => u.split("/audio/detective/")[1]), ["split/index.json"]);
  } finally {
    __resetDetectiveManifestCache();
  }
});

test("backlog: a spent guess drops the queued clue chain — its ack never plays late", async () => {
  const played: string[] = [];
  let releaseFirst: (() => void) | null = null;
  const { player } = harness({
    playClip: (clip) => {
      played.push(clip.url);
      if (played.length === 1) {
        return new Promise<void>((r) => {
          releaseFirst = r;
        });
      }
      return Promise.resolve();
    },
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  player.armGuessRead();
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.disarmGuessRead();
  releaseFirst!();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/suspicion.mp3",
  ]);
  player.dispose();
});

test("backlog: a tapped aside never waits behind queued ambient lines", async () => {
  const played: string[] = [];
  let releaseFirst: (() => void) | null = null;
  const { player } = harness({
    playClip: (clip) => {
      played.push(clip.url);
      if (played.length === 1) {
        return new Promise<void>((r) => {
          releaseFirst = r;
        });
      }
      return Promise.resolve();
    },
  });
  player.enqueue({ kind: "clue", clueIndex: 1 });
  player.enqueue({ kind: "fixed", id: "ack-1" });
  await tick();
  player.enqueueAside({ kind: "fixed", id: "suspicion" }, true);
  releaseFirst!();
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/case-387/clue-1.mp3",
    "/audio/detective/fixed/suspicion.mp3",
    "/audio/detective/fixed/ack-1.mp3",
  ]);
  player.dispose();
});
