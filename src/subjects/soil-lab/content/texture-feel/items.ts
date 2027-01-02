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
        "Silt, which forms the longest ribbon",
        "Sand, which sticks together when moist",
        "Clay",
        "Loam with equal parts of all three"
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
    "contentHash": "1e85d673a6d46065eba97f98fa5dbfbdc09401e2df7ac3d8d928143b334e9137"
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
        "Clay, which will not hold a ball",
        "Silt, which feels gritty and crumbles",
        "Loam, which never forms a ball",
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
    "contentHash": "a1faa7ebf476092b32a9e18126a8465347e96cbc984d1267b52103ebc04fb389"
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
        "Gritty and crunchy, with no ribbon",
        "Very sticky, with a long smooth ribbon",
        "Smooth and sticky, staining fingers strongly"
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
    "contentHash": "233d945e1365ec58fc2fb6dba66efee15456bf014df088d9876cc0134618d518"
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
        "Silt loam, because silt is the largest share",
        "Loam",
        "Sandy loam, because sand is the largest share",
        "Clay loam, because clay controls the class"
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
    "contentHash": "11e29864a40978b78c4dd8fcc8d7acce9a0b3a53f80f1978be16bf5de5f5ebc4"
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
        "45% silt, clay loam"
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
    "contentHash": "27c5e205a4627b6ad947add2424f889f58f4dcdc212a2cbb0f84e25005d74b2a"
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
        "Feel cannot separate sand from clay at all",
        "Lab percentages ignore the clay fraction",
        "Feel is exact, so the lab only repeats it",
        "Feel is an estimate; lab counts are measured"
      ],
      "correct": "Feel is an estimate; lab counts are measured",
      "derivation": "Texture by feel is fast and useful, but measured sand, silt and clay percentages settle close calls. Hand texturing remains a screening estimate whose operator bias matters most near class boundaries, where small percentage shifts change the named class."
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
    "contentHash": "1abf209cbb4491e10f5838eb5e31ddf5b0f768ae1ba691be56090d80dca2b88d"
  }
];
