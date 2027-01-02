import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  WORKFLOW_STEP_FRAMES, workflowDurationFrames, workflowFrameForStep,
  workflowDisplayNodes, workflowIsCycle, workflowNodePositions, workflowNodes, workflowRingPositions, workflowStepForFrame, wrapLabel,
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
  it("cycles close the loop: flag or last effect = first cause", () => {
    const cyc: WorkflowDiagramData = { id: "c", title: "C", cycle: true, steps: [
      { from: "Leaf", to: "Soil", label: "falls", explanation: "Leaf falls." },
      { from: "Soil", to: "Plant", label: "feeds", explanation: "Soil feeds plant." },
      { from: "Plant", to: "Leaf", label: "grows", explanation: "Plant grows leaves." },
    ]};
    assert.equal(workflowIsCycle(cyc), true);
    assert.deepEqual(workflowDisplayNodes(cyc), ["Leaf", "Soil", "Plant"]);
    assert.equal(workflowIsCycle(data), false);
    assert.deepEqual(workflowDisplayNodes(data), ["Rain", "Runoff", "Creek"]);
    for (const pt of workflowRingPositions(4)) {
      assert.ok(pt.x > 0 && pt.x < 560 && pt.y > 0 && pt.y < 496);
    }
  });
  it("labels wrap to two short lines so they stay readable at 390px", () => {
    assert.deepEqual(wrapLabel("Loam"), ["Loam"]);
    assert.deepEqual(wrapLabel("Squeeze a ribbon"), ["Squeeze a", "ribbon"]);
    for (const line of wrapLabel("Record auger checks")) assert.ok(line.length <= 13, line);
  });
  it("positions stay inside the scene, serpentine past 4 nodes", () => {
    for (const count of [1, 3, 4, 6, 8]) {
      const pos = workflowNodePositions(count);
      assert.equal(pos.length, count);
      for (const p of pos) assert.ok(p.x > 0 && p.x < 560 && p.y > 0 && p.y < 496);
    }
    assert.deepEqual(workflowNodePositions(0), []);
  });
});
