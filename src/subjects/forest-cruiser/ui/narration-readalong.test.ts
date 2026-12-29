import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resumePosition, skipAhead, withResumePosition, wordAtTime } from "./narration.ts";

// Measured word timings: uneven on purpose, so a character-length
// interpolation would highlight a different word.
const blocks = [
  { text: "Maya hugs a trunk.", start: 0, end: 2, words: [[0, 0.9], [0.9, 1.2], [1.2, 1.35], [1.35, 2]] as const },
  { text: "Fern smiles.", start: 2.35, end: 3.35, words: [[2.35, 2.8], [2.8, 3.35]] as const },
];

describe("narration read-along word timing", () => {
  it("highlights the spoken word from measured timings, nothing in the pause", () => {
    assert.deepEqual(wordAtTime(blocks, 0), { block: 0, word: 0 });
    assert.deepEqual(wordAtTime(blocks, 0.5), { block: 0, word: 0 });
    assert.deepEqual(wordAtTime(blocks, 1.9), { block: 0, word: 3 });
    assert.equal(wordAtTime(blocks, 2.1), null);
    assert.deepEqual(wordAtTime(blocks, 2.4), { block: 1, word: 0 });
    assert.equal(wordAtTime(blocks, 9), null);
  });
  it("sabotage: desynced timings highlight the wrong word and are caught", () => {
    const shifted = blocks.map((b) => ({
      ...b, start: b.start + 1, end: b.end + 1,
      words: b.words.map(([s, e]) => [s + 1, e + 1] as const),
    }));
    // At 0.5s the true word is block 0 word 0; desynced timings
    // highlight nothing, so the sync assertion above would fail.
    assert.notDeepEqual(wordAtTime(shifted, 0.5), { block: 0, word: 0 });
    assert.equal(wordAtTime(shifted, 0.5), null);
  });
  it("fast-forwards ten seconds, clamped at the end", () => {
    assert.equal(skipAhead(5, 60), 15);
    assert.equal(skipAhead(55, 60), 60);
  });
  it("resumes per topic on device and resets when finished", () => {
    const store = withResumePosition({}, "forest:succession", 21.26, 48.2);
    assert.equal(resumePosition(store, "forest:succession", 48.2), 21.3);
    assert.equal(resumePosition(store, "forest:tree-height", 60.7), 0);
    const done = withResumePosition(store, "forest:succession", 48.2, 48.2);
    assert.equal(resumePosition(done, "forest:succession", 48.2), 0);
  });
});
