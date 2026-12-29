/** Shared animated workflow diagram data + timing helpers.
 * One data-driven Remotion component for every Envirothon station:
 * a station supplies per-topic step data, the kit renders it.
 * Step-data shape (adopt this in other stations):
 *   { id, title, steps: [{ from, to, label, explanation }] }
 * `from`/`to` are the cause/effect nodes, `label` names the
 * connector, `explanation` is the text equivalent read aloud. */
export interface WorkflowStep {
  from: string;
  to: string;
  label: string;
  explanation: string;
}
export interface WorkflowDiagramData {
  id: string;
  title: string;
  steps: WorkflowStep[];
}

export const WORKFLOW_FPS = 30;
export const WORKFLOW_STEP_FRAMES = 54; // 1.8s per step at 30fps
export const WORKFLOW_WIDTH = 840;
export const WORKFLOW_HEIGHT = 496;

export const workflowDurationFrames = (stepCount: number): number =>
  Math.max(1, stepCount) * WORKFLOW_STEP_FRAMES;

export const workflowFrameForStep = (step: number): number =>
  Math.max(0, step) * WORKFLOW_STEP_FRAMES;

export const workflowStepForFrame = (frame: number, stepCount: number): number =>
  Math.max(0, Math.min(stepCount - 1, Math.floor(frame / WORKFLOW_STEP_FRAMES)));

/** Node labels in walk order: first cause, then every effect. */
export const workflowNodes = (data: WorkflowDiagramData): string[] =>
  data.steps.length === 0 ? [] : [data.steps[0]!.from, ...data.steps.map((s) => s.to)];

/** Winding path across the scene: up to 4 nodes alternate high/low;
 * longer flows serpentine in two rows so labels never overlap. */
export function workflowNodePositions(count: number): { x: number; y: number }[] {
  if (count <= 0) return [];
  const cols = count > 4 ? Math.ceil(count / 2) : count;
  return Array.from({ length: count }, (_, i) => {
    if (count > 4) {
      const row = Math.floor(i / cols);
      const col = row === 0 ? i : cols - 1 - (i - cols);
      return { x: 124 + (col * 592) / Math.max(1, cols - 1), y: row === 0 ? 172 : 324 };
    }
    return { x: 104 + (i * 632) / Math.max(1, count - 1), y: i % 2 === 0 ? 300 : 168 };
  });
}
