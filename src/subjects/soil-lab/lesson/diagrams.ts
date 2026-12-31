/** Progressive flow diagrams: a scene flow per topic (erosion
 * two scenarios) plus the lifecycle/workflow diagram from
 * diagram-workflows.ts. Typed steps only; SoilDiagram renders. */
import { SOIL_WORKFLOW_DIAGRAMS } from "./diagram-workflows.ts";
export interface DiagramStep { from: string; to: string; label: string; explanation: string; cues?: string[]; picture?: string }
export interface SoilDiagramData { id: string; title: string; steps: DiagramStep[]; cycle?: boolean; motionCaption?: string }
const SCENE_DIAGRAMS: Record<string, SoilDiagramData[]> = {
  "soil:formation-horizons": [{ id: "horizons", title: "How soil layers form", steps: [
    { picture: "🍂", from: "Leaves fall", to: "Dark top (O and A)", label: "plant bits gather", explanation: "Fallen leaves and roots darken the top layer.", cues: ["o is","a is","fresh leaves","dark topsoil","topsoil","litter","organic matter","leaves fall"] },
    { picture: "🌧️", from: "Dark top (O and A)", to: "Pale washed band (E)", label: "rain washes down", explanation: "Rain carries tiny bits down, leaving a pale band in some soils.", cues: ["e is","pale","washed","eluviation"] },
    { picture: "🟤", from: "Pale washed band (E)", to: "Browner band (B)", label: "bits gather", explanation: "Washed-down bits gather in the browner subsoil.", cues: ["b is","browner","subsoil","gather in"] },
    { picture: "🪨", from: "Browner band (B)", to: "Broken rock (C)", label: "rock breaks up", explanation: "Broken parent material sits below the subsoil.", cues: ["c is","broken rock","parent material"] },
    { picture: "⛰️", from: "Broken rock (C)", to: "Solid rock (R)", label: "hard bedrock", explanation: "Solid bedrock is the bottom. Not every soil has every layer.", cues: ["r is","solid rock","bedrock"] },
  ]}],
  "soil:texture-feel": [{ id: "infiltration-texture", title: "Water through sand, silt and clay", steps: [
    { picture: "💧", from: "Rain lands", to: "Sand: wide paths", label: "big grains", explanation: "Sand grains are big, so water finds wide paths and moves fast." },
    { picture: "🏖️", from: "Sand: wide paths", to: "Silt: narrower paths", label: "medium grains", explanation: "Silt grains are smaller, so water moves more slowly." },
    { picture: "🧱", from: "Silt: narrower paths", to: "Clay: tiny paths", label: "tiny grains", explanation: "Clay grains are tiny and pack tight, so water moves slowest. Structure and compaction matter too." },
  ]}],
  "soil:structure-color-drainage": [{ id: "infiltration-structure", title: "Crumbs, pores and drainage", steps: [
    { picture: "🌱", from: "Rain lands", to: "Crumbly soil drinks", label: "pores between crumbs", explanation: "Round crumbs leave pore spaces for water and air." },
    { picture: "👣", from: "Crumbly soil drinks", to: "Squashed soil puddles", label: "compaction crushes pores", explanation: "Squashed soil loses its pores, so water sits on top." },
    { picture: "🎨", from: "Squashed soil puddles", to: "Grey and rusty spots", label: "long wet spells", explanation: "Soil that stays wet turns grey with rusty mottles." },
  ]}],
  "soil:ph-nutrients-fertility": [{ id: "nutrient-cycle", title: "The nutrient cycle", cycle: true, motionCaption: "Follow one leaf: it feeds the soil, the soil feeds the plant, and new leaves fall again.", steps: [
    { picture: "🍂", from: "Leaves and roots", to: "Dark organic matter", label: "plants feed soil", explanation: "Decayed plant material darkens soil and feeds it." },
    { picture: "🌑", from: "Dark organic matter", to: "Nutrients for plants", label: "food is released", explanation: "Organic matter slowly releases plant food." },
    { picture: "🍽️", from: "Nutrients for plants", to: "Healthy green growth", label: "plants grow", explanation: "Fed plants grow strong roots and leaves." },
    { picture: "🌿", from: "Healthy green growth", to: "Leaves and roots", label: "the cycle turns", explanation: "New leaves fall and the cycle starts again." },
  ]}],
  "soil:erosion-conservation": [
    { id: "runoff-cascade", title: "How runoff carries soil away", steps: [
      { picture: "🌧️", from: "Hard rain", to: "Fast runoff", label: "rain beats soaking", explanation: "Rain that falls faster than soil can soak runs over the surface." },
      { picture: "🌊", from: "Fast runoff", to: "Rills and gullies", label: "water cuts channels", explanation: "Fast water cuts small rills, then deeper gullies." },
      { picture: "🕳️", from: "Rills and gullies", to: "Muddy creek", label: "soil leaves the field", explanation: "Carried soil clouds the creek and is lost from the field." },
    ]},
    { id: "buffer-flow", title: "How a grass buffer helps", steps: [
      { picture: "🌊", from: "Muddy runoff", to: "Grass buffer strip", label: "stems slow water", explanation: "Grass stems slow muddy water before the bank." },
      { picture: "🌿", from: "Grass buffer strip", to: "Soil settles out", label: "slow water drops soil", explanation: "Slowed water drops its soil in the grass." },
      { picture: "⏳", from: "Soil settles out", to: "Clearer creek", label: "cleaner water flows on", explanation: "Clearer water reaches the creek." },
    ]},
  ],
  "soil:land-capability-use": [{ id: "site-decision", title: "Deciding what land can do", steps: [
    { picture: "👀", from: "Look at the soil", to: "Find the worst limit", label: "limiting factor", explanation: "The worst problem, like steepness or wetness, sets the limit." },
    { picture: "⚖️", from: "Find the worst limit", to: "Read the class", label: "1 best to 8", explanation: "Capability class runs from 1, few limits, to 8, most limits." },
    { picture: "🌱", from: "Read the class", to: "Choose a safe use", label: "match use to land", explanation: "High classes suit pasture and trees more than crops." },
  ]}],
  "soil:survey-maps-site": [{ id: "map-to-field", title: "From soil map to field check", steps: [
    { picture: "🗺️", from: "Draw the area", to: "Read the map units", label: "coloured patches", explanation: "Each coloured patch is a map unit with soil data." },
    { picture: "🧩", from: "Read the map units", to: "Check ratings", label: "fit for the plan", explanation: "Ratings say how well each soil fits a planned use." },
    { picture: "🔩", from: "Check ratings", to: "Auger one spot", label: "field-check the map", explanation: "A field check at the exact spot beats the county-scale map." },
  ]}],
};

/** Scene flow first, then the animated lifecycle/workflow. */
export const SOIL_DIAGRAMS: Record<string, SoilDiagramData[]> = Object.fromEntries(
  Object.entries(SCENE_DIAGRAMS).map(([topicId, diagrams]) => [
    topicId,
    SOIL_WORKFLOW_DIAGRAMS[topicId] ? [...diagrams, SOIL_WORKFLOW_DIAGRAMS[topicId]!] : diagrams,
  ]),
);

const STOP = new Set(["the", "and", "with", "into", "from", "that", "this", "soil", "water", "then", "than", "over", "under", "each", "more", "most", "some", "what", "when", "where", "which", "while", "about", "after", "before", "because", "through", "between", "their", "there", "these", "those", "would", "could", "should"]);
const words = (text: string): Set<string> =>
  new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
    .filter((w) => w.length > 3 && !STOP.has(w)));

/**
 * Diagram step a narrated sentence actually teaches: best word
 * overlap with the step's nodes/label/explanation, or undefined
 * when the sentence teaches none of them (never a proportional
 * guess across the whole lesson).
 */
export function diagramStepForSentence(
  sentence: string | undefined,
  data: SoilDiagramData | undefined,
): number | undefined {
  if (!sentence || !data) return undefined;
  const lower = ` ${sentence.toLowerCase()} `;
  // Explicit taught cues win: a sentence naming a layer/step maps
  // to that step even when generic words overlap another step.
  let cueBest: number | undefined; let cueScore = 0;
  data.steps.forEach((step, i) => {
    const score = (step.cues ?? []).filter((c) => lower.includes(c)).length;
    if (score > cueScore) { cueScore = score; cueBest = i; }
  });
  if (cueBest !== undefined) return cueBest;
  const said = words(sentence);
  let best: number | undefined; let bestScore = 0;
  data.steps.forEach((step, i) => {
    const taught = words(`${step.from} ${step.to} ${step.label} ${step.explanation}`);
    let score = 0;
    for (const w of said) if (taught.has(w)) score++;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return bestScore >= 2 ? best : undefined;
}
