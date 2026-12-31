import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Structure, colour & drainage — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Basic Soils curriculum (drainage, depth, interpretations). */
export const RECORDS_STRUCTURE_COLOR_DRAINAGE: SubjectItem[] = [
  {
    "id": "soil-lab:structure-color-drainage:crumb-structure",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Good topsoil breaks into soft crumbs in your hand.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "Soil that breaks into soft round crumbs has which structure?",
      "choices": [
        "Granular, crumb-like structure",
        "Solid single grains with no clumps at all",
        "Flat plates stacked like pages in a book",
        "No structure at all, like loose powder"
      ],
      "correct": "Granular, crumb-like structure",
      "derivation": "Granular structure — crumbs with pore space — lets air, water and roots move well."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "beginner",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "structure-peds"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d3a30aceafb0b420da1eb16dc2b6121e06adf87ad88b3b852f3f769fc8d41548"
  },
  {
    "id": "soil-lab:structure-color-drainage:munsell-parts",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A colour code has three parts, like a tiny address.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:crumb-structure"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "In the code 10YR 3/1, what does the 3 tell you?",
      "choices": [
        "Depth below the surface in centimetres",
        "Value: how dark or light it is",
        "Hue: the colour family of the sample",
        "Chroma: the strength of the colour"
      ],
      "correct": "Value: how dark or light it is",
      "derivation": "Munsell notation is hue value/chroma: 10YR is hue, 3 is value (dark), 1 is chroma (weak)."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "beginner",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "munsell"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "a01777731e83abe4f4b8a14eccf24203fbe74a655ed9788f91e88a7723b4a07e"
  },
  {
    "id": "soil-lab:structure-color-drainage:dark-means-matter",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One topsoil is nearly black, the next is pale tan.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:munsell-parts"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "A very dark topsoil usually signals what?",
      "choices": [
        "Too much sand mixed through the topsoil",
        "Fresh dark paint washed into the ground",
        "Plenty of decayed plant material",
        "Solid bedrock sitting near the surface"
      ],
      "correct": "Plenty of decayed plant material",
      "derivation": "Dark colours in topsoil come mostly from organic matter; pale topsoil holds less."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "beginner",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "color-clues",
      "munsell"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d8c3d874b8d4e8e9d148a1cf2d5d749862b47eb34d41bdd2a8cb102232131e40"
  },
  {
    "id": "soil-lab:structure-color-drainage:grey-wet",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Grey bands appear deep in the pit wall.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:dark-means-matter"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "Grey colours deep in a profile most often mean what?",
      "choices": [
        "The soil is always dry through the year",
        "The soil is rich in lime and chalk below",
        "The soil formed only yesterday morning",
        "It stays wet and short of air for long spells"
      ],
      "correct": "It stays wet and short of air for long spells",
      "derivation": "Long wetness strips iron colours away, leaving grey, low-chroma colours."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "explorer",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "color-clues",
      "drainage-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "a846bb9cb2843173fe05438c5e01421a459b46bc89e9f8bb368f7c61932c0877"
  },
  {
    "id": "soil-lab:structure-color-drainage:mottles-rusty",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Rusty orange spots freckle a grey band.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:grey-wet"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "Rusty mottles in a grey layer tell you what?",
      "choices": [
        "Water level rises and falls there yearly",
        "The soil never gets wet at any season",
        "Someone buried rusty nails everywhere",
        "The layer is solid rock from top to bottom"
      ],
      "correct": "Water level rises and falls there yearly",
      "derivation": "Mottles form where wetting and drying alternate: iron rusts orange in air, greys when soaked."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "explorer",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "mottles",
      "drainage-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "696463a97b1a07d985ec997d6eb1cb0306e6a627fe0556a7a7edb1cf604dbdbe"
  },
  {
    "id": "soil-lab:structure-color-drainage:drainage-order",
    "group": "18+",
    "objective": "After this, a learner can answer a master Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Drainage classes run from soggy to droughty.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:mottles-rusty"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "Which order runs wettest to driest?",
      "choices": [
        "Moderately well drained, excessively drained, poorly drained",
        "Poorly drained, moderately well drained, excessively drained",
        "Excessively drained, poorly drained, well drained",
        "Well drained, excessively drained, poorly drained"
      ],
      "correct": "Poorly drained, moderately well drained, excessively drained",
      "derivation": "Natural drainage class describes how wet soil stays: of these three, poorly drained is wettest and excessively drained driest; very poorly drained is wetter still."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "master",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "drainage-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "f13a7e7252a1fe131c58eb28f920066954c6726c33b2698d3b1d8cf13d828e74"
  },
  {
    "id": "soil-lab:structure-color-drainage:permeability-clay",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Water races through one column and crawls through another.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:drainage-order"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "A clay layer lets water through slowly. What is that property called?",
      "choices": [
        "High pH",
        "Granular structure",
        "Low permeability",
        "High permeability"
      ],
      "correct": "Low permeability",
      "derivation": "Permeability is how fast water moves through soil; clay is slow, sand is fast."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "field-ready",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "permeability"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "7be5ac1203f9a846b7eb4cfe2e4e19f76f5fb969a23539587bc141ded9d403f1"
  },
  {
    "id": "soil-lab:structure-color-drainage:structure-compacted",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Wheels squeeze a wet field again and again.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:permeability-clay"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "What does compaction do to soil structure and water?",
      "choices": [
        "Adds crumbs and air spaces to the soil",
        "Raises the pH back up toward neutral",
        "Turns clay particles into sand grains",
        "Crushes pores, so water and roots move poorly"
      ],
      "correct": "Crushes pores, so water and roots move poorly",
      "derivation": "Compaction destroys crumb structure and pore space, slowing infiltration and root growth."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "field-ready",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "structure-peds",
      "permeability"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "7e5bcb2bb700e99145435990df78807de329b7e6476c8d2191343988824d65cd"
  },
  {
    "id": "soil-lab:structure-color-drainage:site-drainage-call",
    "group": "10-18",
    "objective": "After this, a learner can answer a master Structure, colour & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team reads colour, mottles and wetness together.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:structure-compacted"
    ],
    "useElsewhere": [
      "envirothon: Structure, colour & drainage station practice"
    ],
    "answer": {
      "prompt": "Grey colours and rusty mottles start shallow, and the pit seeps water. Best drainage call?",
      "choices": [
        "Somewhat poorly to poorly drained, long wet",
        "Excessively drained and dry all season",
        "Well drained and droughty through summer",
        "No drainage limit anywhere in the pit"
      ],
      "correct": "Somewhat poorly to poorly drained, long wet",
      "derivation": "Shallow grey plus mottles plus seepage is the classic wet-soil signature."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:structure-color-drainage",
    "tier": "master",
    "lessonId": "soil-lesson:structure-color-drainage",
    "taughtConcepts": [
      "drainage-classes",
      "mottles",
      "color-clues"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Basic Soils curriculum (drainage, depth, interpretations)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Basic_Soils_AK_Curriculm%20-%20UPDATED.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "59549f554b0bb34036130ae611cc7203d2aee1dd030806e03ad3bda510130288"
  }
];
