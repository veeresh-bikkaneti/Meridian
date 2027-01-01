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
        "Class 1 (I)",
        "Class 4 (IV)",
        "Class 6 (VI)",
        "Class 8 (VIII)"
      ],
      "correct": "Class 1 (I)",
      "derivation": "Class 1 (I) soils have slight limitations; numbers rise as limits grow to class 8 (VIII)."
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
    "contentHash": "d87204415ca5d7faddbe1cd7c4816abcb1a87093aa1a19e79ec8f4d0c67dc853"
  },
  {
    "id": "soil-lab:land-capability-use:class-eight",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Some land should never be plowed at all.",
    "buildsOn": [
      "soil-lab:land-capability-use:class-one-best"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "Class 8 (VIII) land is best left for what?",
      "choices": [
        "Pasture with moderate grazing limits",
        "Wildlife, recreation, watershed and scenery",
        "Row crops with special conservation practices",
        "Forest production with careful harvest"
      ],
      "correct": "Wildlife, recreation, watershed and scenery",
      "derivation": "Class 8 (VIII) limits preclude commercial plant production; protect it for other uses."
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
    "contentHash": "3997a069accb4ff4f0583b37491731dc1fe08494a551a02b4cc927d49ffa90fd"
  },
  {
    "id": "soil-lab:land-capability-use:limiting-factor-rules",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Land capability & use question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One severe limit can shape a whole site.",
    "buildsOn": [
      "soil-lab:land-capability-use:class-eight"
    ],
    "useElsewhere": [
      "envirothon: Land capability & use station practice"
    ],
    "answer": {
      "prompt": "What does limiting factor mean?",
      "choices": [
        "The average of all the problems together",
        "The limitation that is cheapest to correct",
        "The worst problem sets how land can be used",
        "The first limitation noticed during the visit"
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
    "contentHash": "2fbe5169b51afafd3517516d1293b8da63d61516abefde18dc1c453540165b01"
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
      "prompt": "In class 2 (IIe), what does the letter e mean?",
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
    "contentHash": "e7b935632e7d9f1bd76120afd0465bca0d86ffe28b66d35dc1277c9b3a766aa1"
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
      "prompt": "In class 3 (IIIw), what limits the land most?",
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
    "contentHash": "31c94ddedef3ef1a3a3d65b43b22a2129d89ae4cbf030f6749af8b1cf2cddd05"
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
      "prompt": "Classes 5 to 7 (V to VII) are generally best suited to what?",
      "choices": [
        "Row crops with moderate conservation practices",
        "Pasture, rangeland, forest or wildlife habitat",
        "Building foundations and septic fields",
        "Intensive cultivation with drainage installed"
      ],
      "correct": "Pasture, rangeland, forest or wildlife habitat",
      "derivation": "Class 5 (V) has little or no erosion hazard but other limits; classes 6-7 (VI-VII) have severe limits. Classes 5-7 are generally unsuitable for regular cultivation; perennial cover fits."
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
    "contentHash": "c922b05e24b30b861c82d5b073662ee36a05ea65608b28c32f4781dea7d52546"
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
        "Coarse sand that drains instantly to groundwater",
        "Shallow soil sitting right over bedrock",
        "Deep, moderately permeable, well-drained soil",
        "Floodplain clay that ponds after every rain"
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
    "contentHash": "ede1d9f47c3ec035974c7e2bfbef86a7b3428264a852a1ab52750d66e87c45a7"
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
        "Land in capability Class I only, whatever its climate",
        "Land nearest a city and its markets",
        "Land that floods most years in spring"
      ],
      "correct": "Land best suited to crops, with few limits",
      "derivation": "Prime farmland combines good soil, water and climate for sustained crop production. Prime farmland status therefore combines soil properties with climate, moisture supply, and availability, and it can be lost to development even where capability remains high."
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
    "contentHash": "cce77a7830d27e13293b557702a73b201cf8b768932182234528b2f6db3b81ac"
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
      "prompt": "Parcel: flat class 2 (II) loam, wet class 5 (Vw) low spot, steep class 7 (VII) slope. Best plan?",
      "choices": [
        "Crops on the flat loam and the wet low spot",
        "Crops on class 2 (II), buffer the wet spot, trees on steep",
        "Pasture on the flat loam, crops on the steep slope",
        "House and septic field together in the wet low spot"
      ],
      "correct": "Crops on class 2 (II), buffer the wet spot, trees on steep",
      "derivation": "Match use to capability: farm the capable land, protect wet and steep land with perennial cover. The allocation follows the limiting factor on each parcel rather than averaging capability across the farm, which would misplace every use."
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
    "contentHash": "290f202987985bb503b20527627dd8751aa35cc981006e22c7244ba3809c6f5a"
  }
];
