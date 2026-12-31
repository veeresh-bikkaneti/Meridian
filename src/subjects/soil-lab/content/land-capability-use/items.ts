import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Land capability & use — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Land Capability Classification. */
export const RECORDS_LAND_CAPABILITY_USE: SubjectItem[] = [
  {
    "id": "soil-lab:land-capability-use:class-one-best",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Classes run from few limits to severe limits.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Which capability class has the fewest limits for crops?",
      "choices": [
        "Class 1",
        "Class 4",
        "Class 6",
        "Class 8"
      ],
      "correct": "Class 1",
      "derivation": "Class 1 soils have slight limitations; numbers rise as limits grow to class 8."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "beginner",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "capability-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "9a5730cf3673ea7b46361ebcff01dec3a98cfad883164a5d80946893f81e1d8a"
  },
  {
    "id": "soil-lab:land-capability-use:class-eight",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Some land should never be ploughed at all.",
    "buildsOn": [
      "soil-lab:land-capability-use:class-one-best"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Class 8 land is best left for what?",
      "choices": [
        "Parking lots and paved storage yards",
        "Wildlife, recreation, watershed and scenery",
        "Row crops planted every single year",
        "Septic fields and house foundations"
      ],
      "correct": "Wildlife, recreation, watershed and scenery",
      "derivation": "Class 8 limits preclude commercial plant production; protect it for other uses."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "beginner",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "capability-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "9521621884bfa00419aa05c8c87a6a356a385005a245341aef4189e0a8cbf059"
  },
  {
    "id": "soil-lab:land-capability-use:limiting-factor-rules",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One bad problem can limit a whole site.",
    "buildsOn": [
      "soil-lab:land-capability-use:class-eight"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "What does limiting factor mean?",
      "choices": [
        "The cheapest problem to fix on the whole parcel",
        "The first problem you happen to notice",
        "The worst problem sets how land can be used",
        "The average of all the problems together"
      ],
      "correct": "The worst problem sets how land can be used",
      "derivation": "Capability follows the worst limitation, not the average of good and bad traits."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "beginner",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "limiting-factor"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "9c10d6d2518a822de149b9f966939cdc6f81544eecf6c9d2d6aaede1c0918ae7"
  },
  {
    "id": "soil-lab:land-capability-use:subclass-e",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A small letter after the number names the chief problem.",
    "buildsOn": [
      "soil-lab:land-capability-use:limiting-factor-rules"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "In class 2e, what does the letter e mean?",
      "choices": [
        "Excess water in the soil profile",
        "Shallow, stony soil near bedrock",
        "Cold climate with short seasons",
        "Erosion is the main hazard"
      ],
      "correct": "Erosion is the main hazard",
      "derivation": "Subclasses: e erosion, w wetness, s soil limits like shallow or stony, c climate."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "explorer",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "subclass-letters"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "0acbbc0d7f6813a8d13ce85342893d8c3ee89eb14bb77bcf87bc87ff63b23152"
  },
  {
    "id": "soil-lab:land-capability-use:subclass-w",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A wet low field carries a telling letter.",
    "buildsOn": [
      "soil-lab:land-capability-use:subclass-e"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "In class 3w, what limits the land most?",
      "choices": [
        "Water in or on the soil",
        "Erosion hazard on sloping ground",
        "Stoniness through the root zone",
        "Drought from a dry climate"
      ],
      "correct": "Water in or on the soil",
      "derivation": "The w subclass means wetness interferes with growth or cultivation."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "explorer",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "subclass-letters"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "613aa0e72be865ce3ed44c60b6895b5382c4a54b01d55f85c95f5d7779b9353b"
  },
  {
    "id": "soil-lab:land-capability-use:classes-five-seven",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Mid-to-high classes lean to grass and trees.",
    "buildsOn": [
      "soil-lab:land-capability-use:subclass-w"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Classes 5 to 7 are generally best suited to what?",
      "choices": [
        "Building foundations and septic fields",
        "Pasture, rangeland, forest or wildlife habitat",
        "Intensive row crops planted yearly",
        "Septic absorption fields and driveways"
      ],
      "correct": "Pasture, rangeland, forest or wildlife habitat",
      "derivation": "Class 5 has little or no erosion hazard but other limits; classes 6-7 have severe limits. Classes 5-7 are generally unsuitable for regular cultivation; perennial cover fits."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "explorer",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "capability-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "bc2f2839cef6e9a10d70a05677a5413f233cfdda33fd7308e86c3b3ed6936728"
  },
  {
    "id": "soil-lab:land-capability-use:septic-suitability",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Wastewater must soak in slowly enough to be cleaned.",
    "buildsOn": [
      "soil-lab:land-capability-use:classes-five-seven"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Which site suits a septic absorption field best?",
      "choices": [
        "Floodplain clay that ponds after every rain",
        "Coarse sand that drains instantly to groundwater",
        "Deep, moderately permeable, well-drained soil",
        "Shallow soil sitting right over bedrock"
      ],
      "correct": "Deep, moderately permeable, well-drained soil",
      "derivation": "Septic fields need moderate permeability, depth, and separation from water table and rock."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "field-ready",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "suitability"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "cd26f93f4655ffa99bcbdd1b7441dacdb80ca3b5490585a2f7d588a8b0a3acf5"
  },
  {
    "id": "soil-lab:land-capability-use:building-suitability",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Foundations dislike wet, shrinking, flooding ground.",
    "buildsOn": [
      "soil-lab:land-capability-use:septic-suitability"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Which soil is riskiest for a house foundation?",
      "choices": [
        "Deep, well-drained loam on a gentle slope",
        "Firm gravelly soil safely above flooding",
        "Stable, dry soil with good drainage below",
        "Wet shrink-swell clay in a flood-prone low spot"
      ],
      "correct": "Wet shrink-swell clay in a flood-prone low spot",
      "derivation": "Wetness, shrink-swell clay and flooding are severe building limitations."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "field-ready",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "suitability",
      "limiting-factor"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "5a35dc5fabdfc70da92d788c1701ec5069ea240b4c13a48752aeba55b956e67a"
  },
  {
    "id": "soil-lab:land-capability-use:prime-farmland",
    "group": "10-18",
    "objective": "After this, a learner can answer a master Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Some farmland is too good to pave without thought.",
    "buildsOn": [
      "soil-lab:land-capability-use:building-suitability"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Prime farmland means what?",
      "choices": [
        "Land best suited to crops, with few limits",
        "Land nearest a city and its markets",
        "Land with the steepest slope in the county",
        "Land that floods most years in spring"
      ],
      "correct": "Land best suited to crops, with few limits",
      "derivation": "Prime farmland combines good soil, water and climate for sustained crop production."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "master",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "prime-farmland",
      "capability-classes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "cbdacdd87bacb69cbffcab9739e8da8067bb06d22f1d5f5b357a40d25df6cd9b"
  },
  {
    "id": "soil-lab:land-capability-use:site-recommend-defend",
    "group": "18+",
    "objective": "After this, a learner can answer a master Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One parcel, three uses, and a team must defend the map.",
    "buildsOn": [
      "soil-lab:land-capability-use:prime-farmland"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Parcel: flat class 2 loam, wet class 5w low spot, steep class 7 slope. Best plan?",
      "choices": [
        "Pave the class 2 loam for parking first",
        "Crops on class 2, buffer the wet spot, trees on steep",
        "Crops on the steep slope, house in wet spot",
        "Put the septic field in the wet low spot"
      ],
      "correct": "Crops on class 2, buffer the wet spot, trees on steep",
      "derivation": "Match use to capability: farm the capable land, protect wet and steep land with perennial cover."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:land-capability-use",
    "tier": "master",
    "lessonId": "soil-lesson:land-capability-use",
    "taughtConcepts": [
      "land-use-decision",
      "capability-classes",
      "suitability"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Land Capability Classification",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-11/Land_Judging_Handbook.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "6c508cba655948da30c2e95d6f083b9ab5a6a387ed0ad7597110924e7c2a1505"
  }
];
