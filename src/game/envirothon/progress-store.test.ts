import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createEnvirothonProgressPort } from "./progress-store.ts";
import { answerTier, finishLesson, loadProgress } from "./progress-port.ts";
import { ENVIROTHON_PROGRESS_KEY, tierUnlocked } from "./progression.ts";

function fakeBackend() {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
  };
}

describe("envirothon progress store", () => {
  it("saves under the reserved key and reload restores lesson + tier state", () => {
    const backend = fakeBackend();
    const port = createEnvirothonProgressPort(backend);
    finishLesson(port, "current-issue:healthy-soil");
    answerTier(port, "current-issue:healthy-soil", "beginner", true);
    assert.ok(backend.store.has(ENVIROTHON_PROGRESS_KEY));
    const reloaded = createEnvirothonProgressPort(backend);
    const progress = loadProgress(reloaded, "current-issue:healthy-soil");
    assert.equal(progress.lessonDone, true);
    assert.equal(progress.streak, 1);
    assert.equal(tierUnlocked(progress, "beginner"), true);
  });

  it("one station's save never clobbers the other's topics", () => {
    const backend = fakeBackend();
    const port = createEnvirothonProgressPort(backend);
    finishLesson(port, "current-issue:healthy-soil");
    finishLesson(port, "field-plan:state-problem");
    const reloaded = createEnvirothonProgressPort(backend);
    assert.equal(loadProgress(reloaded, "current-issue:healthy-soil").lessonDone, true);
    assert.equal(loadProgress(reloaded, "field-plan:state-problem").lessonDone, true);
  });

  it("negative: corrupt or off-schema bytes fail closed to no progress", () => {
    const backend = fakeBackend();
    backend.store.set(ENVIROTHON_PROGRESS_KEY, "{not json");
    assert.equal(createEnvirothonProgressPort(backend).load("current-issue:healthy-soil"), null);
    backend.store.set(
      ENVIROTHON_PROGRESS_KEY,
      JSON.stringify({ topics: { "current-issue:healthy-soil": { lessonDone: "yes" } } }),
    );
    assert.equal(createEnvirothonProgressPort(backend).load("current-issue:healthy-soil"), null);
    // Extra identity fields are rejected, never stored or trusted.
    backend.store.set(
      ENVIROTHON_PROGRESS_KEY,
      JSON.stringify({
        topics: {
          "current-issue:healthy-soil": {
            lessonDone: true, practiceDone: false, tierBest: {}, streak: 0,
            streakTier: null, earnedUnlocks: [], revisitStep: 0, revisitDueAt: null,
            childName: "x",
          },
        },
      }),
    );
    assert.equal(createEnvirothonProgressPort(backend).load("current-issue:healthy-soil"), null);
  });

  it("no backend: session memory still carries the lesson gate", () => {
    const port = createEnvirothonProgressPort({
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
      removeItem: () => {},
    });
    finishLesson(port, "field-plan:team-talk");
    assert.equal(loadProgress(port, "field-plan:team-talk").lessonDone, true);
  });
});
