import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Structure, color & drainage — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Basic Soils curriculum (drainage, depth, interpretations). */
export const RECORDS_STRUCTURE_COLOR_DRAINAGE: SubjectItem[] = [
  {
    "id": "soil-lab:structure-color-drainage:crumb-structure",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Good topsoil breaks into soft crumbs in your hand.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "Soil that breaks into soft round crumbs has which structure?",
      "choices": [
        "Granular, crumb-like structure",
        "Platy structure, flat plates stacked in layers",
        "Blocky structure, angular blocks with sharp edges",
        "Single grain, loose particles with no aggregation"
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
    "contentHash": "c0d7e7b61a0a3db74b25b3c593a6c256034ca73f9aaeb49c57daf905a086f02f"
  },
  {
    "id": "soil-lab:structure-color-drainage:munsell-parts",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A color code has three parts, like a tiny address.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:crumb-structure"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "In the code 10YR 3/1, what does the 3 tell you?",
      "choices": [
        "Hue: the color family of the sample",
        "Value: how dark or light it is",
        "Chroma: the strength of the color",
        "Depth of the horizon below the surface"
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
    "contentHash": "6189e1cc8cb7ac5fa90ca7f61ea7fe189b7f6ab7cc2397404a0fd57ac506df1f"
  },
  {
    "id": "soil-lab:structure-color-drainage:dark-means-matter",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One topsoil is nearly black, the next is pale tan.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:munsell-parts"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "A very dark topsoil usually signals what?",
      "choices": [
        "A high clay content washed into the topsoil",
        "Long saturation that stripped iron from the layer",
        "Plenty of decayed plant material",
        "Fresh parent material close to the surface"
      ],
      "correct": "Plenty of decayed plant material",
      "derivation": "Dark colors in topsoil come mostly from organic matter; pale topsoil holds less."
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
    "contentHash": "66ee33d7ed8def04cbbcff5aab4e9ef16172861beaaf52ae3afc1b5c111f0bea"
  },
  {
    "id": "soil-lab:structure-color-drainage:grey-wet",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Gray bands appear deep in the pit wall.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:dark-means-matter"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "Gray colors deep in a profile most often mean what?",
      "choices": [
        "It is rich in organic matter and well aerated",
        "Iron has oxidized and stained it red-brown",
        "It formed from pale parent material only",
        "It stays wet and short of air for long spells"
      ],
      "correct": "It stays wet and short of air for long spells",
      "derivation": "Long wetness strips iron colors away, leaving gray, low-chroma colors."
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
    "contentHash": "4880be18deac901c79d80d3ebded801f0f39171a8314e2875cf69d4ace9df362"
  },
  {
    "id": "soil-lab:structure-color-drainage:mottles-rusty",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Rusty orange spots freckle a gray band.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:grey-wet"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "Rusty mottles in a gray layer tell you what?",
      "choices": [
        "Water level rises and falls there yearly",
        "The layer stays saturated and airless all year",
        "The layer is freely drained and never wets up",
        "Organic matter is concentrated in orange patches"
      ],
      "correct": "Water level rises and falls there yearly",
      "derivation": "Mottles form where wetting and drying alternate: iron rusts orange in air, turns gray when soaked."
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
    "contentHash": "cff0b5bd5f93ebb31eda62b1c60a160a0f73b718b7e884ec30973429cab335d4"
  },
  {
    "id": "soil-lab:structure-color-drainage:drainage-order",
    "group": "18+",
    "objective": "After this, a learner can answer a master Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Drainage classes run from soggy to droughty.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:mottles-rusty"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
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
      "derivation": "Natural drainage class describes how wet soil stays: of these three, poorly drained is wettest and excessively drained driest; very poorly drained is wetter still. Drainage class integrates water-table depth, duration, and frequency, so a single wet observation cannot substitute for the seasonal pattern."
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
    "contentHash": "6afd7b29cd74b7687f387ce0b6c078ad22ec737af0d2d9cfdd9e7751119ce416"
  },
  {
    "id": "soil-lab:structure-color-drainage:permeability-clay",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Water races through one column and crawls through another.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:drainage-order"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "A clay layer lets water through slowly. What is that property called?",
      "choices": [
        "High permeability",
        "Granular structure",
        "Low permeability",
        "High water-holding capacity"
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
    "contentHash": "b8b8afa90ca5d68b408033888b9e025c1258722ae6ebf95fd4443477d9f0cf37"
  },
  {
    "id": "soil-lab:structure-color-drainage:structure-compacted",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Wheels squeeze a wet field again and again.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:permeability-clay"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "What does compaction do to soil structure and water?",
      "choices": [
        "Increases pore space and speeds infiltration",
        "Raises the pH back up toward neutral",
        "Breaks clay particles down into sand grains",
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
    "contentHash": "736b2531d68b75d3d82cf9d12288e0bada070da4cc7038348e7055721fb30fd0"
  },
  {
    "id": "soil-lab:structure-color-drainage:site-drainage-call",
    "group": "10-18",
    "objective": "After this, a learner can answer a master Structure, color & drainage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team reads color, mottles and wetness together.",
    "buildsOn": [
      "soil-lab:structure-color-drainage:structure-compacted"
    ],
    "useElsewhere": [
      "envirothon: Structure, color & drainage station practice"
    ],
    "answer": {
      "prompt": "Gray colors and rusty mottles start shallow, and the pit seeps water. Best drainage call?",
      "choices": [
        "Somewhat poorly to poorly drained, long wet",
        "Moderately well drained, wet only in spring",
        "Well drained, with mottles from parent material",
        "Excessively drained, dry through the profile"
      ],
      "correct": "Somewhat poorly to poorly drained, long wet",
      "derivation": "Shallow gray plus mottles plus seepage is the classic wet-soil signature. Converging redoximorphic evidence outweighs any one indicator, because gray colors alone can also be inherited from parent material."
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
    "contentHash": "2fce3eb1544746c1257f57f4e485617dbc1b4c969ffcd5615f4023e3e3cb5a3a"
  }
];
