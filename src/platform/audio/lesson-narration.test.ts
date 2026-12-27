/** Deterministic narration tests: stubbed speech engine, no
 * dependence on the host's voices. Covers resume-after-paused-seek
 * and delayed voices surviving Stop/Pause (rock round 2). */
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createLessonNarration, type NarrationState } from "./lesson-narration.ts";

class StubUtterance {
  lang = ""; rate = 1; pitch = 1; voice: unknown = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  text: string;
  constructor(text: string) { this.text = text; }
}

function stubEngine(initialVoices: { name: string; lang: string; localService: boolean }[]) {
  const spoken: string[] = [];
  const listeners = new Set<() => void>();
  let voices = initialVoices;
  const engine = {
    spoken,
    paused: false,
    resumed: 0,
    cancelled: 0,
    getVoices: () => voices,
    speak: (u: StubUtterance) => { spoken.push(u.text); },
    pause: () => { engine.paused = true; },
    resume: () => { engine.resumed++; engine.paused = false; },
    cancel: () => { engine.cancelled++; },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    loadVoices: (next: typeof voices) => {
      voices = next;
      for (const fn of [...listeners]) fn();
    },
    listenerCount: () => listeners.size,
  };
  (globalThis as Record<string, unknown>).window = { speechSynthesis: engine };
  (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = StubUtterance;
  return engine;
}

const LOCAL = [{ name: "Local Voice", lang: "en-US", localService: true }];
const SENTENCES = ["First sentence.", "Second sentence.", "Third sentence."];

describe("lesson narration", () => {
  beforeEach(() => { stubEngine(LOCAL); });

  it("resume after a paused seek speaks the selected sentence", () => {
    const engine = stubEngine(LOCAL);
    const heard: number[] = [];
    const states: NarrationState[] = [];
    const narration = createLessonNarration(SENTENCES, (i) => heard.push(i), (s) => states.push(s));
    narration.play(0);
    assert.deepEqual(engine.spoken, ["First sentence."]);
    narration.pause();
    narration.seek(2);
    assert.equal(heard.at(-1), 2, "highlight moves to the seek target");
    assert.deepEqual(engine.spoken, ["First sentence."], "nothing speaks while paused");
    narration.resume();
    assert.equal(engine.spoken.at(-1), "Third sentence.", "resume speaks the seeked sentence");
    assert.equal(engine.resumed, 0, "engine resume would replay the old utterance");
    assert.equal(states.at(-1), "playing");
  });

  it("negative: delayed voices never start after Stop", () => {
    const engine = stubEngine([]);
    const states: NarrationState[] = [];
    const narration = createLessonNarration(SENTENCES, () => {}, (s) => states.push(s));
    narration.play(0);
    assert.equal(states.at(-1), "waiting");
    narration.stop();
    engine.loadVoices(LOCAL);
    assert.deepEqual(engine.spoken, [], "no speech after Stop");
    assert.equal(engine.listenerCount(), 0, "pending listener removed");
  });

  it("negative: delayed voices never start after Pause", () => {
    const engine = stubEngine([]);
    const narration = createLessonNarration(SENTENCES, () => {}, () => {});
    narration.play(0);
    narration.pause();
    engine.loadVoices(LOCAL);
    assert.deepEqual(engine.spoken, [], "no speech after Pause");
    assert.equal(engine.listenerCount(), 0);
  });

  it("delayed voices do start when still waiting", () => {
    const engine = stubEngine([]);
    const narration = createLessonNarration(SENTENCES, () => {}, () => {});
    narration.play(1);
    engine.loadVoices(LOCAL);
    assert.deepEqual(engine.spoken, ["Second sentence."]);
  });

  it("negative: resume after Stop speaks nothing", () => {
    const engine = stubEngine(LOCAL);
    const narration = createLessonNarration(SENTENCES, () => {}, () => {});
    narration.play(0);
    narration.stop();
    narration.resume();
    assert.deepEqual(engine.spoken, ["First sentence."]);
  });
});
