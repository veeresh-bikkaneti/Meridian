/**
 * Water & Watershed records — the single validated content
 * source for the subject (dark slice).
 *
 * Fourteen original items across the five topics the brief
 * names — detective cases, watershed divides, stream order,
 * water-quality readings, physical stewardship — in deal
 * order per band (7-10: 4, 10-18: 7, 18+: 3). Every fact
 * comes from a public-domain USGS, EPA or USDA-NRCS source
 * listed in SOURCES.md; every record carries
 * `standard: "UNVERIFIED"` and `provenance: "UNVERIFIED"`
 * because no educator has signed a rubric for this subject
 * yet. No record has a numeric answer, so no row needs the
 * typed-number kind; the computed items (stream order,
 * drainage, readings, detective cases) store their correct
 * choice as a literal, and validate.ts checks it against
 * the pure functions in ./answers.ts.
 *
 * Zero biology (owner ruling): no organisms, microbes,
 * food webs or life-science codes anywhere in these rows.
 * Dissolved oxygen is a chemistry reading only. Buffer
 * strips are described by ground and flow, never plants
 * or roots — the source words are flagged in SOURCES.md.
 * Numbers live only in the question prompt and the answer,
 * never in the lead (why).
 *
 * Deal order: WATER_WATERSHED_ITEM_IDS below — the live
 * slice, in deal order per band.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
import { AQUATIC_RECORDS } from "./aquatic/items.ts";

export { SubjectItemSchema } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };

/** The live slice, in deal order per band (7-10: 4, 10-18: 7, 18+: 3). */
export const WATER_WATERSHED_ITEM_IDS: readonly string[] = [
  // 7-10
  "water-watershed:watershed:divide",
  "water-watershed:watershed:rain-path",
  "water-watershed:stream-order:first",
  "water-watershed:readings:cloudy",
  // 10-18
  "water-watershed:detective:field",
  "water-watershed:detective:road",
  "water-watershed:stream-order:unequal",
  "water-watershed:stream-order:three-level",
  "water-watershed:watershed:two-outlets",
  "water-watershed:readings:ph",
  "water-watershed:readings:oxygen",
  // 18+
  "water-watershed:detective:construction",
  "water-watershed:stewardship:detention",
  "water-watershed:stewardship:buffer",
];

const BASE_RECORDS: SubjectItem[] = [
  {
    id: "water-watershed:watershed:divide",
    group: "7-10",
    released: false,
    topicId: "water:watersheds",
    tier: "beginner",
    lessonId: "water-lesson-1",
    taughtConcepts: ["watershed","outlet"],
    source: {"agency":"USGS","title":"watersheds and drainage basins","url":"https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "2b0c1c5215d80dbdb33146bd7b77ee4cab28ddd4893bb67eda46ff64651653a3",
    objective:
      "After this, a child can name the high ground that splits rain between two valleys, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "Rain falls on high ground. Some of it runs down one side, some down the other. What decides which way each drop goes?",
    buildsOn: [],
    useElsewhere: ["geography: ridges and valleys on the globe"],
    answer: {
      prompt:
        "Rain falls on a ridge between two valleys. Some of it runs down one side, some down the other. What is the ridge called?",
      choices: ["A drainage divide", "A river mouth", "A reservoir"],
      correct: "A drainage divide",
      derivation:
        "The high ground that splits rain between two valleys is called the drainage divide — one side drains to one valley, the other side to the other.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:watershed:rain-path",
    group: "7-10",
    released: false,
    topicId: "water:watersheds",
    tier: "beginner",
    lessonId: "water-lesson-1",
    taughtConcepts: ["runoff","infiltration"],
    source: {"agency":"USGS","title":"watersheds and drainage basins","url":"https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "0703f3a55e223f84dc16adba326034c9a4023b4121f914faf11d90a898eb4970",
    objective:
      "After this, a child can say where rain goes fastest — off hard ground into a storm drain — shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "Rain falls on hard flat ground and on soft grassy ground. Where does the rain go fastest?",
    buildsOn: ["water-watershed:watershed:divide"],
    useElsewhere: ["geography: towns and rivers on the globe"],
    answer: {
      prompt:
        "Rain falls on a parking lot and on a grassy field. The lot is hard and flat, the field is soft. Where does the rain run off fastest?",
      choices: ["Into the storm drain", "Into the grassy field", "Up into the clouds"],
      correct: "Into the storm drain",
      derivation:
        "Hard ground like a parking lot is a fast lane for rain — it runs off into storm drains that drain straight into the creek, while soft ground soaks some of it in.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:stream-order:first",
    group: "7-10",
    released: false,
    topicId: "water:streams-wetlands",
    tier: "beginner",
    lessonId: "water-lesson-2",
    taughtConcepts: ["stream-order"],
    source: {"agency":"NOAA Fisheries","title":"iteminfo","url":"https://maps.fisheries.noaa.gov/server/rest/services/WCR/National_Hydrography_Dataset/MapServer/info/iteminfo"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "8d6bcfb76b9000dfce6ab46439d4cc47cc6003f46d6ff92957b308c55fb60aab",
    objective:
      "After this, a child can say what order two joining headwater streams make, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "Tiny streams meet at the top of a hill. They join and flow on as one. What number does the joined stream get?",
    buildsOn: [],
    useElsewhere: ["geography: rivers joining on the globe"],
    answer: {
      prompt:
        "Two tiny headwater streams join into one stream. Headwater streams are order 1. What order is the joined stream?",
      choices: ["Order 2", "Order 1", "Order 3"],
      correct: "Order 2",
      derivation:
        "Two order-1 streams joining make an order-2 stream — equal orders join one higher.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:readings:cloudy",
    group: "7-10",
    released: false,
    topicId: "water:quality",
    tier: "beginner",
    lessonId: "water-lesson-3",
    taughtConcepts: ["turbidity"],
    source: {"agency":"USGS","title":"turbidity and water","url":"https://www.usgs.gov/special-topics/water-science-school/science/turbidity-and-water"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "3377ac434a47dcb5deb0daedd268c5c4d094b4a1e034794665770d5268aee4ec",
    objective:
      "After this, a child can read a turbidity meter and say whether the downstream water is cloudier, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "The creek ran clear this morning. After the rain it looks brown and cloudy. What changed in the water?",
    buildsOn: [],
    useElsewhere: ["everyday: reading a creek meter on screen"],
    answer: {
      prompt:
        "Rain washes soil into the creek. A meter reads the cloudiness: 4 NTU upstream and 60 NTU downstream. What does the downstream reading show?",
      choices: ["Higher than upstream", "Lower than upstream", "The same as upstream"],
      correct: "Higher than upstream",
      derivation:
        "Turbidity is the cloudiness of water. After rain, soil washes in and the downstream reading climbs above the upstream one.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:detective:field",
    group: "10-18",
    released: false,
    topicId: "water:pollution-ogallala",
    tier: "explorer",
    lessonId: "water-lesson-6",
    taughtConcepts: ["nonpoint-source","runoff"],
    source: {"agency":"EPA","title":"what nonpoint source","url":"https://www.epa.gov/nps/what-nonpoint-source"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "dea0a64d63b2ae285320a85273b5064bd438a7003f729dd06e61cc99d7e0536c",
    objective:
      "After this, a learner can match a nitrate rise to the field beside the creek, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "A creek runs past a wood, a field, and a car park. The nitrate reading climbs along the way. Which stretch caused the climb?",
    buildsOn: [],
    useElsewhere: ["geography: fields and rivers on the globe"],
    answer: {
      prompt:
        "A creek runs past a wood, a fertilised field, and a car park. Nitrate reads 1 mg/L after the wood, 9 mg/L after the field, and 9 mg/L after the car park. Which land use polluted the creek?",
      choices: ["The wood", "The car park", "The fertilised field", "Both the field and the car park equally"],
      correct: "The fertilised field",
      derivation:
        "Nitrate climbs only after the field — fertiliser washes off fields into the creek. The wood and the car park sit where the reading is still low.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:detective:road",
    group: "10-18",
    released: false,
    topicId: "water:pollution-ogallala",
    tier: "explorer",
    lessonId: "water-lesson-6",
    taughtConcepts: ["runoff","conductivity"],
    source: {"agency":"EPA","title":"what nonpoint source","url":"https://www.epa.gov/nps/what-nonpoint-source"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "10520d8169dca623c389949a4d32eea64b1fcf9cc80f8ff9f764b52eaa617388",
    objective:
      "After this, a learner can match a conductivity jump to the road beside the creek, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "A creek runs past a meadow, a road, and a wood. One reading jumps along the way. Which stretch caused the jump?",
    buildsOn: ["water-watershed:detective:field"],
    useElsewhere: ["everyday: road salt in winter, on screen"],
    answer: {
      prompt:
        "A creek runs past a meadow, a road, and a wood. Conductivity reads 110 µS/cm after the meadow, 900 µS/cm after the road, and 900 µS/cm after the wood. Which land use polluted the creek?",
      choices: ["The meadow", "The wood", "Both the road and the wood equally", "The road"],
      correct: "The road",
      derivation:
        "Conductivity climbs only after the road — road salt washes off the road into the creek in winter. The meadow and the wood sit where the reading is still low.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:stream-order:unequal",
    group: "10-18",
    released: false,
    topicId: "water:streams-wetlands",
    tier: "explorer",
    lessonId: "water-lesson-2",
    taughtConcepts: ["stream-order"],
    source: {"agency":"NOAA Fisheries","title":"iteminfo","url":"https://maps.fisheries.noaa.gov/server/rest/services/WCR/National_Hydrography_Dataset/MapServer/info/iteminfo"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "f872110dd7c90277e8a98869af9017ae610e5fb92191aa7129c877ba6705b20d",
    objective:
      "After this, a learner can say what order a big stream keeps when a small one joins, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "A big stream meets a tiny one. The big one keeps flowing on. Does its number change?",
    buildsOn: ["water-watershed:stream-order:first"],
    useElsewhere: ["geography: big rivers and small streams on the globe"],
    answer: {
      prompt:
        "A stream of order 3 meets a stream of order 1. They join into one stream. What order is the joined stream?",
      choices: ["Order 3", "Order 4", "Order 1", "Order 2"],
      correct: "Order 3",
      derivation:
        "When streams of different orders join, the joined stream keeps the higher order — the small stream does not raise it.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:stream-order:three-level",
    group: "10-18",
    released: false,
    topicId: "water:streams-wetlands",
    tier: "field-ready",
    lessonId: "water-lesson-2",
    taughtConcepts: ["stream-order"],
    source: {"agency":"NOAA Fisheries","title":"iteminfo","url":"https://maps.fisheries.noaa.gov/server/rest/services/WCR/National_Hydrography_Dataset/MapServer/info/iteminfo"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "7602473e40017108d9161c4410b796bf92fc2908d28c50f2c95f14f0440f26a6",
    objective:
      "After this, a learner can work out the order of a whole stream network, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "Little streams join in pairs, then the pairs join, then one more joins. What number does the creek carry out?",
    buildsOn: ["water-watershed:stream-order:unequal"],
    useElsewhere: ["math: counting branches in a network, on screen"],
    answer: {
      prompt:
        "Headwater streams A, B, C, D and E are all order 1. A and B join, C and D join, then those two join, then E joins. What order is the stream at the outlet?",
      choices: ["Order 2", "Order 3", "Order 4", "Order 5"],
      correct: "Order 3",
      derivation:
        "Two pairs make two order-2 streams; the pairs joining make order 3; E joining last does not raise it.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:watershed:two-outlets",
    group: "10-18",
    released: false,
    topicId: "water:watersheds",
    tier: "field-ready",
    lessonId: "water-lesson-1",
    taughtConcepts: ["watershed","outlet","drainage-area"],
    source: {"agency":"USGS","title":"watersheds and drainage basins","url":"https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "204964f386859a41e6a3e75c32890608b1724710eef461fd6a98a32f6c927ca4",
    objective:
      "After this, a learner can trace rain downhill across a height grid to the outlet it reaches, shown by tapping the whole path.",
    standard: "UNVERIFIED",
    why: "Rain falls on a ridge top. Two valleys wait below, one on each side. Which valley does the rain reach?",
    buildsOn: ["water-watershed:watershed:divide"],
    useElsewhere: ["geography: valleys and outlets on the globe"],
    answer: {
      prompt:
        "Rain falls on the ridge cell at the top of a height grid. Water always runs to the lowest neighbour. Which outlet does the rain reach — the west outlet or the east outlet?",
      choices: ["The west outlet", "It stays on the ridge", "The east outlet", "It splits evenly to both outlets"],
      correct: "The east outlet",
      derivation:
        "Water runs downhill to the lowest neighbour at each step. From the ridge cell the lowest neighbour leads down the east side, so the rain reaches the east outlet.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:readings:ph",
    group: "10-18",
    released: false,
    topicId: "water:quality",
    tier: "explorer",
    lessonId: "water-lesson-3",
    taughtConcepts: ["ph"],
    source: {"agency":"USGS","title":"ph and water","url":"https://www.usgs.gov/water-science-school/science/ph-and-water"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "4464fa5fae91a4e7d33268f870283d73c1931b2c13b5c619d3adca439c520959",
    objective:
      "After this, a learner can say whether a pH reading is acidic, neutral or alkaline, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "A sample of creek water is tested. The meter shows a number below the middle of the scale. What does that number mean?",
    buildsOn: [],
    useElsewhere: ["chemistry: acids and bases, on screen"],
    answer: {
      prompt:
        "A creek sample reads pH 5. The pH scale runs from 0 to 14, with 7 in the middle. What is the sample?",
      choices: ["Neutral", "Alkaline", "Slightly alkaline", "Acidic"],
      correct: "Acidic",
      derivation:
        "Below 7 is acidic. Each step down the scale is ten times more acidic, so pH 5 is ten times more acidic than pH 6.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:readings:oxygen",
    group: "10-18",
    released: false,
    topicId: "water:quality",
    tier: "explorer",
    lessonId: "water-lesson-3",
    taughtConcepts: ["dissolved-oxygen","hypoxia"],
    source: {"agency":"USGS","title":"dissolved oxygen and water","url":"https://www.usgs.gov/special-topics/water-science-school/science/dissolved-oxygen-and-water"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "535ac51800d38282a2456be31fb1e9858706bb064d0b7d87869504fb527369a7",
    objective:
      "After this, a learner can say whether a dissolved-oxygen reading is hypoxic, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "A creek sample is tested for the oxygen gas mixed into the water. The reading comes back very low. What is the water called?",
    buildsOn: ["water-watershed:readings:cloudy"],
    useElsewhere: ["chemistry: gases mixed in water, on screen"],
    answer: {
      prompt:
        "A creek sample reads 1.5 mg/L of dissolved oxygen. The USGS calls water below 2 mg/L hypoxic. What is this sample?",
      choices: ["Hypoxic", "Normal for summer water", "Frozen", "Supersaturated with oxygen"],
      correct: "Hypoxic",
      derivation:
        "Dissolved oxygen below 2 mg/L is hypoxic — low in oxygen. This sample reads 1.5 mg/L, below the line.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:detective:construction",
    group: "18+",
    released: false,
    topicId: "water:pollution-ogallala",
    tier: "field-ready",
    lessonId: "water-lesson-6",
    taughtConcepts: ["turbidity","runoff"],
    source: {"agency":"EPA","title":"what nonpoint source","url":"https://www.epa.gov/nps/what-nonpoint-source"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "65d1cc2371a89c0b818b76378e38a72b6b1c3ed016aa66a99d0374c8eb982426",
    objective:
      "After this, an adult learner can match a turbidity jump to the bare slope beside the creek, shown by a first-try pick.",
    standard: "UNVERIFIED",
    why: "A creek runs past a wood, a bare slope, and a meadow. The water turns cloudy along the way. Which stretch caused it?",
    buildsOn: ["water-watershed:readings:cloudy", "water-watershed:detective:road"],
    useElsewhere: ["geography: building sites near rivers, on screen"],
    answer: {
      prompt:
        "A creek runs past a wood, a bare construction slope, and a meadow. Turbidity reads 6 NTU after the wood, 80 NTU after the slope, and 80 NTU after the meadow. Which land use polluted the creek?",
      choices: ["The meadow", "The construction slope", "The wood", "Both the slope and the meadow equally"],
      correct: "The construction slope",
      derivation:
        "Turbidity — cloudiness from stirred-up sediment — jumps only after the bare slope. Rain washes soil off the bare ground into the creek.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:stewardship:detention",
    group: "18+",
    released: false,
    topicId: "water:monitoring-policy",
    tier: "field-ready",
    lessonId: "water-lesson-7",
    taughtConcepts: ["stormwater","detention"],
    source: {"agency":"EPA","title":"nps ordinanceuments grandtra","url":"https://www.epa.gov/sites/default/files/2015-12/documents/nps-ordinanceuments-grandtra.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "030527217194a580260d878f3756ddddc348da26436d8c72adf1d03ce60c0e55",
    objective:
      "After this, an adult learner can say what a detention basin does to the creek's peak flow, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "A storm fills a creek fast. A wide hollow beside the creek holds some of the storm water back. What does the creek see downstream?",
    buildsOn: ["water-watershed:watershed:rain-path"],
    useElsewhere: ["geography: storm water in towns, on screen"],
    answer: {
      prompt:
        "A detention basin holds storm water for a while and lets it out slowly at a set rate. What does the creek downstream see after a storm?",
      choices: ["A higher peak flow", "No water at all", "A lower peak flow", "The same peak flow, only later"],
      correct: "A lower peak flow",
      derivation:
        "Holding the water back and releasing it slowly spreads the storm out, so the highest flow the creek sees is lower.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "water-watershed:stewardship:buffer",
    group: "18+",
    released: false,
    topicId: "water:pollution-ogallala",
    tier: "master",
    lessonId: "water-lesson-6",
    taughtConcepts: ["riparian-buffer","runoff"],
    source: {"agency":"USDA NRCS","title":"WaterQualityPractices","url":"https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf"},
    educatorVerdict: "UNVERIFIED",
    contentHash: "6ea9b59e1e9f493ea7baa77da74a2fd2ca32f10841f495450b02f52653586a3e",
    objective:
      "After this, an adult learner can say what a strip of rough ground does to runoff, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "Rain runs off a field toward a creek. A strip of rough ground lies between the field and the bank. What does the strip do to the running water?",
    buildsOn: ["water-watershed:stewardship:detention"],
    useElsewhere: ["geography: fields beside rivers, on screen"],
    answer: {
      prompt:
        "A strip of rough ground lies between a field and a creek bank. Rain runs across it toward the creek. What does the strip do?",
      choices: ["Speeds it up toward the creek", "Stops the rain from falling", "Traps all the rain so none reaches the creek", "Slows it down so sediment settles"],
      correct: "Slows it down so sediment settles",
      derivation:
        "Rough ground slows the runoff, and slow water drops the sediment it carries before it reaches the creek.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];

/** The one stage item: the height-grid trace. */
export const FLOW_TRACE_ITEM_ID = "water-watershed:watershed:two-outlets";

/** Projection of a record to its UnitItem (contract I2) shape. */
export const toUnitItem = (record: SubjectItem): UnitItem => ({
  id: record.id,
  group: record.group,
  objective: record.objective,
  standard:
    record.standard === "UNVERIFIED"
      ? "UNVERIFIED"
      : { code: record.standard.code, source: record.standard.source },
  why: record.why,
  buildsOn: [...record.buildsOn],
  useElsewhere: [...record.useElsewhere],
});

/** 14 original + 56 Envirothon aquatic = 70, dark. */
export const WATER_WATERSHED_RECORDS: SubjectItem[] = [...BASE_RECORDS, ...AQUATIC_RECORDS];

const projectAnswer = (answer: SubjectAnswer): SubjectAnswer => {
  const out: SubjectAnswer = {
    prompt: answer.prompt,
    choices: [...answer.choices],
    correct: answer.correct,
    derivation: answer.derivation,
  };
  if (answer.value !== undefined) out.value = answer.value;
  if (answer.kind !== undefined) out.kind = answer.kind;
  if (answer.followUp !== undefined) out.followUp = projectAnswer(answer.followUp);
  return out;
};

/** Projection of a record's answer to the shared answer shape. */
export const toAnswerEntry = (record: SubjectItem): SubjectAnswer =>
  projectAnswer(record.answer);

/** The live units for the subject module (contract I1 `units`). */
export const waterWatershedUnits = (): UnitItem[] =>
  WATER_WATERSHED_RECORDS.map(toUnitItem);

/** Live items for one age band, in deal order. */
export const itemsForGroup = (group: AgeGroup): UnitItem[] =>
  waterWatershedUnits().filter((item) => item.group === group);
