import { it } from "node:test";
import assert from "node:assert/strict";
import { pickUsVoice, sentenceChunks, sentences } from "./narration.ts";
import { GenerationGuard, endOfTierMessage, numericAnswerMatches, parseProgress } from "./walk-logic.ts";
it("voice pick prefers local natural US voices only", () => {
  const v = pickUsVoice([
    { name: "Remote Natural", lang: "en-US", localService: false },
    { name: "Local Neural", lang: "en_US", localService: true },
    { name: "Local Natural", lang: "en-US", localService: true },
    { name: "British Natural", lang: "en-GB", localService: true },
  ]);
  assert.equal(v?.name, "Local Natural");
  assert.equal(pickUsVoice([{ name: "Remote", lang: "en-US", localService: false }]), null);
});
it("sentences split for highlighting; chunks respect the cap", () => {
  assert.deepEqual(sentences("One. Two? Three!"), ["One.", "Two?", "Three!"]);
  const chunks = sentenceChunks("One short sentence. ".repeat(40), 100);
  assert.ok(chunks.every((c) => c.length <= 100)); assert.ok(chunks.length > 1);
});
it("stale speech generation is ignored after stop or restart", () => {
  const g = new GenerationGuard(); const first = g.next();
  assert.ok(g.isCurrent(first)); g.stop(); assert.ok(!g.isCurrent(first));
  const second = g.next(); assert.ok(g.isCurrent(second)); assert.ok(!g.isCurrent(first));
});
it("progress parsing recovers per topic and rejects bad tiers/scores", () => {
  const good = { lessonDone: true, practiceDone: false, tierBest: { beginner: 0.9 }, streak: 1, streakTier: "beginner", earnedUnlocks: [], revisitStep: 1, revisitDueAt: null };
  const parsed = parseProgress({ "forest:a": good, "forest:b": { ...good, tierBest: { beginner: 2 } }, "forest:c": { ...good, streakTier: "nope" } });
  assert.deepEqual(Object.keys(parsed), ["forest:a"]);
  assert.deepEqual(parseProgress("junk"), {});
});
it("end-of-tier message matches master size; numeric answers match", () => {
  assert.match(endOfTierMessage("master", 1, 2), /Master has 2 questions/);
  assert.match(endOfTierMessage("beginner", 2, 3), /Try this tier again|try this tier again/);
  assert.ok(numericAnswerMatches("98", "98")); assert.ok(!numericAnswerMatches("50", "98"));
});
