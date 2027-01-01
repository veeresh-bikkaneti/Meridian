/**
 * Soil Lab records — the single validated content source for
 * the Soil Lab subject (ENV-SOIL-1). Ships dark: the module
 * is `released: false`, so no player can reach these items
 * until the owner flips the release in its own change.
 *
 * Three topics, soil science only — no biology anywhere
 * (owner ruling): the feel and size of sand, silt and clay
 * and the USDA texture triangle; the O, A, E, B, C, R
 * horizons in order; pH, drainage, runoff and the
 * mechanical practices that slow erosion. Every fact traces
 * to a public-domain source in SOURCES.md next to this file;
 * no standard code is claimed, so every record carries
 * standard "UNVERIFIED" and provenance "UNVERIFIED" — the
 * educator sign-off is owed before the release flip, and
 * nothing here pretends it happened.
 *
 * Each record is one SubjectItem: the UnitItem fields
 * (contract I2) plus its answer, provenance, media rules
 * and lead policy. Screens read projections of these
 * records (soilLabUnits, answerFor); they never join files
 * by hand. Texture-class answers are typed once here and
 * pinned to classifyTexture in ./texture.ts by
 * records.test.ts: the layer rule keeps this content file
 * from importing the classifier, so the test — exempt
 * from the rule — is what keeps the answer, the stage
 * and the triangle in agreement.
 *
 * Deal order is the records order, per band. The station now
 * carries 70 records (7 topics x 10, beginner-to-master ladder);
 * the original 14 below plus 56 in content/. No record has a
 * follow-up question; the drag item completes in its stage.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";

export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
import { toUnitItem } from "../kit/subject-item.ts";
import { RECORDS_FORMATION_HORIZONS } from "./content/formation-horizons/items.ts";
import { RECORDS_TEXTURE_FEEL } from "./content/texture-feel/items.ts";
import { RECORDS_STRUCTURE_COLOR_DRAINAGE } from "./content/structure-color-drainage/items.ts";
import { RECORDS_PH_NUTRIENTS_FERTILITY } from "./content/ph-nutrients-fertility/items.ts";
import { RECORDS_EROSION_CONSERVATION } from "./content/erosion-conservation/items.ts";
import { RECORDS_LAND_CAPABILITY_USE } from "./content/land-capability-use/items.ts";
import { RECORDS_SURVEY_MAPS_SITE } from "./content/survey-maps-site/items.ts";
export type { SubjectItem, SubjectAnswer };

/** The one item with a drag stage: the texture-triangle pin drop. */
export const TEXTURE_DRAG_ITEM_ID = "soil-lab:texture:triangle-drag";

const SOIL_ORIGINAL_RECORDS: SubjectItem[] = [
  {
    id: "soil-lab:texture:feel",
    group: "7-10",
    released: false,
    topicId: "soil:texture-feel",
    tier: "beginner",
    lessonId: "soil-lesson:texture-feel",
    taughtConcepts: ["particle-sizes"],
    source: {"agency": "USDA NRCS", "title": "Soil Survey Manual, Agriculture Handbook 18", "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "fd7623f09e91e99a3d2d98ab9fd64a60f868d6d8b31ff709b7fa6190e6ec668e",
    objective:
      "After this, a child can tell sand, silt and clay apart by feel, shown by a first-try pick of the gritty pile.",
    standard: "UNVERIFIED",
    why: "Three jars hold three piles of soil bits. Rub a pinch of each between your fingers.",
    buildsOn: [],
    useElsewhere: ["everyday: feeling soil in the garden on screen"],
    answer: {
      prompt:
        "You rub three piles between your fingers. One feels gritty, one feels smooth like flour, and one feels sticky. Which pile is sand?",
      choices: ["Sand", "Silt", "Clay"],
      correct: "Sand",
      derivation: "Sand feels gritty, silt feels smooth like flour, and clay feels sticky.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:profile:top",
    group: "7-10",
    released: false,
    topicId: "soil:formation-horizons",
    tier: "beginner",
    lessonId: "soil-lesson:formation-horizons",
    taughtConcepts: ["horizon-order"],
    source: {"agency": "USDA NRCS", "title": "New Hampshire Soils Handbook", "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "09a448e4012aa04be3fc1194fefe97534eccd85e489b2e35f84d6386558b6987",
    objective:
      "After this, a child can name the top layer of the soil, shown by a first-try pick of its letter.",
    standard: "UNVERIFIED",
    why: "A hole in the ground shows the soil in bands, one under the next.",
    buildsOn: [],
    useElsewhere: ["geography: the ground under the places on the globe"],
    answer: {
      prompt: "You dig down from the top of the soil. Which layer letter do you meet first?",
      choices: ["Layer O", "Layer B", "Layer R"],
      correct: "Layer O",
      derivation: "Where O is present, it is the organic top layer of leaf litter and humus, above the dark A topsoil. Some soils have no O and start at A.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:profile:bedrock",
    group: "7-10",
    released: false,
    topicId: "soil:formation-horizons",
    tier: "beginner",
    lessonId: "soil-lesson:formation-horizons",
    taughtConcepts: ["parent-material"],
    source: {"agency": "USDA NRCS", "title": "New Hampshire Soils Handbook", "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "85e6cd9c2290190e6c87bced93b1d814fb49594424987f1f3b1f0a8007f32019",
    objective:
      "After this, a child can name the solid rock at the bottom of the soil, shown by a first-try pick of its letter.",
    standard: "UNVERIFIED",
    why: "At the bottom of the hole the digging stops.",
    buildsOn: ["soil-lab:profile:top"],
    useElsewhere: ["geography: the rock under the soil on the globe"],
    answer: {
      prompt: "Your shovel hits rock you cannot dig through with your hands. Which layer letter is that rock?",
      choices: ["Layer R", "Layer A", "Layer C"],
      correct: "Layer R",
      derivation: "R is solid bedrock — hard rock, not soil. Digging by hand stops there.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:chemistry:acid",
    group: "7-10",
    released: false,
    topicId: "soil:ph-nutrients-fertility",
    tier: "beginner",
    lessonId: "soil-lesson:ph-nutrients-fertility",
    taughtConcepts: ["ph-scale"],
    source: {"agency": "USDA NRCS", "title": "Soil Quality Agronomy Technical Note 8 (soil pH)", "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "eb24b2042f02ed8a74529dc090e4c5ff740f0ea887f927277632f9ab80c598c3",
    objective:
      "After this, a child can say whether a low pH reading means acid, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "A strip of paper dips in the water and points to a number on a scale.",
    buildsOn: [],
    useElsewhere: ["chemistry: what acids and bases do"],
    answer: {
      prompt: "A test strip in a puddle reads pH 3. Is the puddle acid, basic, or neutral?",
      choices: ["Acid", "Basic", "Neutral"],
      correct: "Acid",
      derivation:
        "The pH scale runs 0 to 14. Below 7 is acid, 7 is neutral, and above 7 is basic — so pH 3 is acid. Farmers spread lime on acid soil to lift its pH back toward neutral.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: TEXTURE_DRAG_ITEM_ID,
    group: "10-18",
    released: false,
    topicId: "soil:texture-feel",
    tier: "field-ready",
    lessonId: "soil-lesson:texture-feel",
    taughtConcepts: ["triangle-reading", "texture-class"],
    source: {"agency": "USDA NRCS", "title": "Soil Survey Manual, Agriculture Handbook 18", "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "0571a50cf0d8cca5b07745fbad5333aad5c4e4f49cd8ddec1e2b2d75e8731dec",
    objective:
      "After this, a learner can place a soil mix on the texture triangle and name its class, shown by dropping the pin in the right region.",
    standard: "UNVERIFIED",
    why: "Three parts, one triangle. The mix has a name — find where it sits.",
    buildsOn: ["soil-lab:texture:feel"],
    useElsewhere: ["math: parts that add to a whole"],
    answer: {
      prompt: "A soil mix is 50% sand, 20% silt, and 30% clay. Which texture class does the triangle give it?",
      choices: ["Clay loam", "Sandy clay loam", "Sandy loam", "Sandy clay"],
      correct: "Sandy clay loam",
      derivation:
        "Follow the three parts to their sides of the triangle: they meet in sandy clay loam.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:texture:triangle-read",
    group: "10-18",
    released: false,
    topicId: "soil:texture-feel",
    tier: "explorer",
    lessonId: "soil-lesson:texture-feel",
    taughtConcepts: ["triangle-reading"],
    source: {"agency": "USDA NRCS", "title": "Soil Survey Manual, Agriculture Handbook 18", "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "d348aafbb641864344e94aeb353abbdc19f43fa6f0f9c757f6af2a297711893e",
    objective:
      "After this, a learner can read a mix off the texture triangle, shown by a first-try pick of its class.",
    standard: "UNVERIFIED",
    why: "Follow each part to its side of the triangle and see where the three lines meet.",
    buildsOn: [TEXTURE_DRAG_ITEM_ID],
    useElsewhere: ["math: reading a point off a chart"],
    answer: {
      prompt: "A mix is 30% sand, 60% silt, and 10% clay. Which texture class does the triangle give it?",
      choices: ["Loam", "Silt", "Silt loam", "Silty clay loam"],
      correct: "Silt loam",
      derivation:
        "Mostly silt, little clay: the three parts meet in silt loam.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:profile:subsoil",
    group: "10-18",
    released: false,
    topicId: "soil:formation-horizons",
    tier: "explorer",
    lessonId: "soil-lesson:formation-horizons",
    taughtConcepts: ["topsoil-subsoil"],
    source: {"agency": "USDA NRCS", "title": "New Hampshire Soils Handbook", "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "c2a6b5a8437c42f491727f37ee5f1e86ef198f23bd69b7f46f61da46b0cadf94",
    objective:
      "After this, a learner can name the layer where washed-down material gathers, shown by a first-try pick of its letter.",
    standard: "UNVERIFIED",
    why: "Rain sinks through the ground and carries tiny bits with it.",
    buildsOn: ["soil-lab:profile:top"],
    useElsewhere: ["geography: the layers under a field on the globe"],
    answer: {
      prompt: "Rain washes tiny bits down from the top layers. In which layer do the bits gather and settle?",
      choices: ["Layer O", "Layer E", "Layer A", "Layer B"],
      correct: "Layer B",
      derivation:
        "B is the subsoil: material washed down from above gathers there, so it often looks browner or redder and feels denser.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:chemistry:ten-times",
    group: "10-18",
    released: false,
    topicId: "soil:ph-nutrients-fertility",
    tier: "explorer",
    lessonId: "soil-lesson:ph-nutrients-fertility",
    taughtConcepts: ["ph-steps"],
    source: {"agency": "USDA NRCS", "title": "Soil Quality Agronomy Technical Note 8 (soil pH)", "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "9259a14282aa924c4decfae3551046346b5dc38af0beec131214054bdb10d76b",
    objective:
      "After this, a learner can say how much more acid a one-step lower pH reading is, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "Each step on the pH scale is a bigger jump than it looks.",
    buildsOn: ["soil-lab:chemistry:acid"],
    useElsewhere: ["chemistry: the pH scale and what it counts", "math: ten times as much"],
    answer: {
      prompt: "One sample reads pH 5 and another reads pH 6. How much more acid is the pH 5 sample?",
      choices: ["Ten times more acid", "Twice as acid", "Five times more acid", "A hundred times more acid"],
      correct: "Ten times more acid",
      derivation: "Each whole-number step on the pH scale means ten times more: pH 5 is ten times more acid than pH 6.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:chemistry:drain",
    group: "10-18",
    released: false,
    topicId: "soil:structure-color-drainage",
    tier: "explorer",
    lessonId: "soil-lesson:structure-color-drainage",
    taughtConcepts: ["permeability"],
    source: {"agency": "USDA NRCS", "title": "Basic Soils curriculum (drainage, depth, interpretations)", "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "0f75f4ac285064d0972bd86ead3eee0903e27792fb84ec643c09d763c6827bb9",
    objective:
      "After this, a learner can predict which soil lets water through faster, shown by a first-try pick before the jars pour.",
    standard: "UNVERIFIED",
    why: "Pour water on two soils and watch where it goes.",
    buildsOn: ["soil-lab:texture:feel"],
    useElsewhere: ["physics: water finding its way down"],
    answer: {
      prompt: "Water pours onto sandy soil and onto clay soil. Which soil lets the water through faster?",
      choices: ["Both let it through the same", "The sandy soil", "The clay soil", "Neither lets any water through"],
      correct: "The sandy soil",
      derivation:
        "Sand grains are big, so water finds wide paths between them and runs through fast. Clay grains are tiny and pack tight, so clay holds water back.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:stewardship:runoff",
    group: "10-18",
    released: false,
    topicId: "soil:erosion-conservation",
    tier: "explorer",
    lessonId: "soil-lesson:erosion-conservation",
    taughtConcepts: ["runoff-energy"],
    source: {"agency": "USDA NRCS", "title": "Conservation Practice Standard 330, Contour Farming", "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "28cc7c7dfa494a44d29cd96f626f9da099233cc2fdf5070082a296dd9da24b0e",
    objective:
      "After this, a learner can say what rain does when it falls faster than the ground can take it in, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "A hard rain hits the field. The ground can only take in so much at once.",
    buildsOn: ["soil-lab:chemistry:drain"],
    useElsewhere: ["geography: rain running downhill on the globe"],
    answer: {
      prompt: "Hard rain falls faster than the ground can soak it in. What happens to the extra water?",
      choices: ["It soaks in all at once", "It ponds on the surface and stays there", "It runs off over the surface", "It evaporates before it can move"],
      correct: "It runs off over the surface",
      derivation:
        "When rain falls faster than the soil can take it in — or the soil is already soaked — the extra water flows over the ground as runoff, downhill toward streams.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:stewardship:contour",
    group: "10-18",
    released: false,
    topicId: "soil:erosion-conservation",
    tier: "field-ready",
    lessonId: "soil-lesson:erosion-conservation",
    taughtConcepts: ["contour-terraces", "cover-residue"],
    source: {"agency": "USDA NRCS", "title": "Conservation Practice Standard 330, Contour Farming", "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "1bdf53b6234fd3a9f99771f7d7fd6f015526479f4ad27de68c568a304173750f",
    objective:
      "After this, a learner can say what rows across a slope do to rainwater, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "Look at the rows on a hillside field. Which way do they run?",
    buildsOn: ["soil-lab:stewardship:runoff"],
    useElsewhere: ["geography: fields on hillsides on the globe"],
    answer: {
      prompt: "A farmer plants rows across the slope instead of down it. What do the rows do to rainwater?",
      choices: ["They rush it straight downhill", "They speed runoff toward the field edge", "They make rainwater soak in more slowly", "They hold it back so it sinks in"],
      correct: "They hold it back so it sinks in",
      derivation:
        "Rows across the slope turn runoff sideways around the hill instead of straight down, so water sinks in and soil stays put. Leaving last season's stubble and mulch on the ground helps the same way: cover takes the rain's hit.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:texture:parts-sum",
    group: "18+",
    released: false,
    topicId: "soil:texture-feel",
    tier: "master",
    lessonId: "soil-lesson:texture-feel",
    taughtConcepts: ["parts-sum"],
    source: {"agency": "USDA NRCS", "title": "Soil Survey Manual, Agriculture Handbook 18", "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "e3fe24c42b644fb4782dc4eaedd2249cb666a0bcdfb210f1bbf26071a4854c28",
    objective:
      "After this, an adult learner can work out a missing texture part from the other two, shown by typing the number.",
    standard: "UNVERIFIED",
    why: "Three parts, one whole. The report lists two of them.",
    buildsOn: ["soil-lab:texture:triangle-read"],
    useElsewhere: ["math: parts that add to a whole"],
    answer: {
      prompt: "A lab report lists 25% sand and 45% silt. The three parts make 100%. What percent is clay?",
      choices: [],
      correct: "30",
      derivation: "The parts must add to the whole: 100 − 25 − 45 = 30. The clay part is 30%. The closure constraint also audits laboratory data: fractions that fail to sum to 100 percent signal a reporting or rounding error before classification begins.",
      value: 30,
      kind: "number",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:profile:order",
    group: "18+",
    released: false,
    topicId: "soil:formation-horizons",
    tier: "master",
    lessonId: "soil-lesson:formation-horizons",
    taughtConcepts: ["horizon-order", "profile-reading"],
    source: {"agency": "USDA NRCS", "title": "New Hampshire Soils Handbook", "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "d04087b3d15ad9d8a36e45ff0f7251bd8d82857bc6182f663b4d40900ba57b46",
    objective:
      "After this, an adult learner can name the six horizons top to bottom, shown by a first-try pick of the right list.",
    standard: "UNVERIFIED",
    why: "Six letters name the bands in the hole. Only one list runs top to bottom.",
    buildsOn: ["soil-lab:profile:subsoil", "soil-lab:profile:bedrock"],
    useElsewhere: ["geography: reading the ground under a place on the globe"],
    answer: {
      prompt: "Which list names the layers from the top of the hole to the bottom?",
      choices: ["O, A, E, B, C, R", "O, A, B, E, C, R", "R, C, B, E, A, O", "O, E, A, B, C, R"],
      correct: "O, A, E, B, C, R",
      derivation:
        "Top to bottom: O, the organic layer of leaf litter and humus where it is present; A, the dark topsoil; E, the pale layer where material washed out; B, the subsoil where it gathers; C, broken rock bits; R, solid bedrock. Not every soil has an E layer. Because horizons may be absent, transitional, or subdivided, the sequence is a diagnostic framework rather than a checklist every pedon must complete.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "soil-lab:stewardship:terraces",
    group: "18+",
    released: false,
    topicId: "soil:erosion-conservation",
    tier: "master",
    lessonId: "soil-lesson:erosion-conservation",
    taughtConcepts: ["contour-terraces"],
    source: {"agency": "USDA NRCS", "title": "Conservation Practice Standard 330, Contour Farming", "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "af2139ce7e245f19a1863c65ee6e21c9577b04fa5a4270ed53f8001730a830b3",
    objective:
      "After this, an adult learner can name the practice that cuts a long slope into short steps, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "One long slope, one hard rain, and the soil washes away. What breaks the slope into steps?",
    buildsOn: ["soil-lab:stewardship:contour"],
    useElsewhere: ["geography: stepped fields on hillsides on the globe"],
    answer: {
      prompt: "A long steep slope loses soil in every hard rain. Cutting the slope into short flat steps is called what?",
      choices: ["Level basins", "Terraces", "Contour rows", "Strip cropping"],
      correct: "Terraces",
      derivation:
        "Terraces cut one long slope into short level steps. Water moves slowly along each step instead of racing down, so the soil stays where it belongs. Terracing therefore trades construction and maintenance costs against reduced slope length and runoff velocity, and it fails when outlets and cover are neglected.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];

/**
 * All 70 records: the original 14 plus 56 new across 7 topics
 * (content/, one module per topic — SOC). Teach-first mapping in
 * curriculum/quiz-map.ts; still UNVERIFIED, still dark.
 */
export const SOIL_LAB_RECORDS: SubjectItem[] = [
  ...SOIL_ORIGINAL_RECORDS,
  ...RECORDS_FORMATION_HORIZONS,
  ...RECORDS_TEXTURE_FEEL,
  ...RECORDS_STRUCTURE_COLOR_DRAINAGE,
  ...RECORDS_PH_NUTRIENTS_FERTILITY,
  ...RECORDS_EROSION_CONSERVATION,
  ...RECORDS_LAND_CAPABILITY_USE,
  ...RECORDS_SURVEY_MAPS_SITE,
];

/** The units for the subject module (contract I1 `units`). */
export function soilLabUnits(): UnitItem[] {
  return SOIL_LAB_RECORDS.map(toUnitItem);
}

const TOPIC_ORDER = ["soil:formation-horizons", "soil:texture-feel", "soil:structure-color-drainage",
  "soil:ph-nutrients-fertility", "soil:erosion-conservation", "soil:land-capability-use", "soil:survey-maps-site"];
const TIER_ORDER = ["beginner", "explorer", "field-ready", "master"];
/** Linear teach-first deal: topic by topic, beginner to master,
 * inside each age band. Never field-ready before explorer. */
export function soilDealOrder(records: readonly SubjectItem[]): SubjectItem[] {
  return [...records].sort((a, b) =>
    TOPIC_ORDER.indexOf(a.topicId ?? "") - TOPIC_ORDER.indexOf(b.topicId ?? "") ||
    TIER_ORDER.indexOf(a.tier ?? "") - TIER_ORDER.indexOf(b.tier ?? ""));
}
/** Roster projection for coverage tests only — gameplay deals
 * through gatedItemsForGroup (gameplay.ts), never this list. */
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return soilDealOrder(SOIL_LAB_RECORDS.filter((r) => r.group === group)).map(toUnitItem);
}
