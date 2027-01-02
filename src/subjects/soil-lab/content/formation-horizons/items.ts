import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Soil formation & horizons — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS New Hampshire Soils Handbook. */
export const RECORDS_FORMATION_HORIZONS: SubjectItem[] = [
  {
    "id": "soil-lab:formation-horizons:formation-five",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Soil is made slowly, by more than one helper working together.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "Which list names helpers that make soil over time?",
      "choices": [
        "Climate, life, land shape, parent material, time",
        "Climate and parent material only, with no time needed",
        "Living things and land shape, acting in one season",
        "Parent material and time, with climate playing no part"
      ],
      "correct": "Climate, life, land shape, parent material, time",
      "derivation": "Soil forms from climate, organisms, relief (land shape), parent material, and time — all five together."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "beginner",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "formation-factors"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "15e37c6f5037fb1d8bcf88c4eabc98d3c22e03cf89560d0d0e3991c5e643f5a0"
  },
  {
    "id": "soil-lab:formation-horizons:a-horizon-dark",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "The top mineral band is the darkest one in the pit.",
    "buildsOn": [
      "soil-lab:formation-horizons:formation-five"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "Why is the A horizon usually dark?",
      "choices": [
        "It holds the most clay washed down from above",
        "It holds the most decayed plant material",
        "It is dark because it stays saturated all year",
        "It contains the least organic matter in the profile"
      ],
      "correct": "It holds the most decayed plant material",
      "derivation": "Decayed plant material darkens the A horizon, the mineral topsoil where most roots feed."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "field-ready",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "topsoil-subsoil",
      "horizon-order"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "87eea3cb336db35bf923f589fbb5a9e6bdae32ef00f22345a882f10cc54f48de"
  },
  {
    "id": "soil-lab:formation-horizons:e-horizon-pale",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One pale band looks washed out compared with its neighbors.",
    "buildsOn": [
      "soil-lab:formation-horizons:a-horizon-dark"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "A pale, light-gray band sits under the topsoil. Which horizon is it most likely to be?",
      "choices": [
        "Layer R",
        "Layer O",
        "Layer E",
        "Layer B"
      ],
      "correct": "Layer E",
      "derivation": "E is the pale layer material has washed out of, leaving light colors behind."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "explorer",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "horizon-order",
      "profile-reading"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "c46274cb4d09c5b37902adebba75c80e9dff0f2ffae03053c2af2b6a7dc75d87"
  },
  {
    "id": "soil-lab:formation-horizons:c-horizon-parent",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Below the gathered band, the digging turns gritty.",
    "buildsOn": [
      "soil-lab:formation-horizons:e-horizon-pale"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "What is the C horizon mostly made of?",
      "choices": [
        "Dark topsoil rich in decayed plant matter",
        "Solid bedrock that cannot be dug by hand",
        "The pale layer where material washed out",
        "Broken parent material, little changed"
      ],
      "correct": "Broken parent material, little changed",
      "derivation": "C is substratum: weathered parent material above bedrock, little affected by surface processes."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "explorer",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "parent-material"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "0bd6bf260a684d9d800b1f2078bc645cc33c8206fdd3079825026d1f57e19cf4"
  },
  {
    "id": "soil-lab:formation-horizons:hilltop-vs-hollow",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Two pits, one high and one in a dip, tell different stories.",
    "buildsOn": [
      "soil-lab:formation-horizons:c-horizon-parent"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "Which spot usually has thinner, drier soil?",
      "choices": [
        "The hilltop crest",
        "The low hollow where water collects",
        "Both, because slope position changes nothing",
        "The flat shoulder midway down the slope"
      ],
      "correct": "The hilltop crest",
      "derivation": "Crests shed water and lose material, so soils stay thinner; hollows collect water and sediment."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "field-ready",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "landscape-position",
      "formation-factors"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "de02236d93d3a5553fbe01cb8e6cbcff0ab5817dcb6e87500fa79067e50e1c14"
  },
  {
    "id": "soil-lab:formation-horizons:profile-defend",
    "group": "18+",
    "objective": "After this, a learner can answer a master Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team must defend a site reading from one pit wall.",
    "buildsOn": [
      "soil-lab:formation-horizons:hilltop-vs-hollow"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "A pit shows thick dark A, no E, a browner dense B, then broken rock at depth. What is the best reading?",
      "choices": [
        "A young profile with only a thin A over C",
        "Deep, developed profile; material gathered in B",
        "A wet profile where gray colors dominate B",
        "A truncated profile with B exposed at the surface"
      ],
      "correct": "Deep, developed profile; material gathered in B",
      "derivation": "Thick dark A plus a developed B over C shows long formation in place; a missing E is normal in many soils. The inference weighs horizon thickness, color, and consistence together, since any single property could also reflect parent material or drainage."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "master",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "profile-reading",
      "landscape-position"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "e50251af2a10b0b28a4fc57ca4961218b787f29bac372ce1f490dfab0460f86e"
  }
];
