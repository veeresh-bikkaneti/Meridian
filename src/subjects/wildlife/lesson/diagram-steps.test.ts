/**
 * Wildlife animated-diagram step data — every topic carries
 * ordered steps with a label, text equivalent, motion
 * description and narration-paragraph mapping, derived from
 * the verified lesson prose so order and wording cannot drift.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";
import { readFileSync } from "node:fs";
import {
  WILDLIFE_DIAGRAM_STEPS,
  WILDLIFE_NARRATION_PARAGRAPHS,
  WILDLIFE_WORKFLOW_DIAGRAMS,
  workflowIsCyclic,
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

describe("wildlife workflow diagrams (shared Chrome shape)", () => {
  const CYCLIC = [
    "wildlife-lesson-food-webs",
    "wildlife-lesson-populations",
    "wildlife-lesson-migration",
    "wildlife-lesson-management",
  ];

  it("every topic is { id, title, steps: [{ from, to, label, explanation }] }", () => {
    assert.deepEqual(
      Object.keys(WILDLIFE_WORKFLOW_DIAGRAMS).sort(),
      Object.keys(WILDLIFE_LESSON_PROSE).sort(),
    );
    for (const [lessonId, diagram] of Object.entries(
      WILDLIFE_WORKFLOW_DIAGRAMS,
    )) {
      assert.deepEqual(Object.keys(diagram).sort(), ["id", "steps", "title"]);
      assert.equal(diagram.id, lessonId);
      assert.ok(diagram.title.length > 0, lessonId);
      // Parallel to the narration-mapped steps, for sync.
      assert.equal(
        diagram.steps.length,
        WILDLIFE_DIAGRAM_STEPS[lessonId]!.length,
        lessonId,
      );
      for (const step of diagram.steps) {
        assert.deepEqual(Object.keys(step).sort(), [
          "explanation",
          "from",
          "label",
          "to",
        ]);
        for (const value of Object.values(step)) {
          assert.ok(value.trim().length > 0, lessonId);
        }
        assert.notEqual(step.from, step.to, lessonId);
      }
    }
  });

  it("steps chain stage to stage; cyclic topics close the loop", () => {
    for (const [lessonId, diagram] of Object.entries(
      WILDLIFE_WORKFLOW_DIAGRAMS,
    )) {
      const cyclic = CYCLIC.includes(lessonId);
      assert.equal(workflowIsCyclic(diagram), cyclic, lessonId);
      // Each stage hands straight to the next stage.
      diagram.steps.forEach((step, i) => {
        const next = diagram.steps[i + 1];
        if (next) assert.equal(step.to, next.from, `${lessonId} step ${i + 1}`);
      });
      if (cyclic) {
        // The closing edge returns to an earlier stage
        // (Plants for food webs; the first stage elsewhere).
        const earlier = diagram.steps
          .slice(0, -1)
          .flatMap((s) => [s.from, s.to]);
        assert.ok(earlier.includes(diagram.steps.at(-1)!.to), lessonId);
        assert.equal(
          diagram.steps.at(-2)!.to,
          diagram.steps.at(-1)!.from,
          lessonId,
        );
      } else {
        const stages = new Set(
          diagram.steps.flatMap((s) => [s.from, s.to]),
        );
        assert.equal(stages.size, diagram.steps.length + 1, lessonId);
      }
    }
  });

  it("adds no third-party diagram dependency", () => {
    for (const file of ["diagram-steps.ts", "FlowDiagram.tsx"]) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      assert.ok(!/archify/i.test(source), file);
      assert.ok(!/from\s+["'][^"'.]/.test(source.replace(/from\s+"react"/, "")), file);
    }
  });
});
