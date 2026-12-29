/**
 * Wildlife animated-diagram step data — every topic carries
 * ordered steps with a label, text equivalent, motion
 * description and narration-paragraph mapping, derived from
 * the verified lesson prose so order and wording cannot drift.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";
import {
  WILDLIFE_DIAGRAM_STEPS,
  WILDLIFE_NARRATION_PARAGRAPHS,
} from "./diagram-steps.ts";

describe("wildlife diagram step data", () => {
  it("covers all 7 topics with 5 ordered steps each", () => {
    const lessonIds = Object.keys(WILDLIFE_LESSON_PROSE);
    assert.equal(lessonIds.length, 7);
    assert.deepEqual(
      Object.keys(WILDLIFE_DIAGRAM_STEPS).sort(),
      [...lessonIds].sort(),
    );
    for (const lessonId of lessonIds) {
      const steps = WILDLIFE_DIAGRAM_STEPS[lessonId]!;
      assert.equal(steps.length, 5, lessonId);
      assert.deepEqual(
        steps.map((s) => s.order),
        [1, 2, 3, 4, 5],
        lessonId,
      );
    }
  });

  it("keeps verified label, nodes and text equivalent per step", () => {
    for (const [lessonId, prose] of Object.entries(WILDLIFE_LESSON_PROSE)) {
      const steps = WILDLIFE_DIAGRAM_STEPS[lessonId]!;
      steps.forEach((step, i) => {
        assert.equal(step.label, prose.diagram[i]!.title, lessonId);
        assert.deepEqual(step.nodes, prose.diagram[i]!.nodes, lessonId);
        assert.equal(
          step.textEquivalent,
          prose.diagram[i]!.caption,
          lessonId,
        );
        assert.ok(step.textEquivalent.length >= 20, lessonId);
      });
    }
  });

  it("describes distinct motion and a real narration paragraph per step", () => {
    const motions = new Set<string>();
    for (const steps of Object.values(WILDLIFE_DIAGRAM_STEPS)) {
      for (const step of steps) {
        assert.ok(step.motion.length >= 30, step.label);
        assert.ok(!motions.has(step.motion), step.motion);
        motions.add(step.motion);
        assert.ok(
          WILDLIFE_NARRATION_PARAGRAPHS.includes(step.narrationParagraph),
          step.label,
        );
      }
      // The chain closes on the recap paragraph.
      assert.equal(steps.at(-1)!.narrationParagraph, "Recap");
    }
    assert.equal(motions.size, 35);
  });
});
