import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pairMomentPoses, pairSpokenText, pairVoiceParams } from "./pair-host-line.ts";
import { PAIR_SCRIPTS } from "../../game/loop/detective/pair-scripts.ts";

describe("pair host", () => {
  it("celebrates correct/finished and cheers up wrong/unsolved", () => {
    assert.equal(pairMomentPoses("correct").holmes, "celebrate-jump");
    assert.equal(pairMomentPoses("finished").watson, "high-five");
    assert.equal(pairMomentPoses("wrong").holmes, "ack");
    assert.equal(pairMomentPoses("unsolved").watson, "station-idle");
  });
  it("speaks catalogue line plus shown question only, never an answer", () => {
    const spoken = pairSpokenText("flags", "question", "Which flag belongs to Japan?");
    assert.equal(spoken, `${PAIR_SCRIPTS.flags.question.text} Which flag belongs to Japan?`);
    // Non-question moments never append question/answer text.
    assert.equal(pairSpokenText("flags", "correct", "Japan"), PAIR_SCRIPTS.flags.correct.text);
    assert.equal(pairSpokenText("cold-trail", "wrong"), PAIR_SCRIPTS["cold-trail"].wrong.text);
  });
  it("open lines greet kids and voices differ per speaker", () => {
    for (const surface of Object.keys(PAIR_SCRIPTS) as Array<keyof typeof PAIR_SCRIPTS>) {
      assert.match(PAIR_SCRIPTS[surface].open.text, /Hey kids/);
    }
    assert.notEqual(pairVoiceParams("holmes").pitch, pairVoiceParams("watson").pitch);
  });
});
