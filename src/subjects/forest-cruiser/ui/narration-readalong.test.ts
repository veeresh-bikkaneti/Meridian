import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { wordAtTime } from "./narration.ts";

const blocks = [
  { text: "Maya hugs a trunk.", start: 0, end: 2 },
  { text: "Fern smiles.", start: 2.35, end: 3.35 },
];

describe("narration read-along word timing", () => {
  it("highlights the spoken word and nothing in the pause", () => {
    assert.deepEqual(wordAtTime(blocks, 0), { block: 0, word: 0 });
    assert.deepEqual(wordAtTime(blocks, 1.9), { block: 0, word: 3 });
    assert.equal(wordAtTime(blocks, 2.1), null);
    assert.deepEqual(wordAtTime(blocks, 2.4), { block: 1, word: 0 });
    assert.equal(wordAtTime(blocks, 9), null);
  });
});
