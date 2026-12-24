import type { ClueSceneDescription } from "../kit/clue-scene-types.ts";
import { SOIL_SCENE_TRIANGLE } from "../kit/clue-scene-soil-types.ts";
import { mixToPoint, type SoilMix } from "./texture.ts";

/**
 * Answer-blind drawn scenes for the 56 new records, matched
 * per item to its topic and givens: pH strips mark only the
 * readings the prompt states (no reading in the prompt, no
 * marker); slope rain never shows contour rows the prompt
 * did not give; land-capability and survey items get
 * profile / soil-map scenes, not rain on a contour slope.
 * Painted plates still owed per the educator packet.
 */
function pin(mix: SoilMix): { pinX: number; pinY: number } {
  const point = mixToPoint(mix, SOIL_SCENE_TRIANGLE);
  return { pinX: Math.round(point.x * 100) / 100, pinY: Math.round(point.y * 100) / 100 };
}

const CUT = "A cut through the ground, top to bottom";
const CUT_SOLVED = "The layers light up top to bottom";
const JARS = "Jars of soil standing in a row";
const STRIP = "A strip that changes colour along its length";
const RAIN = "Rain falling on a slope";
const MAP = "A map with coloured patches of land";
const MAP_SOLVED = "One patch on the map lights up";
const POUR = "Two jars, and water to pour";

export const SOIL_NEW_SCENES: Record<string, ClueSceneDescription> = {
  // Formation & horizons — the profile cut, focus on the asked layer.
  "soil-lab:formation-horizons:formation-five": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:formation-horizons:a-horizon-dark": { kind: "soil-scene", data: { scene: "profile-cut", focus: "A" }, labelSetup: CUT, labelSolved: "The dark top layer glows" },
  "soil-lab:formation-horizons:e-horizon-pale": { kind: "soil-scene", data: { scene: "profile-cut", focus: "E" }, labelSetup: CUT, labelSolved: "The pale layer glows" },
  "soil-lab:formation-horizons:c-horizon-parent": { kind: "soil-scene", data: { scene: "profile-cut", focus: "C" }, labelSetup: CUT, labelSolved: "The broken-rock layer glows" },
  "soil-lab:formation-horizons:hilltop-vs-hollow": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:formation-horizons:profile-defend": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  // Texture & feel — jars for feel, triangle pins on the prompt's mix.
  "soil-lab:texture-feel:ribbon-long": { kind: "soil-scene", data: { scene: "texture-jar" }, labelSetup: JARS, labelSolved: "The jars settle" },
  "soil-lab:texture-feel:ball-crumbles": { kind: "soil-scene", data: { scene: "texture-jar" }, labelSetup: JARS, labelSolved: "The jars settle" },
  "soil-lab:texture-feel:silt-flour": { kind: "soil-scene", data: { scene: "texture-jar" }, labelSetup: JARS, labelSolved: "The jars settle" },
  "soil-lab:texture-feel:triangle-loam": { kind: "soil-scene", data: { scene: "texture-triangle", ...pin({ sand: 40, silt: 40, clay: 20 }) }, labelSetup: "A triangle, and a mix to place", labelSolved: "The pin rests where the mix belongs" },
  "soil-lab:texture-feel:triangle-clayloam": { kind: "soil-scene", data: { scene: "texture-triangle", ...pin({ sand: 30, silt: 35, clay: 35 }) }, labelSetup: "A triangle, and a mix to place", labelSolved: "The pin rests where the mix belongs" },
  "soil-lab:texture-feel:feel-vs-lab": { kind: "soil-scene", data: { scene: "texture-jar" }, labelSetup: JARS, labelSolved: "The jars settle" },
  // Structure, colour & drainage — profile for colour/structure, pour for water movement.
  "soil-lab:structure-color-drainage:crumb-structure": { kind: "soil-scene", data: { scene: "profile-cut", focus: "A" }, labelSetup: CUT, labelSolved: "The crumbly top layer glows" },
  "soil-lab:structure-color-drainage:munsell-parts": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:structure-color-drainage:dark-means-matter": { kind: "soil-scene", data: { scene: "profile-cut", focus: "A" }, labelSetup: CUT, labelSolved: "The dark top layer glows" },
  "soil-lab:structure-color-drainage:grey-wet": { kind: "soil-scene", data: { scene: "profile-cut", focus: "B" }, labelSetup: CUT, labelSolved: "A deep layer glows" },
  "soil-lab:structure-color-drainage:mottles-rusty": { kind: "soil-scene", data: { scene: "profile-cut", focus: "B" }, labelSetup: CUT, labelSolved: "A deep layer glows" },
  "soil-lab:structure-color-drainage:drainage-order": { kind: "soil-scene", data: { scene: "water-pour" }, labelSetup: POUR, labelSolved: "The water settles" },
  "soil-lab:structure-color-drainage:permeability-clay": { kind: "soil-scene", data: { scene: "water-pour" }, labelSetup: POUR, labelSolved: "The water settles" },
  "soil-lab:structure-color-drainage:structure-compacted": { kind: "soil-scene", data: { scene: "profile-cut", focus: "A" }, labelSetup: CUT, labelSolved: "The top layer glows" },
  "soil-lab:structure-color-drainage:site-drainage-call": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  // pH, nutrients & fertility — strip markers only where the prompt states a reading.
  "soil-lab:ph-nutrients-fertility:ph-basic": { kind: "soil-scene", data: { scene: "ph-strip", readings: [8] }, labelSetup: STRIP, labelSolved: "The marker rests on its reading" },
  "soil-lab:ph-nutrients-fertility:lime-lifts": { kind: "soil-scene", data: { scene: "ph-strip", readings: [] }, labelSetup: STRIP, labelSolved: "The strip rests on the scale" },
  "soil-lab:ph-nutrients-fertility:ph-hundred": { kind: "soil-scene", data: { scene: "ph-strip", readings: [4, 6] }, labelSetup: STRIP, labelSolved: "Two markers rest on their readings" },
  "soil-lab:ph-nutrients-fertility:acid-locks-nutrients": { kind: "soil-scene", data: { scene: "ph-strip", readings: [] }, labelSetup: STRIP, labelSolved: "The strip rests on the scale" },
  "soil-lab:ph-nutrients-fertility:dark-fertile": { kind: "soil-scene", data: { scene: "profile-cut", focus: "A" }, labelSetup: CUT, labelSolved: "The dark top layer glows" },
  "soil-lab:ph-nutrients-fertility:cover-roots-health": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water gathers and slows" },
  "soil-lab:ph-nutrients-fertility:fertility-plan": { kind: "soil-scene", data: { scene: "ph-strip", readings: [] }, labelSetup: STRIP, labelSolved: "The strip rests on the scale" },
  "soil-lab:ph-nutrients-fertility:defend-fertility": { kind: "soil-scene", data: { scene: "ph-strip", readings: [5] }, labelSetup: STRIP, labelSolved: "The marker rests on its reading" },
  // Erosion & conservation — rain on a bare slope; no contour rows the prompt did not give.
  "soil-lab:erosion-conservation:sheet-erosion": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:erosion-conservation:rill-gully": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:erosion-conservation:cover-armour": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:erosion-conservation:fast-water-carries": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:erosion-conservation:buffer-strip": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:erosion-conservation:policy-cost-share": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:erosion-conservation:defend-prescription": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  // Land capability & use — profile/map judgement, not contour rain.
  "soil-lab:land-capability-use:class-one-best": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:land-capability-use:class-eight": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:land-capability-use:limiting-factor-rules": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:land-capability-use:subclass-e": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:land-capability-use:subclass-w": { kind: "soil-scene", data: { scene: "water-pour" }, labelSetup: POUR, labelSolved: "The water settles" },
  "soil-lab:land-capability-use:classes-five-seven": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:land-capability-use:septic-suitability": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:land-capability-use:building-suitability": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:land-capability-use:prime-farmland": { kind: "soil-scene", data: { scene: "profile-cut", focus: "A" }, labelSetup: CUT, labelSolved: "The dark top layer glows" },
  "soil-lab:land-capability-use:site-recommend-defend": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  // Survey, maps & site — the soil map; field checks get the pit/profile.
  "soil-lab:survey-maps-site:what-is-survey": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:map-unit-meaning": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:wss-lookup": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:rating-very-limited": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:map-vs-field": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:auger-checks": { kind: "soil-scene", data: { scene: "profile-cut", focus: "all" }, labelSetup: CUT, labelSolved: CUT_SOLVED },
  "soil-lab:survey-maps-site:health-plan-site": { kind: "soil-scene", data: { scene: "slope-rain", rows: "none" }, labelSetup: RAIN, labelSolved: "Water sheets off the slope" },
  "soil-lab:survey-maps-site:policy-prime-paving": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:scenario-chain-map": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
  "soil-lab:survey-maps-site:defend-full-plan": { kind: "soil-scene", data: { scene: "soil-map" }, labelSetup: MAP, labelSolved: MAP_SOLVED },
};
