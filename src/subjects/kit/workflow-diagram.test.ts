import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  WORKFLOW_STEP_FRAMES, workflowDurationFrames, workflowFrameForStep,
  workflowNodePositions, workflowNodes, workflowStepForFrame,
  type WorkflowDiagramData,
} from "./workflow-diagram-data.ts";

const data: WorkflowDiagramData = {
  id: "t", title: "T",
  steps: [
    { from: "Rain", to: "Runoff", label: "flows", explanation: "Rain runs off." },
    { from: "Runoff", to: "Creek", label: "carries", explanation: "Runoff reaches the creek." },
  ],
};

describe("shared workflow diagram data", () => {
  it("nodes walk cause to effect in order", () => {
    assert.deepEqual(workflowNodes(data), ["Rain", "Runoff", "Creek"]);
    assert.deepEqual(workflowNodes({ id: "e", title: "E", steps: [] }), []);
  });
  it("frame/step mapping round-trips and clamps (narration sync)", () => {
    assert.equal(workflowDurationFrames(2), 2 * WORKFLOW_STEP_FRAMES);
    assert.equal(workflowStepForFrame(workflowFrameForStep(1), 2), 1);
    assert.equal(workflowStepForFrame(-50, 2), 0);
    assert.equal(workflowStepForFrame(99999, 2), 1);
  });
  it("positions stay inside the scene, serpentine past 4 nodes", () => {
    for (const count of [1, 3, 4, 6, 8]) {
      const pos = workflowNodePositions(count);
      assert.equal(pos.length, count);
      for (const p of pos) assert.ok(p.x > 0 && p.x < 840 && p.y > 0 && p.y < 496);
    }
    assert.deepEqual(workflowNodePositions(0), []);
  });
});
