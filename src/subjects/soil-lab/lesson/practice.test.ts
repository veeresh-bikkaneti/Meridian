/** Guided practice + certificate logic (rock inline cure):
 * practice completes only on a correct interactive attempt, the
 * hint/answer appear only after an attempt, and the certificate
 * needs every topic mastered. Sabotage controls prove a wrong
 * pick and a near-complete station never pass. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { emptyProgress, type TopicProgress } from "../../../game/envirothon/progression.ts";
import { certificateLines } from "../../kit/coursework-helpers.ts";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import { evaluatePracticeAttempt, masteredTopicCount, soilStamp, soilStationComplete } from "./practice.ts";

const mastered = (): TopicProgress => ({
  ...emptyProgress(), lessonDone: true, practiceDone: true,
  tierBest: { master: 1 }, earnedUnlocks: ["master"],
});

// Council seed: Master merely unlocked (earned by the field-ready
// streak) with zero Master score — never mastery, never a cert.
const unlockedNotMastered = (): TopicProgress => ({
  ...emptyProgress(), lessonDone: true, practiceDone: true,
  tierBest: {}, earnedUnlocks: ["field-ready", "master"],
});

describe("soil guided practice interactive check", () => {
  it("every lesson offers choices that include its answer", () => {
    for (const lesson of SOIL_LESSONS) {
      assert.ok(lesson.guidedPractice.choices.length >= 3, lesson.topicId);
      assert.ok(lesson.guidedPractice.choices.includes(lesson.guidedPractice.answer), lesson.topicId);
    }
  });
  it("no attempt, no hint or answer; wrong shows hint only", () => {
    const lesson = SOIL_LESSONS[0]!;
    assert.equal(evaluatePracticeAttempt(lesson.guidedPractice.choices, lesson.guidedPractice.answer, null), null);
    const wrong = lesson.guidedPractice.choices.find((c) => c !== lesson.guidedPractice.answer)!;
    const result = evaluatePracticeAttempt(lesson.guidedPractice.choices, lesson.guidedPractice.answer, wrong)!;
    assert.equal(result.correct, false);
    assert.equal(result.showHint, true);
    assert.equal(result.showAnswer, false);
  });
  it("correct attempt completes and reveals the answer", () => {
    const lesson = SOIL_LESSONS[0]!;
    const result = evaluatePracticeAttempt(
      lesson.guidedPractice.choices, lesson.guidedPractice.answer, lesson.guidedPractice.answer)!;
    assert.equal(result.correct, true);
    assert.equal(result.showAnswer, true);
  });
  it("SABOTAGE: a pick outside the choices never completes", () => {
    assert.equal(evaluatePracticeAttempt(["A", "B"], "A", "honor click"), null);
  });
});

describe("soil station certificate", () => {
  it("complete only when all seven topics are mastered", () => {
    const all = SOIL_LESSONS.map(() => mastered());
    assert.equal(masteredTopicCount(all), 7);
    assert.equal(soilStationComplete(all), true);
    assert.deepEqual(certificateLines("  Ada  ", "Soil Lab"),
      ["Certificate of completion", "Ada", "finished the Soil Lab station", "Meridian — free for kids"]);
    assert.equal(certificateLines("", "Soil Lab")[1], "A Meridian explorer");
  });
  it("SABOTAGE: all seven Master-unlocked but none Master-scored never completes", () => {
    const all = SOIL_LESSONS.map(() => unlockedNotMastered());
    assert.equal(masteredTopicCount(all), 0);
    assert.equal(soilStationComplete(all), false);
    // Unlock still stamps the tier mastered to earn it, never Master.
    assert.equal(soilStamp(unlockedNotMastered()), "field-ready");
  });
  it("SABOTAGE: six mastered plus one Master-unlocked never completes", () => {
    const near = [...SOIL_LESSONS.slice(0, 6).map(() => mastered()), unlockedNotMastered()];
    assert.equal(masteredTopicCount(near), 6);
    assert.equal(soilStationComplete(near), false);
  });
  it("SABOTAGE: Master score needs the 80% bar plus lesson and practice", () => {
    const below = { ...mastered(), tierBest: { master: 0.79 } };
    const atBar = { ...mastered(), tierBest: { master: 0.8 } };
    const noPractice = { ...mastered(), practiceDone: false };
    const noLesson = { ...mastered(), lessonDone: false };
    assert.equal(masteredTopicCount([below]), 0);
    assert.equal(masteredTopicCount([atBar]), 1);
    assert.equal(masteredTopicCount([noPractice]), 0);
    assert.equal(masteredTopicCount([noLesson]), 0);
    assert.equal(soilStationComplete(SOIL_LESSONS.map(() => noPractice)), false);
    assert.notEqual(soilStamp(noPractice), "master");
    assert.equal(soilStamp(mastered()), "master");
  });
  it("SABOTAGE: six mastered plus one lesson-only never completes", () => {
    const near = [...SOIL_LESSONS.slice(0, 6).map(() => mastered()),
      { ...emptyProgress(), lessonDone: true, practiceDone: true }];
    assert.equal(masteredTopicCount(near), 6);
    assert.equal(soilStationComplete(near), false);
    assert.equal(soilStationComplete([]), false);
    assert.equal(soilStationComplete([null]), false);
  });
});
