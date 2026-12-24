/**
 * Soil Lab clue scenes — one drawing per question, built
 * only from that question's own givens.
 *
 * Every description is answer-blind by construction: the
 * triangle pin sits where the question's mix points (the
 * triangle carries corner names, never region names, so
 * the pin's spot reads as a position, not a class); the
 * pH strip marks the question's readings with no words on
 * the scale; the soil cut shows all six layers with their
 * letters in both phases and only highlights the asked
 * layer once the child has answered. The solved beat
 * spends the layout data the question already gave — it
 * never adds the answer.
 *
 * Labels carry no digits and the setup label carries no
 * choice text, the same discipline the other subjects'
 * scenes keep. No scene carries a narrated summary in
 * this wave: summaries and audio are owed to the release
 * flip, not to this dark landing.
 */
import type { ClueSceneDescription } from "../kit/clue-scene-types.ts";
import { SOIL_SCENE_TRIANGLE } from "../kit/clue-scene-soil-types.ts";
import { STAGE_MIX } from "./stage/soil-stage-data.ts";
import { mixToPoint, type SoilMix } from "./texture.ts";
import { SOIL_NEW_SCENES } from "./scenes-new.ts";

function trianglePin(mix: SoilMix): { pinX: number; pinY: number } {
  const point = mixToPoint(mix, SOIL_SCENE_TRIANGLE);
  return {
    pinX: Math.round(point.x * 100) / 100,
    pinY: Math.round(point.y * 100) / 100,
  };
}

const CUT_SETUP = "A cut through the ground, top to bottom";
const TRIANGLE_SETUP = "A triangle, and a mix to place";
const TRIANGLE_SOLVED = "The pin rests where the mix belongs";
const STRIP_SETUP = "A strip that changes colour along its length";

export const SOIL_LAB_CLUE_SCENES: Record<string, ClueSceneDescription> = {
  "soil-lab:texture:feel": {
    kind: "soil-scene",
    data: { scene: "texture-jar" },
    labelSetup: "Three jars of soil standing in a row",
    labelSolved: "Three jars of soil, settled",
  },
  "soil-lab:texture:triangle-drag": {
    kind: "soil-scene",
    data: { scene: "texture-triangle", ...trianglePin(STAGE_MIX) },
    labelSetup: "A triangle with a pin waiting in the middle",
    labelSolved: TRIANGLE_SOLVED,
  },
  "soil-lab:texture:triangle-read": {
    kind: "soil-scene",
    data: { scene: "texture-triangle", ...trianglePin({ sand: 30, silt: 60, clay: 10 }) },
    labelSetup: TRIANGLE_SETUP,
    labelSolved: TRIANGLE_SOLVED,
  },
  "soil-lab:texture:parts-sum": {
    kind: "soil-scene",
    data: { scene: "texture-triangle", ...trianglePin({ sand: 25, silt: 45, clay: 30 }) },
    labelSetup: TRIANGLE_SETUP,
    labelSolved: TRIANGLE_SOLVED,
  },
  "soil-lab:profile:top": {
    kind: "soil-scene",
    data: { scene: "profile-cut", focus: "O" },
    labelSetup: CUT_SETUP,
    labelSolved: "The top layer glows",
  },
  "soil-lab:profile:bedrock": {
    kind: "soil-scene",
    data: { scene: "profile-cut", focus: "R" },
    labelSetup: CUT_SETUP,
    labelSolved: "The bottom layer glows",
  },
  "soil-lab:profile:subsoil": {
    kind: "soil-scene",
    data: { scene: "profile-cut", focus: "B" },
    labelSetup: CUT_SETUP,
    labelSolved: "A middle layer glows",
  },
  "soil-lab:profile:order": {
    kind: "soil-scene",
    data: { scene: "profile-cut", focus: "all" },
    labelSetup: CUT_SETUP,
    labelSolved: "The layers light up top to bottom",
  },
  "soil-lab:chemistry:acid": {
    kind: "soil-scene",
    data: { scene: "ph-strip", readings: [3] },
    labelSetup: STRIP_SETUP,
    labelSolved: "The marker rests on its reading",
  },
  "soil-lab:chemistry:ten-times": {
    kind: "soil-scene",
    data: { scene: "ph-strip", readings: [5, 6] },
    labelSetup: STRIP_SETUP,
    labelSolved: "Two markers rest on their readings",
  },
  "soil-lab:chemistry:drain": {
    kind: "soil-scene",
    data: { scene: "water-pour" },
    labelSetup: "Two jars, and water to pour",
    labelSolved: "The water settles, one jar lower than the other",
  },
  "soil-lab:stewardship:runoff": {
    kind: "soil-scene",
    data: { scene: "slope-rain", rows: "none" },
    labelSetup: "Rain falling on a bare slope",
    labelSolved: "The water sheets off the bottom of the slope",
  },
  "soil-lab:stewardship:contour": {
    kind: "soil-scene",
    data: { scene: "slope-rain", rows: "across" },
    labelSetup: "Rain falling on a slope with rows across it",
    labelSolved: "Water gathers behind the rows",
  },
  "soil-lab:stewardship:terraces": {
    kind: "soil-scene",
    data: { scene: "terrace-steps" },
    labelSetup: "Rain falling on one long slope",
    labelSolved: "Steps slow the water on its way down",
  },
};

export function clueSceneFor(itemId: string): ClueSceneDescription | null {
  return SOIL_LAB_CLUE_SCENES[itemId] ?? SOIL_NEW_SCENES[itemId] ?? null;
}
