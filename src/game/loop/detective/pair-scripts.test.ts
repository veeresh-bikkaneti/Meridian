import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PAIR_SCRIPTS } from "./pair-scripts.ts";
import { pairDrawing } from "../../../components/ui/pair-drawings.ts";

describe("pair scripts", () => {
  it("every surface has fresh celebrate and cheer-up lines", () => {
    const seen = new Set<string>();
    for (const [surface, moments] of Object.entries(PAIR_SCRIPTS)) {
      for (const moment of ["open", "question", "correct", "wrong", "finished", "unsolved"] as const) {
        const line = moments[moment];
        assert.ok(line.text.length > 10, `${surface}/${moment}`);
        assert.ok(!seen.has(line.text), `reused script: ${line.text}`);
        seen.add(line.text);
      }
      assert.match(moments.wrong.text, /try|again|look|nearly|close|tricky|okay|part of/i);
      assert.doesNotMatch(moments.wrong.text + moments.unsolved.text, /wrong answer|you failed|bad/i);
    }
  });
  it("every pose renders a new drawing, never the old rig", () => {
    for (const pose of ["celebrate-jump", "high-five", "clap", "ack", "walk", "dock"]) {
      assert.match(pairDrawing("holmes", pose), /pair-drawings\/holmes-/);
    }
    for (const pose of ["celebrate-jump", "high-five", "clap", "station-idle", "walk", "read"]) {
      assert.match(pairDrawing("watson", pose), /pair-drawings\/watson-/);
    }
  });
});

import { coldTrailPairMoment, expeditionPairMoment, flagsPairMoment } from "./pair-scripts.ts";
describe("single moment derivation (fix round 3)", () => {
  it("cold trail: only the verdict celebrates/cheers, never ring actions", () => {
    assert.equal(coldTrailPairMoment(false, false), "question");
    assert.equal(coldTrailPairMoment(false, true), "question");
    assert.equal(coldTrailPairMoment(true, true), "finished");
    assert.equal(coldTrailPairMoment(true, false), "unsolved");
  });
  it("flags: correct/wrong/unsolved reset with the round inputs", () => {
    assert.equal(flagsPairMoment(false, 0, false), "question");
    assert.equal(flagsPairMoment(false, 1, true), "wrong");
    assert.equal(flagsPairMoment(false, 3, true), "unsolved");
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
