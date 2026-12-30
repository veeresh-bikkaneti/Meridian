import { it } from "node:test";
import assert from "node:assert/strict";
import { FOREST_LESSONS } from "./lessons.ts";
import { FOREST_LESSON_PROSE } from "./lesson-prose.ts";
import {
  FOREST_NARRATION_PARAGRAPHS, FOREST_WORKFLOW_STEPS, forestWorkflowStepProblems,
} from "./workflow-steps.ts";

it("all 7 topics carry ordered steps with label, text, motion, narration sync", () => {
  assert.equal(FOREST_LESSONS.length, 7);
  assert.deepEqual(Object.keys(FOREST_WORKFLOW_STEPS).sort(),
    FOREST_LESSONS.map((l) => l.topicId).sort());
  assert.deepEqual(forestWorkflowStepProblems(FOREST_WORKFLOW_STEPS), []);
  let total = 0;
  for (const lesson of FOREST_LESSONS) {
    const prose = FOREST_LESSON_PROSE[lesson.id]!;
    const paragraphs = [prose.hook, prose.story, prose.demo, prose.recap];
    const steps = FOREST_WORKFLOW_STEPS[lesson.topicId]!;
    assert.equal(steps.length, prose.flow.length, lesson.topicId);
    steps.forEach((step, i) => {
      total += 1;
      assert.equal(step.order, i);
      assert.equal(step.label, prose.flow[i]!.title);
      assert.equal(step.textEquivalent, prose.flow[i]!.caption);
      assert.ok(step.motion.trim().length > 0, `${lesson.topicId} ${i} motion`);
      assert.ok(FOREST_NARRATION_PARAGRAPHS[step.narrationParagraph],
        `${lesson.topicId} ${i} paragraph name`);
      assert.ok(paragraphs[step.narrationParagraph]!.trim().length > 0,
        `${lesson.topicId} ${i} paragraph exists`);
      if (i > 0) assert.ok(step.narrationParagraph >= steps[i - 1]!.narrationParagraph,
        `${lesson.topicId} ${i} narration order`);
    });
  }
  assert.equal(total, 29);
});

it("sabotage: broken mapping, blank motion and dropped step all bite", () => {
  const badPara = structuredClone(FOREST_WORKFLOW_STEPS);
  badPara["forest:meet-the-forest"]![0]!.narrationParagraph = 9;
  assert.ok(forestWorkflowStepProblems(badPara)
    .some((p) => p.includes("does not exist")));
  const backwards = structuredClone(FOREST_WORKFLOW_STEPS);
  backwards["forest:tree-height"]![4]!.narrationParagraph = 0;
  assert.ok(forestWorkflowStepProblems(backwards)
    .some((p) => p.includes("goes backwards")));
  const blank = structuredClone(FOREST_WORKFLOW_STEPS);
  blank["forest:succession"]![1]!.motion = " ";
  assert.ok(forestWorkflowStepProblems(blank).some((p) => p.includes("blank motion")));
  const dropped = structuredClone(FOREST_WORKFLOW_STEPS);
  dropped["forest:fire-and-stewardship"]!.pop();
  assert.ok(forestWorkflowStepProblems(dropped).some((p) => p.includes("steps for")));
  const missing = structuredClone(FOREST_WORKFLOW_STEPS);
  delete missing["forest:spacing-and-plots"];
  assert.ok(forestWorkflowStepProblems(missing).some((p) => p.includes("missing")));
});

import { FOREST_SHARED_WORKFLOWS, stepForNarrationFraction } from "./workflow-steps.ts";

it("shared diagram shape for every topic; succession cycle closes the loop", () => {
  assert.deepEqual(Object.keys(FOREST_SHARED_WORKFLOWS).sort(),
    FOREST_LESSONS.map((l) => l.topicId).sort());
  for (const lesson of FOREST_LESSONS) {
    const diagram = FOREST_SHARED_WORKFLOWS[lesson.topicId]!;
    assert.ok(diagram.id.trim() && diagram.title.trim(), lesson.topicId);
    assert.equal(diagram.steps.length, FOREST_LESSON_PROSE[lesson.id]!.flow.length, lesson.topicId);
    diagram.steps.forEach((link, i) => {
      assert.ok(link.from.trim() && link.to.trim() && link.label.trim() && link.explanation.trim(),
        `${lesson.topicId} link ${i}`);
      if (i > 0) assert.equal(link.from, diagram.steps[i - 1]!.to, `${lesson.topicId} chain ${i}`);
    });
  }
  const succession = FOREST_SHARED_WORKFLOWS["forest:succession"]!;
  assert.equal(succession.cycle, true);
  assert.equal(succession.steps[succession.steps.length - 1]!.to, succession.steps[0]!.from);
});

it("narration fraction maps onto diagram steps, clamped", () => {
  assert.equal(stepForNarrationFraction(0, 4), 0);
  assert.equal(stepForNarrationFraction(0.26, 4), 1);
  assert.equal(stepForNarrationFraction(0.99, 4), 3);
  assert.equal(stepForNarrationFraction(1, 4), 3);
  assert.equal(stepForNarrationFraction(-1, 4), 0);
  assert.equal(stepForNarrationFraction(Number.NaN, 4), 0);
});
