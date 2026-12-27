import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Texture & feel — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Soil Survey Manual, Agriculture Handbook 18. */
export const RECORDS_TEXTURE_FEEL: SubjectItem[] = [
  {
    "id": "soil-lab:texture-feel:ribbon-long",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Texture & feel question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Moist soil squeezes out between thumb and finger like a ribbon.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Texture & feel station practice"
    ],
    "answer": {
      "prompt": "A moist pinch makes a long, sticky ribbon. Which part is plentiful?",
      "choices": [
        "Gravel",
        "Silt only",
        "Clay",
        "Sand"
      ],
      "correct": "Clay",
      "derivation": "Long sticky ribbons are the clay signal; sand makes no ribbon and silt only a short flaky one."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:texture-feel",
    "tier": "beginner",
    "lessonId": "soil-lesson:texture-feel",
    "taughtConcepts": [
      "ribbon-test",
      "particle-sizes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "12068dd09fcad670f5dae24c4bc94e575684949fac66ed398f0476d905ca1eb8"
  },
  {
    "id": "soil-lab:texture-feel:ball-crumbles",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Texture & feel question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One pinch will not even hold a ball shape.",
    "buildsOn": [
      "soil-lab:texture-feel:ribbon-long"
    ],
    "useElsewhere": [
      "envirothon: Texture & feel station practice"
    ],
    "answer": {
      "prompt": "A moist pinch feels gritty and will not form a ball. What is it mostly?",
      "choices": [
        "Clay",
        "Loam",
        "Silt",
        "Sand"
      ],
      "correct": "Sand",
      "derivation": "Sand feels gritty, is not sticky, and does not hold a ball or ribbon."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:texture-feel",
    "tier": "beginner",
    "lessonId": "soil-lesson:texture-feel",
    "taughtConcepts": [
      "ribbon-test"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "cb10a37e842025b91808d5db9ca91328fdee80a1aaaaf1c54eb6feb87c559ad2"
  },
  {
    "id": "soil-lab:texture-feel:silt-flour",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Texture & feel question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One pile dusts your fingers pale.",
    "buildsOn": [
      "soil-lab:texture-feel:ball-crumbles"
    ],
    "useElsewhere": [
      "envirothon: Texture & feel station practice"
    ],
    "answer": {
      "prompt": "Which feel matches silt?",
      "choices": [
        "Smooth like flour, with a short flaky ribbon",
        "Gritty and crunchy between the fingers",
        "Very sticky, with a long ribbon forming",
        "Hard and sharp like tiny pebbles feel"
      ],
      "correct": "Smooth like flour, with a short flaky ribbon",
      "derivation": "Silt feels smooth like flour and may make a short ribbon with a flaky surface."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:texture-feel",
    "tier": "explorer",
    "lessonId": "soil-lesson:texture-feel",
    "taughtConcepts": [
      "particle-sizes"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d341d33e13fb69c57b237d1a849be106077f6f3b6c93bacdf4a7c8a95f4cd8c1"
  },
  {
    "id": "soil-lab:texture-feel:triangle-loam",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Texture & feel question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Three parts meet at one point inside the triangle.",
    "buildsOn": [
      "soil-lab:texture-feel:silt-flour"
    ],
    "useElsewhere": [
      "envirothon: Texture & feel station practice"
    ],
    "answer": {
      "prompt": "A mix is 40% sand, 40% silt, and 20% clay. Which class does the triangle give?",
      "choices": [
        "Silt",
        "Loam",
        "Sand",
        "Clay"
      ],
      "correct": "Loam",
      "derivation": "Balanced parts with moderate clay meet in loam, the middle of the triangle."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:texture-feel",
    "tier": "explorer",
    "lessonId": "soil-lesson:texture-feel",
    "taughtConcepts": [
      "triangle-reading",
      "texture-class"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "f1ab8f8cb230dd836a98a10fe0e1a95d668a7d4a65ef53dcd9a86d58f2b23f64"
  },
  {
    "id": "soil-lab:texture-feel:triangle-clayloam",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Texture & feel question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "The report lists two parts; the third hides in the whole.",
    "buildsOn": [
      "soil-lab:texture-feel:triangle-loam"
    ],
    "useElsewhere": [
      "envirothon: Texture & feel station practice"
    ],
    "answer": {
      "prompt": "A mix is 30% sand and 35% clay. What percent is silt, and which class fits?",
      "choices": [
        "25% silt, clay loam",
        "35% silt, silt loam",
        "35% silt, clay loam",
        "35% silt, sandy loam"
      ],
      "correct": "35% silt, clay loam",
      "derivation": "Parts add to 100, so silt is 35%; that mix meets in clay loam."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:texture-feel",
    "tier": "field-ready",
    "lessonId": "soil-lesson:texture-feel",
    "taughtConcepts": [
      "triangle-reading",
      "parts-sum"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "2865631d365880370a0026c9de1fcbe88a16c3cf0123e0a7bc1503659d9e5827"
  },
  {
    "id": "soil-lab:texture-feel:feel-vs-lab",
    "group": "18+",
    "objective": "After this, a learner can answer a master Texture & feel question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Fingers estimate fast; the lab measures slowly.",
    "buildsOn": [
      "soil-lab:texture-feel:triangle-clayloam"
    ],
    "useElsewhere": [
      "envirothon: Texture & feel station practice"
    ],
    "answer": {
      "prompt": "Why do scientists still check a feel estimate in the lab for a big decision?",
      "choices": [
        "Feel is always wrong about texture class",
        "Labs simply guess better than fingers do",
        "Texture never matters for big decisions",
        "Feel is an estimate; lab counts are measured"
      ],
      "correct": "Feel is an estimate; lab counts are measured",
      "derivation": "Texture by feel is fast and useful, but measured sand, silt and clay percentages settle close calls."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:texture-feel",
    "tier": "master",
    "lessonId": "soil-lesson:texture-feel",
    "taughtConcepts": [
      "feel-vs-lab",
      "texture-class"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Survey Manual, Agriculture Handbook 18",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "04e116384442429bf8312f5485d72afb7906275d5fdc891c3dc9353ea5561dd9"
  }
];
