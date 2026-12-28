/** Storybook 3D topic plates, one per lesson, answer-blind, no text
 * in frame. Lazy: only imported by the dark Forest walk chunk. */
import meetTheForest from "./topic-plates/meet-the-forest.webp";
import trunkDiameter from "./topic-plates/trunk-diameter.webp";
import treeHeight from "./topic-plates/tree-height.webp";
import succession from "./topic-plates/succession.webp";
import spacingAndPlots from "./topic-plates/spacing-and-plots.webp";
import basalAreaAndVolume from "./topic-plates/basal-area-and-volume.webp";
import fireAndStewardship from "./topic-plates/fire-and-stewardship.webp";

export interface TopicPlate { src: string; alt: string }

export const FOREST_TOPIC_PLATES: Record<string, TopicPlate> = {
  "forest-lesson-meet-the-forest": { src: meetTheForest, alt: "Maya and Ranger Fern look up through sunbeams at a bird nest in the leafy canopy, with shrubs and ferns below" },
  "forest-lesson-trunk-diameter": { src: trunkDiameter, alt: "Maya hugs a huge tree trunk she cannot reach around while Ranger Fern wraps a measuring tape around it" },
  "forest-lesson-tree-height": { src: treeHeight, alt: "Ranger Fern sights through a clinometer up to a treetop while Maya waves from the base of the tall tree" },
  "forest-lesson-succession": { src: succession, alt: "Maya and Ranger Fern walk a path from wildflowers and shrubs past young saplings into mature tall forest" },
  "forest-lesson-spacing-and-plots": { src: spacingAndPlots, alt: "Maya counts young pine trees inside a flagged square sample plot while Ranger Fern watches" },
  "forest-lesson-basal-area-and-volume": { src: basalAreaAndVolume, alt: "Ranger Fern kneels by a cut log showing growth rings while Maya compares thin trunks with one thick trunk" },
  "forest-lesson-fire-and-stewardship": { src: fireAndStewardship, alt: "A trained crew tends a gentle low fire along the forest floor as seedlings sprout behind it and Maya watches safely" },
};
