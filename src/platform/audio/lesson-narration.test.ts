/** Deterministic narration tests: stubbed speech engine, no
 * dependence on the host's voices. Covers resume-after-paused-seek
 * and delayed voices surviving Stop/Pause (rock round 2). */
import { describe, it, beforeEach, mock } from "node:test";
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

  it("negative: voiceless device surfaces unavailable, never waits silent", () => {
    mock.timers.enable({ apis: ["setTimeout"] });
    try {
      stubEngine([]);
      const states: NarrationState[] = [];
      const narration = createLessonNarration(SENTENCES, () => {}, (s) => states.push(s));
      narration.play(0);
      assert.equal(states.at(-1), "waiting");
      mock.timers.tick(4000);
      assert.equal(states.at(-1), "unavailable");
    } finally { mock.timers.reset(); }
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

import {
  createRecordedLessonNarration, loadNarrationManifest, narrationPositionAt,
  type NarrationManifest, type RecordedAudioLike,
} from "./lesson-narration.ts";

const MANIFEST: NarrationManifest = {
  voice: "af_heart", accent: "us", sampleRate: 24000,
  contentHash: "a".repeat(64), audio: "media/soil/x-lesson.opus",
  captions: "media/soil/x-lesson.vtt", duration: 30,
  blocks: [
    { text: "One two. Three four.",
      sentences: [
        { text: "One two.", start: 0, end: 2 },
        { text: "Three four.", start: 2.5, end: 4.5 },
      ],
      words: [
        { text: "One", start: 0, end: 1 }, { text: "two.", start: 1, end: 2 },
        { text: "Three", start: 2.5, end: 3.5 }, { text: "four.", start: 3.5, end: 4.5 },
      ] },
    { text: "Five six.",
      sentences: [{ text: "Five six.", start: 10, end: 12 }],
      words: [
        { text: "Five", start: 10, end: 11 }, { text: "six.", start: 11, end: 12 },
      ] },
  ],
};

class StubAudio implements RecordedAudioLike {
  src = ""; currentTime = 0; duration = 30; paused = true; preload = "";
  plays = 0;
  private listeners = new Map<string, Set<() => void>>();
  play(): Promise<void> { this.plays++; this.paused = false; return Promise.resolve(); }
  pause(): void { this.paused = true; }
  addEventListener(type: string, fn: () => void): void {
    (this.listeners.get(type) ?? this.listeners.set(type, new Set()).get(type)!).add(fn);
  }
  removeEventListener(type: string, fn: () => void): void {
    this.listeners.get(type)?.delete(fn);
  }
  emit(type: string): void { for (const fn of [...(this.listeners.get(type) ?? [])]) fn(); }
}

function recorded(options: { initialPosition?: number } = {}) {
  const audio = new StubAudio();
  const positions: [number, number, number][] = [];
  const states: NarrationState[] = [];
  const saves: (number | null)[] = [];
  const handle = createRecordedLessonNarration(MANIFEST, {
    onPosition: (p, w, s) => positions.push([p, w, s]),
    onState: (s) => states.push(s),
    onSavePosition: (s) => saves.push(s),
  }, { createAudio: () => audio, soundEnabled: () => true, ...options });
  return { audio, positions, states, saves, handle };
}

describe("recorded lesson narration", () => {
  it("position lookup follows measured word timings, pauses keep the last word", () => {
    assert.deepEqual(narrationPositionAt(MANIFEST, 0.5), { paragraph: 0, word: 0, sentence: 0 });
    assert.deepEqual(narrationPositionAt(MANIFEST, 2.2), { paragraph: 0, word: 1, sentence: 0 });
    assert.deepEqual(narrationPositionAt(MANIFEST, 3), { paragraph: 0, word: 2, sentence: 1 });
    assert.deepEqual(narrationPositionAt(MANIFEST, 11.5), { paragraph: 1, word: 1, sentence: 0 });
  });

  it("play resumes the saved position; pause and leave save it", () => {
    const { audio, saves, states, handle } = recorded({ initialPosition: 11 });
    handle.play();
    assert.equal(audio.currentTime, 11, "resumes where the learner left off");
    assert.equal(audio.src, "media/soil/x-lesson.opus");
    audio.currentTime = 11.5;
    handle.pause();
    assert.equal(saves.at(-1), 11.5);
    assert.equal(states.at(-1), "paused");
    handle.resume();
    audio.currentTime = 12;
    handle.leave();
    assert.equal(saves.at(-1), 12, "leaving saves the position");
    assert.equal(audio.paused, true);
  });

  it("read from any paragraph and fast-forward move the highlight", () => {
    const { audio, positions, saves, handle } = recorded();
    handle.play(1);
    assert.equal(audio.currentTime, 10, "second paragraph starts at its first word");
    assert.deepEqual(positions.at(-1), [1, 0, 0]);
    handle.fastForward(10);
    assert.equal(audio.currentTime, 20);
    handle.fastForward(60);
    assert.equal(audio.currentTime, 30, "fast-forward clamps at the end");
    assert.equal(saves.at(-1), 30);
  });

  it("only one narration source plays at a time", () => {
    const first = recorded();
    const second = recorded();
    first.handle.play();
    second.handle.play();
    assert.equal(first.audio.paused, true, "first source stopped by the second");
    assert.equal(first.states.at(-1), "stopped");
    assert.equal(second.audio.paused, false);
    second.handle.leave();
  });

  it("ended clears the saved position and the highlight", () => {
    const { audio, positions, saves, states, handle } = recorded();
    handle.play();
    audio.emit("ended");
    assert.equal(saves.at(-1), null);
    assert.deepEqual(positions.at(-1), [-1, -1, -1]);
    assert.equal(states.at(-1), "ended");
  });

  it("negative: sound off never plays; a bad manifest never loads", async () => {
    const audio = new StubAudio();
    const states: NarrationState[] = [];
    const handle = createRecordedLessonNarration(MANIFEST, {
      onPosition: () => {}, onState: (s) => states.push(s), onSavePosition: () => {},
    }, { createAudio: () => audio, soundEnabled: () => false });
    handle.play();
    assert.equal(audio.plays, 0);
    assert.equal(states.at(-1), "unavailable");
    const bad = await loadNarrationManifest("/x.json", async () => ({
      ok: true, json: async () => ({ audio: "https://evil.example/a.opus" }),
    }));
    assert.equal(bad, null);
    const good = await loadNarrationManifest("/x.json", async () => ({
      ok: true, json: async () => MANIFEST,
    }));
    assert.equal(good?.voice, "af_heart");
  });
});

describe("recorded narration position edges", () => {
  it("seek before first play and stop both win over the saved position", () => {
    const seeked = recorded({ initialPosition: 11 });
    seeked.handle.fastForward(10);
    seeked.handle.play();
    assert.equal(seeked.audio.currentTime, 10, "fast-forward position is kept");
    seeked.handle.leave();
    const stopped = recorded({ initialPosition: 11 });
    stopped.handle.play();
    stopped.handle.stop();
    stopped.handle.play();
    assert.equal(stopped.audio.currentTime, 0, "stop restarts from the beginning");
    stopped.handle.leave();
  });
});
