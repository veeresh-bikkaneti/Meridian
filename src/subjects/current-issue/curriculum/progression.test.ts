import { it } from "node:test";
import assert from "node:assert/strict";
import {
  answerTier, emptyProgress, finishLesson, finishPractice,
  loadProgress, scoreTier, tierUnlocked, TOPIC_ORDER,
  type ProgressPort, type TopicProgress,
} from "./progression.ts";

function fakePort(): ProgressPort & { store: Map<string, TopicProgress> } {
  const store = new Map<string, TopicProgress>();
  return { store, load: (id) => store.get(id) ?? null, save: (id, p) => { store.set(id, p); } };
}
it("lesson unlocks beginner only; 80% unlocks next tier; never re-locks", () => {
  const port = fakePort(); const topic = TOPIC_ORDER[0];
  assert.equal(tierUnlocked(loadProgress(port, topic), "beginner"), false);
  finishLesson(port, topic);
  assert.equal(tierUnlocked(loadProgress(port, topic), "beginner"), true);
  assert.equal(tierUnlocked(loadProgress(port, topic), "explorer"), false);
  scoreTier(port, topic, "beginner", 0.8);
  assert.equal(tierUnlocked(loadProgress(port, topic), "explorer"), true);
  assert.equal(tierUnlocked(loadProgress(port, topic), "field-ready"), false);
  scoreTier(port, topic, "beginner", 0.1);
  assert.equal(tierUnlocked(loadProgress(port, topic), "explorer"), true);
});
it("3 in a row unlocks; practice does not feed streak", () => {
  const port = fakePort(); const topic = TOPIC_ORDER[1];
  finishLesson(port, topic); finishPractice(port, topic);
  assert.equal(loadProgress(port, topic).streak, 0);
  answerTier(port, topic, "beginner", true);
  answerTier(port, topic, "beginner", true);
  assert.equal(tierUnlocked(loadProgress(port, topic), "explorer"), false);
  answerTier(port, topic, "beginner", true);
  assert.equal(tierUnlocked(loadProgress(port, topic), "explorer"), true);
  assert.deepEqual(emptyProgress().earnedUnlocks, []);
});
