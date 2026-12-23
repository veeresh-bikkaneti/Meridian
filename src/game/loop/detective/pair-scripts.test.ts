import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { expeditionPairMoment, flagsPairMoment } from "./pair-scripts.ts";
describe("single moment derivation (fix round 3)", () => {
  it("flags: correct/wrong/unsolved reset with the round inputs", () => {
    assert.equal(flagsPairMoment(false, 0, false), "question");
    assert.equal(flagsPairMoment(false, 1, true), "wrong");
    assert.equal(flagsPairMoment(false, 3, true), "unsolved");
    assert.equal(flagsPairMoment(false, 3, false), "question");
    assert.equal(flagsPairMoment(true, 3, true), "correct");
    // Next round inputs (misses reset) cannot carry the cheer-up.
    assert.equal(flagsPairMoment(false, 0, false), "question");
  });
  it("expedition: aim never carries last place's result", () => {
    assert.equal(expeditionPairMoment("aim", true), "question");
    assert.equal(expeditionPairMoment("aim", false), "question");
    assert.equal(expeditionPairMoment("story", true), "correct");
    assert.equal(expeditionPairMoment("story", false), "wrong");
    assert.equal(expeditionPairMoment("summary", undefined, 2), "finished");
    assert.equal(expeditionPairMoment("summary", undefined, 0), "unsolved");
  });
});
