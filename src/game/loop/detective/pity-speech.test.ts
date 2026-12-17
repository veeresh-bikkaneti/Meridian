import assert from "node:assert/strict";
import test from "node:test";
import {
  createDetectiveSpeech,
  type DetectiveManifest,
  type DetectiveSpeaker,
} from "./detective-audio.ts";

/**
 * FW-09.11 pity speech: the offer/open lines ride the pair's sequential
 * queue as asides — never over a guess read, never advancing the
 * machine (no drain), silent in tap mode until the bubble is tapped.
 */

const MANIFEST: DetectiveManifest = {
  v: 1,
  voices: { holmes: "h", watson: "w" },
  fixed: {
    "pity-offer-watson": { file: "fixed/pity-offer-watson.mp3", voice: "w" },
    "pity-open-holmes": { file: "fixed/pity-open-holmes.mp3", voice: "h" },
    suspicion: { file: "fixed/suspicion.mp3", voice: "h" },
  },
  cases: {},
  names: {},
};

const tick = () => new Promise((r) => setTimeout(r, 10));

function harness(opts: { canAutoPlay?: boolean } = {}) {
  const played: string[] = [];
  const speaking: Array<DetectiveSpeaker | null> = [];
  const player = createDetectiveSpeech({
    caseIndex: 0,
    loadManifest: async () => MANIFEST,
    playClip: async (clip) => {
      played.push(clip.url);
    },
    isSoundOn: () => true,
    canAutoPlay: () => opts.canAutoPlay ?? true,
    onSpeakingChange: (who) => speaking.push(who),
  });
  return { player, played, speaking };
}

test("aside alone never drains — the machine never hears speechEnded for a pity line", async () => {
  const { player, played, speaking } = harness();
  player.enqueueAside({ kind: "fixed", id: "pity-offer-watson" }, false);
  await tick();
  assert.deepEqual(played, ["/audio/detective/fixed/pity-offer-watson.mp3"]);
  assert.ok(!speaking.includes(null), "no drain signal for an aside");
});

test("aside queues behind machine speech — never over a guess read", async () => {
  const { player, played, speaking } = harness();
  player.enqueue({ kind: "fixed", id: "suspicion" });
  player.enqueueAside({ kind: "fixed", id: "pity-open-holmes" }, false);
  await tick();
  assert.deepEqual(played, [
    "/audio/detective/fixed/suspicion.mp3",
    "/audio/detective/fixed/pity-open-holmes.mp3",
  ]);
  // Exactly one drain, for the machine item.
  assert.equal(speaking.filter((w) => w === null).length, 1);
});

test("tap mode: a non-gesture aside is silent, a tapped bubble plays", async () => {
  const { player, played } = harness();
  player.setSpeechMode("tap");
  player.enqueueAside({ kind: "fixed", id: "pity-offer-watson" }, false);
  await tick();
  assert.deepEqual(played, []);
  player.enqueueAside({ kind: "fixed", id: "pity-offer-watson" }, true);
  await tick();
  assert.deepEqual(played, ["/audio/detective/fixed/pity-offer-watson.mp3"]);
});

test("auto mode: the read-aloud veto silences a non-gesture aside, not a tap", async () => {
  const { player, played } = harness({ canAutoPlay: false });
  player.enqueueAside({ kind: "fixed", id: "pity-open-holmes" }, false);
  await tick();
  assert.deepEqual(played, []);
  player.enqueueAside({ kind: "fixed", id: "pity-open-holmes" }, true);
  await tick();
  assert.deepEqual(played, ["/audio/detective/fixed/pity-open-holmes.mp3"]);
});

test("asides are never held for Listen replay", async () => {
  const { player } = harness();
  player.enqueueAside({ kind: "fixed", id: "pity-offer-watson" }, true);
  await tick();
  assert.deepEqual(player.heldRefs(), []);
});
