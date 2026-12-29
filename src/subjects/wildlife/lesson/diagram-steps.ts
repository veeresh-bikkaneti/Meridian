/**
 * Wildlife animated-diagram step data, prepared for the one
 * shared data-driven diagram component (built by the Chrome
 * seat on #975). This module adds no dependency and no second
 * component: it only describes, per topic, each step's order,
 * label, text equivalent, motion and the narration paragraph
 * the step follows. Labels, nodes and text equivalents derive
 * from the verified lesson prose, so step order and wording
 * stay in one place; the current FlowDiagram keeps rendering
 * until the shared component lands and its shape is matched.
 */
import { WILDLIFE_LESSON_PROSE } from "../lesson-prose.ts";

/** Narration paragraphs in reading order (see WildlifeTrail). */
export const WILDLIFE_NARRATION_PARAGRAPHS = [
  "Wonder",
  "Story",
  "Try it",
  "Recap",
] as const;
export type WildlifeNarrationParagraph =
  (typeof WILDLIFE_NARRATION_PARAGRAPHS)[number];

export interface WildlifeDiagramStep {
  /** 1-based position in the topic's chain. */
  order: number;
  label: string;
  nodes: string[];
  /** Full text equivalent of the step, for non-visual reading. */
  textEquivalent: string;
  /** Cause-and-effect motion the shared component animates. */
  motion: string;
  /** Narration paragraph this step is active during. */
  narrationParagraph: WildlifeNarrationParagraph;
}

interface StepDirection {
  motion: string;
  narrationParagraph: WildlifeNarrationParagraph;
}

/**
 * Motion + narration direction per lesson, in diagram-step
 * order. Steps follow the story paragraph while it introduces
 * the chain, the demo ("Try it") while it is applied, and the
 * recap for the closing step.
 */
const DIRECTION: Record<string, StepDirection[]> = {
  "wildlife-lesson-habitat": [
    { motion: "Sun rises and light rays sweep down; plants sprout and grow toward the light.", narrationParagraph: "Story" },
    { motion: "A stream draws itself in from the edge and ripples settle into a pond.", narrationParagraph: "Story" },
    { motion: "Brush and reeds layer in over a burrow; a shadow passes and the mouse slips inside.", narrationParagraph: "Story" },
    { motion: "The meadow widens and a dotted roaming path loops through the open grass.", narrationParagraph: "Try it" },
    { motion: "All four needs glow in turn, then a ring links them into one habitat.", narrationParagraph: "Recap" },
  ],
  "wildlife-lesson-signs": [
    { motion: "Rain falls and the dry trail darkens into soft, recording mud.", narrationParagraph: "Story" },
    { motion: "Prints stamp in one by one along the trail, toes first.", narrationParagraph: "Story" },
    { motion: "Pellets drop under the oak and bark rubs bare on the sapling.", narrationParagraph: "Story" },
    { motion: "Connector lines join prints, pellets and rub; the visitor's silhouette fades in.", narrationParagraph: "Try it" },
    { motion: "A camera frame flashes once, then footprints walk away leaving the trail untouched.", narrationParagraph: "Recap" },
  ],
  "wildlife-lesson-id": [
    { motion: "A bird lands on a branch and turns, showing size, shape and colour.", narrationParagraph: "Story" },
    { motion: "Callout rings pulse in turn on beak, feet, wings and pattern.", narrationParagraph: "Story" },
    { motion: "A forked path draws itself, splitting into two opposite choices.", narrationParagraph: "Try it" },
    { motion: "The chosen fork lights up and the path advances to the next pair of choices.", narrationParagraph: "Try it" },
    { motion: "Forks narrow to a single path ending at the bird, name tag swinging into place.", narrationParagraph: "Recap" },
  ],
  "wildlife-lesson-food-webs": [
    { motion: "Sunlight streams down and grass grows taller, seed heads filling.", narrationParagraph: "Story" },
    { motion: "An energy arrow flows from plants to a mouse nibbling seeds.", narrationParagraph: "Story" },
    { motion: "The arrow continues from mouse to owl as it stoops at dusk.", narrationParagraph: "Story" },
    { motion: "Fallen leaves crumble into soil; nutrients rise back into the plants.", narrationParagraph: "Try it" },
    { motion: "The owl fades out, mice multiply, and the grass visibly thins — the cascade.", narrationParagraph: "Recap" },
  ],
  "wildlife-lesson-populations": [
    { motion: "Fawns appear each spring and the herd grows across the meadow.", narrationParagraph: "Story" },
    { motion: "Snow falls, browse strips bare, and the food supply shrinks to twigs.", narrationParagraph: "Story" },
    { motion: "Growth curve flattens and dips as fewer young survive the winter.", narrationParagraph: "Try it" },
    { motion: "Seasons cycle; the capacity ceiling line rises in summer, drops in winter.", narrationParagraph: "Try it" },
    { motion: "Herd size settles, rising and falling gently with the moving ceiling.", narrationParagraph: "Recap" },
  ],
  "wildlife-lesson-migration": [
    { motion: "Birds gather and lift off from northern breeding marshes.", narrationParagraph: "Story" },
    { motion: "The flock streams along a flyway, pausing to rest and feed at wetlands.", narrationParagraph: "Story" },
    { motion: "The stream of birds settles onto mild southern wintering grounds.", narrationParagraph: "Story" },
    { motion: "A road cuts across the route; the chain of stopovers breaks apart.", narrationParagraph: "Try it" },
    { motion: "A green corridor strip grows over the gap and birds flow through again.", narrationParagraph: "Recap" },
  ],
  "wildlife-lesson-management": [
    { motion: "A map unrolls and habitat patches are marked as the land is walked.", narrationParagraph: "Story" },
    { motion: "A protective ring settles around the best existing habitat.", narrationParagraph: "Story" },
    { motion: "Buffer plants grow along the creek, reconnecting missing pieces.", narrationParagraph: "Try it" },
    { motion: "Binoculars sweep the site; returning wildlife is tallied visit by visit.", narrationParagraph: "Try it" },
    { motion: "A loop arrow circles inventory, action and monitoring as the plan adjusts.", narrationParagraph: "Recap" },
  ],
};

export const WILDLIFE_DIAGRAM_STEPS: Record<string, WildlifeDiagramStep[]> =
  Object.fromEntries(
    Object.entries(WILDLIFE_LESSON_PROSE).map(([lessonId, prose]) => {
      const direction = DIRECTION[lessonId];
      if (!direction || direction.length !== prose.diagram.length) {
        throw new Error(
          `Wildlife diagram direction missing or out of step for ${lessonId}`,
        );
      }
      return [
        lessonId,
        prose.diagram.map((step, i) => ({
          order: i + 1,
          label: step.title,
          nodes: [...step.nodes],
          textEquivalent: step.caption,
          motion: direction[i]!.motion,
          narrationParagraph: direction[i]!.narrationParagraph,
        })),
      ];
    }),
  );
