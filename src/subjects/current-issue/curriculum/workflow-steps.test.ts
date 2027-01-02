import { test } from "node:test";
import assert from "node:assert/strict";
import { CURRENT_ISSUE_TOPICS } from "./topics.ts";
import { currentIssueWorkflowSteps, CURRENT_ISSUE_WORKFLOW_STEPS } from "./workflow-steps.ts";

test("every topic has ordered workflow steps matching its flow", () => {
  assert.equal(CURRENT_ISSUE_TOPICS.length, 7);
  for (const topic of CURRENT_ISSUE_TOPICS) {
    const steps = currentIssueWorkflowSteps(topic);
    assert.equal(steps.length, topic.flow.length, topic.topicId);
    steps.forEach((step, i) => {
      assert.equal(step.order, i + 1);
      assert.equal(step.label, topic.flow[i].title);
      assert.equal(step.textEquivalent, topic.flow[i].caption);
      assert.ok(step.motion.length > 20, step.id);
      assert.ok(step.narrationParagraph >= 0);
      assert.ok(step.narrationParagraph < topic.narration.length, step.id);
      if (i > 0) assert.ok(step.narrationParagraph >= steps[i - 1].narrationParagraph);
    });
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length);
    assert.equal(new Set(steps.map((s) => s.motion)).size, steps.length);
  }
});

test("step registry covers exactly the station topics", () => {
  assert.deepEqual(Object.keys(CURRENT_ISSUE_WORKFLOW_STEPS).sort(),
    CURRENT_ISSUE_TOPICS.map((t) => t.topicId).sort());
});
