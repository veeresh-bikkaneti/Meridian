/**
 * Wildlife animated-diagram step data. Two views of the same
 * chains: WILDLIFE_WORKFLOW_DIAGRAMS in the shared workflow
 * shape ({ id, title, steps: [{ from, to, label, explanation }] })
 * that FlowDiagram traces stage by stage, and
 * WILDLIFE_DIAGRAM_STEPS carrying each step's order, label,
 * nodes, text equivalent, motion and the narration paragraph
 * the step follows, derived from the verified lesson prose so
 * order and wording stay in one place. No third-party diagram
 * dependency: plain data, traced with markup and CSS.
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

/**
 * Workflow shape shared with the Chrome seat's diagram work:
 * one diagram per topic, steps as directed edges between named
 * stages. `from`/`to` are stage names, `label` is the words on
 * the connector, `explanation` is the step's text equivalent.
 * Cyclic topics close the loop with a final edge back to an
 * earlier stage; linear topics simply end. No third-party
 * diagram library is involved — FlowDiagram traces this data
 * with plain markup and CSS.
 */
export interface WildlifeWorkflowStep {
  from: string;
  to: string;
  label: string;
  explanation: string;
}

export interface WildlifeWorkflowDiagram {
  id: string;
  title: string;
  steps: WildlifeWorkflowStep[];
}

const edge = (
  from: string,
  to: string,
  label: string,
  explanation: string,
): WildlifeWorkflowStep => ({ from, to, label, explanation });

export const WILDLIFE_WORKFLOW_DIAGRAMS: Record<
  string,
  WildlifeWorkflowDiagram
> = {
  "wildlife-lesson-habitat": {
    id: "wildlife-lesson-habitat",
    title: "How four needs make a habitat",
    steps: [
      edge("Sun and plants", "Food", "plants grow", "Sunlight grows plants, and plants are food and shelter."),
      edge("Food", "Water", "drink nearby", "A creek or pond gives drinking water and a home for water animals."),
      edge("Water", "Shelter", "hide close by", "Brush, reeds and burrows keep animals safe from weather and hunters."),
      edge("Shelter", "Space", "room to roam", "Room to move lets animals find food and mates without crowding."),
      edge("Space", "Habitat", "all four together", "Food, water, shelter and space close together make a habitat."),
    ],
  },
  "wildlife-lesson-signs": {
    id: "wildlife-lesson-signs",
    title: "Reading the night's diary",
    steps: [
      edge("Rain", "Soft mud", "softens the trail", "Wet mud and dust record footprints clearly."),
      edge("Soft mud", "Prints", "stamps appear", "Shape, size and pattern of prints hint at the maker."),
      edge("Prints", "More sign", "look nearby", "Pellets, rubs and feeding sign add a second clue."),
      edge("More sign", "Name the visitor", "clues together", "Together the clues name who passed, without seeing it."),
      edge("Name the visitor", "Leave it as found", "look, don't touch", "Look, photograph, and leave sign and animals undisturbed."),
    ],
  },
  "wildlife-lesson-id": {
    id: "wildlife-lesson-id",
    title: "From mystery to name",
    steps: [
      edge("Notice the animal", "Field marks", "watch quietly", "Note size, shape and colour before it moves."),
      edge("Field marks", "Open the key", "list the clues", "Beak, feet, wings and patterns are clues."),
      edge("Open the key", "Choose a side", "two opposite choices", "A dichotomous key offers two opposite choices at each step."),
      edge("Choose a side", "Next pair", "follow your answer", "Each answer sends you to the next pair of choices — repeat until one name is left."),
      edge("Next pair", "One name remains", "the key narrows", "The key ends with a single species name."),
    ],
  },
  "wildlife-lesson-food-webs": {
    id: "wildlife-lesson-food-webs",
    title: "Energy on the move",
    steps: [
      edge("Sunlight", "Plants", "feeds growth", "Plants capture sunlight and grow."),
      edge("Plants", "Mice", "seeds are eaten", "Energy moves from food to consumer: plants to mice."),
      edge("Mice", "Owls", "hunted at dusk", "Mice pass energy on to owls."),
      edge("Owls", "Decomposers", "dead material falls", "Fungi and bacteria break down dead material into soil nutrients."),
      edge("Decomposers", "Plants", "nutrients return", "Recycled nutrients feed new plants, closing the loop. Remove owls and mice rise, then plants feel the pressure — a cascade."),
    ],
  },
  "wildlife-lesson-populations": {
    id: "wildlife-lesson-populations",
    title: "Growth meets its limit",
    steps: [
      edge("Population grows", "Food runs short", "numbers climb", "With plenty of food, numbers climb."),
      edge("Food runs short", "Growth slows", "a limit bites", "Winter browse runs short — a limiting factor bites."),
      edge("Growth slows", "Seasons shift", "fewer young survive", "Fewer young survive; growth slows or reverses."),
      edge("Seasons shift", "Capacity moves", "kind year, hard winter", "A kind year raises carrying capacity; a hard winter lowers it."),
      edge("Capacity moves", "Population grows", "balance, not a fixed number", "Carrying capacity moves with resources and season, so numbers rise and fall with it."),
    ],
  },
  "wildlife-lesson-migration": {
    id: "wildlife-lesson-migration",
    title: "The sky highway, mended",
    steps: [
      edge("Breeding habitat", "Stopover wetlands", "fly the flyway", "Birds raise young where summer food is rich, then travel."),
      edge("Stopover wetlands", "Wintering habitat", "rest and refuel", "Travellers rest and refuel at wetlands along the flyway."),
      edge("Wintering habitat", "A road splits habitat", "the chain breaks", "Mild wintering grounds carry birds through the cold — but fragmentation cuts safe routes and stopovers."),
      edge("A road splits habitat", "A corridor reconnects", "mend the gap", "A connected strip restores safe passage."),
      edge("A corridor reconnects", "Breeding habitat", "spring return", "With the chain whole, birds return north to breed."),
    ],
  },
  "wildlife-lesson-management": {
    id: "wildlife-lesson-management",
    title: "The manager's loop",
    steps: [
      edge("Inventory the land", "Protect the best", "walk and map first", "Walk and map existing habitat before changing anything."),
      edge("Protect the best", "Restore what's missing", "keep good habitat standing", "Good habitat is cheapest to save."),
      edge("Restore what's missing", "Monitor the results", "plant and reconnect", "Plant buffers and reconnect missing pieces."),
      edge("Monitor the results", "Adapt the plan", "check who returns", "Repeated checks show whether wildlife responds."),
      edge("Adapt the plan", "Inventory the land", "adjust from evidence", "Adjust actions from evidence — adaptive management — then walk the land again."),
    ],
  },
};

/**
 * True when the final edge closes back to an earlier stage.
 * Usually the first stage; food webs close to Plants, with
 * Sunlight as the outside input feeding the loop.
 */
export function workflowIsCyclic(diagram: WildlifeWorkflowDiagram): boolean {
  const last = diagram.steps.at(-1);
  if (!last) return false;
  return diagram.steps
    .slice(0, -1)
    .some((step) => step.from === last.to || step.to === last.to);
}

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
