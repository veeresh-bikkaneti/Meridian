/** Shared animated workflow diagram data + timing helpers.
 * One data-driven SVG component for every Envirothon station:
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
  /** Optional picture for this step (emoji or short glyph). */
  picture?: string;
}
export interface WorkflowDiagramData {
  id: string;
  title: string;
  steps: WorkflowStep[];
  /** True when the last step flows back to the first node, so
   * the diagram closes the loop and one token travels the
   * whole cycle back to the start. Backward-compatible: old
   * data without it still renders; a final step whose `to`
   * equals the first `from` is also treated as a cycle. */
  cycle?: boolean;
  /** Optional moving-picture caption (looping token journey). */
  motionCaption?: string;
}

export const WORKFLOW_FPS = 30;
export const WORKFLOW_STEP_FRAMES = 54; // 1.8s per step at 30fps
export const WORKFLOW_WIDTH = 560; // narrow scene: labels stay readable at 390px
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
      return { x: 74 + (col * 388) / Math.max(1, cols - 1), y: row === 0 ? 138 : 292 };
    }
    return { x: 74 + (i * 388) / Math.max(1, count - 1), y: i % 2 === 0 ? 292 : 138 };
  });
}

/** A flow is a cycle when flagged, or when its last effect is
 * its first cause (the loop is already closed in the data). */
export const workflowIsCycle = (data: WorkflowDiagramData): boolean =>
  data.cycle === true ||
  (data.steps.length > 1 &&
    data.steps[data.steps.length - 1]!.to === data.steps[0]!.from);

/** Display nodes: a cycle drops the repeated closing node so
 * the ring shows each stage once, with a return edge. */
export const workflowDisplayNodes = (data: WorkflowDiagramData): string[] => {
  const nodes = workflowNodes(data);
  return workflowIsCycle(data) && nodes.length > 1 ? nodes.slice(0, -1) : nodes;
};

/** Ring layout for cycles: stages evenly around a circle so
 * the closing edge visibly returns to the start. */
export function workflowRingPositions(count: number): { x: number; y: number }[] {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    return { x: 280 + 164 * Math.cos(angle), y: 232 + 138 * Math.sin(angle) };
  });
}

/** Wrap a label to at most two short lines so it stays big
 * enough to read on a 390px phone instead of shrinking. */
export function wrapLabel(label: string): string[] {
  if (label.length <= 13) return [label];
  const words = label.split(" ");
  let first = "";
  for (const word of words) {
    if (first && (first + " " + word).length > 13) break;
    first = first ? `${first} ${word}` : word;
  }
  const rest = label.slice(first.length).trim();
  return rest ? [first, rest] : [first];
}
