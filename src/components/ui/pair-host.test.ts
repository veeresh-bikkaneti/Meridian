import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pairMomentPoses, pairSpokenText, pairVoiceParams } from "./pair-host-line.ts";
import { PAIR_SCRIPTS } from "../../game/loop/detective/pair-scripts.ts";

describe("pair host", () => {
  it("celebrates correct/finished and cheers up wrong/unsolved", () => {
    assert.equal(pairMomentPoses("correct").holmes, "celebrate-jump");
    assert.equal(pairMomentPoses("finished").watson, "handshake");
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

import { pairDisplayMoment, pairMomentMotion, pairShouldAutoSpeak, pairSpeechWatchdogMs } from "./pair-host-line.ts";
describe("pair host motion + greeting", () => {
  it("greets open on mount, then shows the real moment", () => {
    assert.equal(pairDisplayMoment(false, "question"), "open");
    assert.equal(pairDisplayMoment(true, "question"), "question");
    assert.equal(pairDisplayMoment(false, "open"), "open");
  });
  it("maps moments to articulated motion, never a still", () => {
    assert.equal(pairMomentMotion("open"), "walk");
    assert.equal(pairMomentMotion("question"), "talk");
    assert.equal(pairMomentMotion("correct"), "jump");
    assert.equal(pairMomentMotion("finished"), "handshake");
    assert.equal(pairMomentMotion("wrong"), "cheer");
    assert.equal(pairMomentMotion("unsolved"), "cheer");
    assert.equal(pairMomentPoses("open").holmes, "walk");
    assert.equal(pairMomentPoses("correct").watson, "clap");
  });
  it("greeting speaks even when questions are tap-to-hear", () => {
    assert.equal(pairShouldAutoSpeak(false, "open"), true);
    assert.equal(pairShouldAutoSpeak(false, "question"), false);
    assert.equal(pairShouldAutoSpeak(false, "finished"), false);
    assert.equal(pairShouldAutoSpeak(true, "correct"), true);
  });
  it("speech watchdog always releases the voice claim", () => {
    assert.ok(pairSpeechWatchdogMs("Hey kids!") >= 4000);
    assert.ok(pairSpeechWatchdogMs("x".repeat(500)) <= 20000);
  });
});
