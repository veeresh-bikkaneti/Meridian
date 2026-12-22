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
    const spoken = pairSpokenText(PAIR_SCRIPTS, "flags", "question", "Which flag belongs to Japan?");
    assert.equal(spoken, `${PAIR_SCRIPTS.flags.question.text} Which flag belongs to Japan?`);
    // Non-question moments never append question/answer text.
    assert.equal(pairSpokenText(PAIR_SCRIPTS, "flags", "correct", "Japan"), PAIR_SCRIPTS.flags.correct.text);
    assert.equal(pairSpokenText(PAIR_SCRIPTS, "flags", "wrong"), PAIR_SCRIPTS.flags.wrong.text);
  });
  it("open lines greet kids and voices differ per speaker", () => {
    for (const surface of Object.keys(PAIR_SCRIPTS) as Array<keyof typeof PAIR_SCRIPTS>) {
      assert.match(PAIR_SCRIPTS[surface].open.text, /Hey kids/);
    }
    assert.notEqual(pairVoiceParams("holmes").pitch, pairVoiceParams("watson").pitch);
  });
});

import { pairDisplayMoment, pairMomentMotion, pairShouldAutoSpeak, pairSpeechWatchdogMs, PAIR_MOTION_BUDGET_MS, pairMotionWindowResets } from "./pair-host-line.ts";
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
  it("tap-to-hear surfaces never auto-speak, greeting included (leak cure)", () => {
    assert.equal(pairShouldAutoSpeak(false, "open"), false);
    assert.equal(pairShouldAutoSpeak(false, "question"), false);
    assert.equal(pairShouldAutoSpeak(false, "finished"), false);
    assert.equal(pairShouldAutoSpeak(true, "correct"), true);
  });
  it("muted gate blocks auto-speech (behaviour)", () => {
    const gate = { prefAllowsAuto: true, soundOn: true, muted: true, connectionAllowsAuto: true, autoBeatsUsed: 0 };
    assert.equal(pairShouldAutoSpeak(true, "correct", gate), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...gate, muted: false }), true);
  });
  it("speech watchdog always releases the voice claim", () => {
    assert.ok(pairSpeechWatchdogMs("Hey kids!") >= 4000);
    assert.ok(pairSpeechWatchdogMs("x".repeat(500)) <= 20000);
  });
});

import { pairClaimAutoLine, pairConnectionAllowsAuto, pairResetAutoLinesForTest } from "./pair-host-line.ts";
describe("pair host review cure gates", () => {
  it("sometimes/never pref, mute, save-data and beat cap block auto-speech", () => {
    const base = { prefAllowsAuto: true, soundOn: true, muted: false, connectionAllowsAuto: true, autoBeatsUsed: 0 };
    assert.equal(pairShouldAutoSpeak(true, "open", base), true);
    assert.equal(pairShouldAutoSpeak(true, "open", { ...base, prefAllowsAuto: false }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, muted: true }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, soundOn: false }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, connectionAllowsAuto: false }), false);
    assert.equal(pairShouldAutoSpeak(true, "correct", { ...base, autoBeatsUsed: 2 }), false);
  });
  it("save-data and slow-2g block auto, absent API fails open", () => {
    assert.equal(pairConnectionAllowsAuto({ saveData: true }), false);
    assert.equal(pairConnectionAllowsAuto({ effectiveType: "slow-2g" }), false);
    assert.equal(pairConnectionAllowsAuto({ effectiveType: "2g" }), false);
    assert.equal(pairConnectionAllowsAuto({ effectiveType: "4g" }), true);
    assert.equal(pairConnectionAllowsAuto(undefined), true);
  });
  it("auto line dedup: ending speaks once", () => {
    pairResetAutoLinesForTest();
    assert.equal(pairClaimAutoLine("flags:finished:x"), true);
    assert.equal(pairClaimAutoLine("flags:finished:x"), false);
  });
});

describe("pair motion window (WCAG 2.2.2 chained paths)", () => {
  it("greeting -> question shares one budget; result beats reset", () => {
    assert.ok(PAIR_MOTION_BUDGET_MS < 5000);
    assert.equal(pairMotionWindowResets("open", "question"), false);
    assert.equal(pairMotionWindowResets("question", "correct"), true);
    assert.equal(pairMotionWindowResets("question", "wrong"), true);
    assert.equal(pairMotionWindowResets("open", "correct"), true);
    assert.equal(pairMotionWindowResets("correct", "correct"), false);
  });
});
