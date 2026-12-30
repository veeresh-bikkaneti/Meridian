/** Per-topic workflow step data for the shared animated-diagram
 * component (built once, station-shared; Forest supplies data
 * only, no second component and no animation dependency here).
 * Label and text equivalent come from the verified lesson flow in
 * lesson-prose.ts, in its existing order — this module adds only
 * the motion description and the narration paragraph each step
 * syncs to. The current diagram keeps rendering from prose.flow
 * unchanged. Narration paragraphs are the lesson walk's four
 * paragraphs in order: 0 hook, 1 story, 2 demo, 3 recap. */
import { FOREST_LESSONS } from "./lessons.ts";
import { FOREST_LESSON_PROSE } from "./lesson-prose.ts";

export interface ForestWorkflowStep {
  /** 0-based position in the topic's step order. */
  order: number;
  label: string;
  /** Caption text equivalent, readable without any motion. */
  textEquivalent: string;
  /** What moves/reveals when this step becomes active. */
  motion: string;
  /** Index into [hook, story, demo, recap] this step syncs to. */
  narrationParagraph: number;
}

export const FOREST_NARRATION_PARAGRAPHS = ["hook", "story", "demo", "recap"] as const;

/** Motion + narration sync per step, aligned by index with each
 * topic's prose.flow. Motion describes the reveal the current
 * drawn scene performs at that step. */
const STEP_SYNC: Record<string, { motion: string; narrationParagraph: number }[]> = {
  "forest:meet-the-forest": [
    { motion: "Sun rises at the left and light rays reach toward the canopy.", narrationParagraph: 0 },
    { motion: "Leaves brighten on both sides of the canopy as they catch the light.", narrationParagraph: 1 },
    { motion: "A soft shade pool spreads across the forest floor below.", narrationParagraph: 2 },
    { motion: "A bird glides in and settles beside the canopy layer.", narrationParagraph: 3 },
  ],
  "forest:trunk-diameter": [
    { motion: "The measurer steps in and holds the stick out at the set distance.", narrationParagraph: 1 },
    { motion: "The stick slides until its edge lines up with the near side of the trunk.", narrationParagraph: 1 },
    { motion: "Dashed sight lines run from the eye to both sides of the trunk.", narrationParagraph: 1 },
    { motion: "A diameter readout card pops in beside the trunk.", narrationParagraph: 1 },
  ],
  "forest:tree-height": [
    { motion: "A dashed ground line draws out from the measurer to the trunk.", narrationParagraph: 1 },
    { motion: "A flat eye-level line draws across to the trunk.", narrationParagraph: 1 },
    { motion: "The clinometer sight line climbs from the eye to the treetop.", narrationParagraph: 1 },
    { motion: "The right triangle fills in between ground, eye line and sight line.", narrationParagraph: 1 },
    { motion: "The ground line tilts with the slope while signed top and base readings replace the flat triangle.", narrationParagraph: 3 },
  ],
  "forest:succession": [
    { motion: "Broken ground and fallen snags appear in the opened space.", narrationParagraph: 1 },
    { motion: "Grass and flower shoots spring up in the sunlight.", narrationParagraph: 1 },
    { motion: "Shrubs and young trees grow taller and start to shade the ground.", narrationParagraph: 1 },
    { motion: "A tall mature tree rises and completes the canopy.", narrationParagraph: 1 },
  ],
  "forest:spacing-and-plots": [
    { motion: "A dashed plot boundary draws itself around a patch of ground.", narrationParagraph: 1 },
    { motion: "Trees inside the plot appear one by one as they are counted.", narrationParagraph: 1 },
    { motion: "A trees-per-acre card pops in, carrying the expansion factor.", narrationParagraph: 1 },
    { motion: "Spacing lines stretch between neighbouring trunks.", narrationParagraph: 1 },
  ],
  "forest:basal-area-and-volume": [
    { motion: "A trunk cross-section with growth rings scales into view.", narrationParagraph: 1 },
    { motion: "A second, smaller trunk face joins with a plus sign between them.", narrationParagraph: 1 },
    { motion: "A basal-area-per-acre card pops in above the summed faces.", narrationParagraph: 1 },
    { motion: "A cut log rolls in below, its end face showing the measured circle.", narrationParagraph: 1 },
  ],
  "forest:fire-and-stewardship": [
    { motion: "A goal target ring pulses over the stand as the plan is set.", narrationParagraph: 1 },
    { motion: "Low flames creep along the surface fuel between the trees.", narrationParagraph: 1 },
    { motion: "Light reaches the floor and seedlings lift through the opening.", narrationParagraph: 1 },
    { motion: "Fresh green regrowth shoots rise where the crew will measure again.", narrationParagraph: 3 },
  ],
};

export const FOREST_WORKFLOW_STEPS: Record<string, ForestWorkflowStep[]> =
  Object.fromEntries(FOREST_LESSONS.map((lesson) => {
    const flow = FOREST_LESSON_PROSE[lesson.id]!.flow;
    const sync = STEP_SYNC[lesson.topicId] ?? [];
    return [lesson.topicId, flow.map((step, i) => ({
      order: i,
      label: step.title,
      textEquivalent: step.caption,
      motion: sync[i]?.motion ?? "",
      narrationParagraph: sync[i]?.narrationParagraph ?? -1,
    }))];
  }));

/** Sync problems in a step map: missing topic, count drift from
 * the lesson flow, blank fields, broken order, a narration
 * paragraph that does not exist, or paragraph order going
 * backwards (which would desync step from narration). */
export function forestWorkflowStepProblems(
  stepsByTopic: Record<string, ForestWorkflowStep[]>,
): string[] {
  const problems: string[] = [];
  for (const lesson of FOREST_LESSONS) {
    const prose = FOREST_LESSON_PROSE[lesson.id]!;
    const paragraphs = [prose.hook, prose.story, prose.demo, prose.recap];
    const steps = stepsByTopic[lesson.topicId];
    if (!steps) { problems.push(`${lesson.topicId}: missing`); continue; }
    if (steps.length !== prose.flow.length) {
      problems.push(`${lesson.topicId}: ${steps.length} steps for ${prose.flow.length} flow steps`);
    }
    let lastParagraph = -1;
    steps.forEach((step, i) => {
      const at = `${lesson.topicId} step ${i}`;
      if (step.order !== i) problems.push(`${at}: order ${step.order}`);
      if (step.label !== prose.flow[i]?.title) problems.push(`${at}: label drifted from flow`);
      if (step.textEquivalent !== prose.flow[i]?.caption) problems.push(`${at}: text equivalent drifted from flow`);
      if (!step.label.trim() || !step.textEquivalent.trim()) problems.push(`${at}: blank label/text`);
      if (!step.motion.trim()) problems.push(`${at}: blank motion`);
      if (!Number.isInteger(step.narrationParagraph)
        || !paragraphs[step.narrationParagraph]?.trim()) {
        problems.push(`${at}: narration paragraph ${step.narrationParagraph} does not exist`);
      } else if (step.narrationParagraph < lastParagraph) {
        problems.push(`${at}: narration paragraph goes backwards`);
      } else {
        lastParagraph = step.narrationParagraph;
      }
    });
  }
  for (const topicId of Object.keys(stepsByTopic)) {
    if (!FOREST_LESSONS.some((l) => l.topicId === topicId)) {
      problems.push(`${topicId}: not a forest topic`);
    }
  }
  return problems;
}

/** Mapping to Chrome's shared kit shape
 * { id, title, cycle?, steps: [{ from, to, label, explanation }] }
 * so Forest switches to src/subjects/kit/workflow-diagram.tsx
 * unchanged once #975 lands. Succession is the cycle. */
export interface ForestSharedWorkflow {
  id: string; title: string; cycle?: boolean;
  steps: { from: string; to: string; label: string; explanation: string }[];
}
export const FOREST_SHARED_WORKFLOWS: Record<string, ForestSharedWorkflow> =
  Object.fromEntries(FOREST_LESSONS.map((lesson) => {
    const flow = FOREST_LESSON_PROSE[lesson.id]!.flow;
    return [lesson.topicId, {
      id: lesson.topicId.replace(/^forest:/, ""),
      title: lesson.title,
      ...(lesson.topicId === "forest:succession" ? { cycle: true } : {}),
      steps: flow.map((step, i) => ({
        from: step.title,
        to: flow[i + 1]?.title ?? (lesson.topicId === "forest:succession" ? flow[0]!.title : "Done"),
        label: step.title,
        explanation: step.caption,
      })),
    }];
  }));

/** Diagram step for a narration progress fraction (0..1), so the
 * animated diagram stays in sync with recorded narration. */
export function stepForNarrationFraction(fraction: number, totalSteps: number): number {
  if (!Number.isFinite(fraction) || totalSteps <= 0) return 0;
  const clamped = Math.min(1, Math.max(0, fraction));
  return Math.min(totalSteps - 1, Math.floor(clamped * totalSteps));
}
