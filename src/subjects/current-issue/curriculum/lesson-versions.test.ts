import { test } from "node:test";
import assert from "node:assert/strict";
import { CURRENT_ISSUE_TOPICS } from "./topics.ts";
import { lessonVersions, CURRENT_ISSUE_LESSON_VERSIONS } from "./lesson-versions.ts";

test("every topic has a short version that teaches on its own", () => {
  assert.equal(CURRENT_ISSUE_TOPICS.length, 7);
  for (const topic of CURRENT_ISSUE_TOPICS) {
    const v = lessonVersions(topic);
    assert.equal(v.short.keyPoint, topic.recap, topic.topicId);
    // Every covered concept (the quiz surface) is in the short points.
    for (const c of topic.covers) assert.ok(v.short.points.includes(c.label), c.concept);
    for (const s of topic.flow) {
      assert.ok(v.short.points.some((p) => p.includes(s.caption)), s.title);
    }
    assert.deepEqual(v.full.paragraphs, topic.narration, topic.topicId);
  }
});

test("every topic is picture-rich with alt, caption and rights", () => {
  const scenes = new Set<string>();
  for (const topic of CURRENT_ISSUE_TOPICS) {
    const v = lessonVersions(topic);
    assert.ok(v.pictures.length >= 4, topic.topicId);
    for (const p of v.pictures) {
      assert.ok(p.alt.length > 10 && p.caption.length > 5, p.scene);
      assert.ok(p.source.length > 0 && p.license.length > 0, p.scene);
      assert.ok(!scenes.has(p.scene), `duplicate picture ${p.scene}`);
      scenes.add(p.scene);
    }
  }
});

test("diagram uses the shared shape and cycles close the loop", () => {
  for (const topic of CURRENT_ISSUE_TOPICS) {
    const v = lessonVersions(topic);
    const titles = new Set(topic.flow.map((s) => s.title));
    for (const step of v.diagram.steps) {
      assert.ok(titles.has(step.from) && titles.has(step.to), step.label);
      assert.ok(step.label.length > 0 && step.explanation.length > 0);
    }
    if (v.diagram.cycle) {
      const last = v.diagram.steps[v.diagram.steps.length - 1];
      assert.equal(last.to, topic.flow[0].title, topic.topicId);
    } else {
      assert.equal(v.diagram.steps.length, topic.flow.length - 1, topic.topicId);
    }
  }
  assert.deepEqual(Object.keys(CURRENT_ISSUE_LESSON_VERSIONS).sort(),
    CURRENT_ISSUE_TOPICS.map((t) => t.topicId).sort());
});
