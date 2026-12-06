import assert from "node:assert/strict";
import test from "node:test";

import {
  createDetectiveSpeech,
  type DetectiveManifest,
} from "./detective-audio.ts";
import {
  claimVoice,
  currentVoiceOwner,
  setVoiceFactory,
  stopAllVoices,
} from "../../audio/voice-channel.ts";
import { createFakeVoicePort } from "../../../platform/audio/fake-voice.ts";

/* #478 reproduction: the first subject case.
 *
 * Order modelled here is the browser's, step for step: the home narrator
 * already holds the voice channel (autoplay greeting), the kid's tap opens
 * the case, the host mounts and its player is created AFTER that tap, the
 * open line is enqueued, and no second gesture follows. The line must
 * sound once — the case-opening tap is the gesture the browser already
 * recorded, and the player must not re-wait for another one. */

const MANIFEST: DetectiveManifest = {
  v: 1,
  voices: { holmes: "avocado_v2:atlas", watson: "avocado_v2:pb1_music_02" },
  fixed: {
    "lets-find-clues": {
      file: "fixed/lets-find-clues.mp3",
      voice: "avocado_v2:pb1_music_02",
    },
  },
  cases: {},
  names: {},
};

const tick = () => new Promise((r) => setTimeout(r, 5));

test("#478: the open line sounds when the case-opening tap already happened", async () => {
  const g = globalThis as Record<string, unknown>;
  // A window exists (browser): without a prior-gesture record the player
  // parks for a gesture. The gesture already happened — the tap that
  // opened the case — recorded by the browser in userActivation.
  const prevWindow = g.window;
  g.window = {
    addEventListener: (_type: string, _fn: () => void) => {},
    removeEventListener: (_type: string) => {},
  };
  const prevNavigator = Object.getOwnPropertyDescriptor(g, "navigator");
  Object.defineProperty(g, "navigator", {
    value: { userActivation: { hasBeenActive: true, isActive: false } },
    configurable: true,
  });

  // The home narrator holds the channel (autoplay greeting).
  let narratorStops = 0;
  const narratorClaim = claimVoice(
    "storyteller-home",
    () => {
      narratorStops += 1;
    },
    { userInitiated: false },
  );
  assert.notEqual(narratorClaim, null);

  const { port, handles } = createFakeVoicePort({
    soundEnabled: () => true,
    audible: () => true,
  });
  setVoiceFactory(port.createVoice);
  const player = createDetectiveSpeech({
    caseIndex: 0,
    loadManifest: async () => MANIFEST,
    isSoundOn: () => true,
    canAutoPlay: () => true,
  });
  try {
    player.enqueue({ kind: "fixed", id: "lets-find-clues" });
    await tick();
    await tick();
    await tick();
    // Watson's claim preempts the narrator even while the clip waits.
    assert.equal(narratorStops, 1);
    assert.equal(currentVoiceOwner(), "detective");
    // The line sounds: one voice, made and played, with no second gesture.
    assert.equal(handles.length, 1);
    assert.equal(handles[0]?.src, "/audio/detective/fixed/lets-find-clues.mp3");
    assert.equal(handles[0]?.playCalls, 1);
  } finally {
    player.dispose();
    setVoiceFactory(undefined);
    stopAllVoices();
    narratorClaim?.release();
    if (prevWindow === undefined) delete g.window;
    else g.window = prevWindow;
    if (prevNavigator) Object.defineProperty(g, "navigator", prevNavigator);
    else delete g.navigator;
  }
});

test("#478: one voice at a time — the open line plays exactly once", async () => {
  const g = globalThis as Record<string, unknown>;
  const prevWindow = g.window;
  g.window = {
    addEventListener: (_type: string, _fn: () => void) => {},
    removeEventListener: (_type: string) => {},
  };
  const prevNavigator = Object.getOwnPropertyDescriptor(g, "navigator");
  Object.defineProperty(g, "navigator", {
    value: { userActivation: { hasBeenActive: true, isActive: false } },
    configurable: true,
  });

  let narratorStops = 0;
  const narratorClaim = claimVoice(
    "storyteller-home",
    () => {
      narratorStops += 1;
    },
    { userInitiated: false },
  );
  assert.notEqual(narratorClaim, null);

  const { port, handles } = createFakeVoicePort({
    soundEnabled: () => true,
    audible: () => true,
  });
  setVoiceFactory(port.createVoice);
  const player = createDetectiveSpeech({
    caseIndex: 0,
    loadManifest: async () => MANIFEST,
    isSoundOn: () => true,
    canAutoPlay: () => true,
  });
  try {
    player.enqueue({ kind: "fixed", id: "lets-find-clues" });
    await tick();
    await tick();
    await tick();
    // One holder at a time: the narrator was stopped once, detective holds.
    assert.equal(narratorStops, 1);
    assert.equal(currentVoiceOwner(), "detective");
    assert.equal(handles.length, 1);
    // The line sounds once and is never cut.
    handles[0]?.simulatePlaying();
    handles[0]?.simulateEnded();
    await tick();
    await tick();
    assert.equal(handles.length, 1);
    assert.equal(handles[0]?.playCalls, 1);
    assert.equal(handles[0]?.stopCalls, 0);
    // The channel is released when the line ends; the narrator never restarts.
    assert.equal(currentVoiceOwner(), null);
    assert.equal(narratorStops, 1);
  } finally {
    player.dispose();
    setVoiceFactory(undefined);
    stopAllVoices();
    narratorClaim?.release();
    if (prevWindow === undefined) delete g.window;
    else g.window = prevWindow;
    if (prevNavigator) Object.defineProperty(g, "navigator", prevNavigator);
    else delete g.navigator;
  }
});
