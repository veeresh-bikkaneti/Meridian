import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Cover crops and tillage choices — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_COVER_CROPS_TILLAGE: SubjectItem[] = [
  {
    "id": "current-issue:runoff:buffer-strip",
    "group": "7-10",
    "objective": "After this, a child can pick a grassy strip as a way to slow muddy runoff, shown by a field beside a creek.",
    "standard": "UNVERIFIED",
    "why": "A bare field slopes down to a creek bank.",
    "buildsOn": [
      "current-issue:soil-principles:adapt-principles-dryland"
    ],
    "useElsewhere": [
      "gardening: planting to protect a creek"
    ],
    "answer": {
      "prompt": "Which planting beside a creek best slows muddy runoff from a field?",
      "choices": [
        "A mown lawn edge",
        "A wide grassy strip",
        "A gravel path"
      ],
      "correct": "A wide grassy strip",
      "derivation": "Grass slows water and traps soil before it reaches the creek."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:cover-crops-tillage",
    "tier": "beginner",
    "lessonId": "current-issue:cover-crops-tillage:lesson",
    "taughtConcepts": [
      "buffer-strips"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "bec46a7b85b089ba9736059ff8d62aa4707fd24c1215108d68b727f73870996e"
  },
  {
    "id": "current-issue:soil:cover-crop",
    "group": "10-18",
    "objective": "After this, a learner can name cover crops as living soil cover between seasons, shown by a green winter field.",
    "standard": "UNVERIFIED",
    "why": "A winter field stays green while neighbours sit bare.",
    "buildsOn": [
      "current-issue:runoff:buffer-strip"
    ],
    "useElsewhere": [
      "farming: resting fields between crops"
    ],
    "answer": {
      "prompt": "What does a cover crop mainly protect between cash crops?",
      "choices": [
        "Soil from being planted at all",
        "Soil from erosion",
        "Weeds from ever returning",
        "Water from reaching any roots"
      ],
      "correct": "Soil from erosion",
      "derivation": "Living roots and leaves hold soil against wind and rain."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:cover-crops-tillage",
    "tier": "explorer",
    "lessonId": "current-issue:cover-crops-tillage:lesson",
    "taughtConcepts": [
      "cover-crops"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "3f73a69a6f73121d2cfc06a5b781431acf5e4b31043d7130ca2ac7f2c0b4c062"
  },
  {
    "id": "current-issue:cover-crops-tillage:rye-vs-plow-tradeoff",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready cover crops tillage question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One slope planted to winter rye holds soil with living roots, but the growing rye uses soil moisture and planting is slower in spring; after rye is ended, its residue shades soil and helps hold moisture. The plowed slope plants easily yet shows rills and crusting.",
    "buildsOn": [
      "current-issue:soil:cover-crop"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which tradeoff judgment is most accurate?",
      "choices": [
        "Plowing wins on every measure including erosion",
        "Rye protects soil, living rye uses moisture while residue later helps hold it, and planting ease costs something — a tradeoff worth managing rather than ignoring",
        "Cover crops always make planting easier and faster",
        "Moisture and erosion do not matter for the next crop"
      ],
      "correct": "Rye protects soil, living rye uses moisture while residue later helps hold it, and planting ease costs something — a tradeoff worth managing rather than ignoring",
      "derivation": "Balanced thinking — you weighed soil protection, moisture use by living rye, moisture held by residue, and planting ease instead of pretending one side has no cost."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:cover-crops-tillage",
    "tier": "field-ready",
    "lessonId": "current-issue:cover-crops-tillage:lesson",
    "taughtConcepts": [
      "cover-crops",
      "tillage",
      "erosion-control",
      "soil-moisture"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "e6266f47d0573730969934551089e9228a1a2907cdb766c6f1bc504c01763fb6"
  },
  {
    "id": "current-issue:source:fertilizer-timing",
    "group": "10-18",
    "objective": "After this, a learner can time fertilizer away from heavy rain, shown by a forecast before a lawn treatment.",
    "standard": "UNVERIFIED",
    "why": "A storm forecast arrives the morning of a lawn treatment.",
    "buildsOn": [
      "current-issue:cover-crops-tillage:rye-vs-plow-tradeoff"
    ],
    "useElsewhere": [
      "gardening: timing lawn care with the weather"
    ],
    "answer": {
      "prompt": "Heavy rain is forecast tonight. When should lawn fertilizer go down?",
      "choices": [
        "After the storm passes",
        "Right before the storm, so rain waters it in",
        "While the heaviest rain is falling",
        "On the wet pavement just before the rain"
      ],
      "correct": "After the storm passes",
      "derivation": "Fertilizer spread before heavy rain washes toward waterways."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:cover-crops-tillage",
    "tier": "master",
    "lessonId": "current-issue:cover-crops-tillage:lesson",
    "taughtConcepts": [
      "nutrient-timing"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "cddc6c2c711ca4c097efc6aecb9dffec7d44b48eea1c4726dbdadfb7788e2f2b"
  }
];
