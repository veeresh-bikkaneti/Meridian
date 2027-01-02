import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Erosion & conservation — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Conservation Practice Standard 330, Contour Farming. */
export const RECORDS_EROSION_CONSERVATION: SubjectItem[] = [
  {
    "id": "soil-lab:erosion-conservation:sheet-erosion",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Rain peels a thin skin off a bare field, evenly.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "Thin, even soil loss across a whole slope is called what?",
      "choices": [
        "Rill erosion",
        "Sheet erosion",
        "Gully erosion",
        "Deposition"
      ],
      "correct": "Sheet erosion",
      "derivation": "Sheet erosion removes a thin layer broadly; rills are small channels, gullies are large ones."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "beginner",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "erosion-types"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "061e81049eb561e62bf5e5ccc30aa7d8b978e1bc05027ed53816a31d34e7ee12"
  },
  {
    "id": "soil-lab:erosion-conservation:rill-gully",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Rain carves paths down a slope, season after season.",
    "buildsOn": [
      "soil-lab:erosion-conservation:sheet-erosion"
    ],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "What is the difference between a rill and a gully?",
      "choices": [
        "Rills form only on flat land; gullies on slopes",
        "Gullies are shallow enough to cross with tillage",
        "Rills are small channels; gullies are large",
        "Rills are deeper and wider than gullies"
      ],
      "correct": "Rills are small channels; gullies are large",
      "derivation": "Rill erosion cuts small channels; unchecked, they grow into gullies."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "beginner",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "erosion-types"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "ae17491f3511c395df72f28428d6fd1bd0a7b46c71521256f22abba6c4751ae8"
  },
  {
    "id": "soil-lab:erosion-conservation:cover-armour",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Stubble and leaves take the rain's hit first.",
    "buildsOn": [
      "soil-lab:erosion-conservation:rill-gully"
    ],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "How does surface cover slow erosion?",
      "choices": [
        "It seals the surface so rain runs off faster",
        "It adds weight that compacts the topsoil",
        "It raises the slope so water leaves sooner",
        "It absorbs raindrop impact and slows runoff"
      ],
      "correct": "It absorbs raindrop impact and slows runoff",
      "derivation": "Residue and living cover armor soil: drops hit cover, water slows, soil stays."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "beginner",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "cover-residue"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "4cdf3472c037749a56efb4b189424a9e88d6abe2fccacdcb0b7b3cd1827498a2"
  },
  {
    "id": "soil-lab:erosion-conservation:fast-water-carries",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A trickle moves dust; a flood moves fence posts.",
    "buildsOn": [
      "soil-lab:erosion-conservation:cover-armour"
    ],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "Why does faster runoff erode so much more?",
      "choices": [
        "Carrying power grows fast as speed rises",
        "Fast water is heavier than slow water is",
        "Slow water never moves any soil at all",
        "Speed matters only once gullies have formed"
      ],
      "correct": "Carrying power grows fast as speed rises",
      "derivation": "Runoff energy rises steeply with speed, so slowing water is the core of conservation."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "explorer",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "runoff-energy"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "845a1e3885739b85a000dca59ac1b64b34cde1d0247b6454c43085d8bcce85f4"
  },
  {
    "id": "soil-lab:erosion-conservation:buffer-strip",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Grass stands guard between field and creek.",
    "buildsOn": [
      "soil-lab:erosion-conservation:fast-water-carries"
    ],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "What does a grass buffer strip by a stream do?",
      "choices": [
        "It concentrates runoff into the stream channel",
        "Slows muddy runoff and traps sediment",
        "It removes sediment already deposited in the creek",
        "It turns clay soil into loam by the bank"
      ],
      "correct": "Slows muddy runoff and traps sediment",
      "derivation": "Buffers slow water, drop sediment, and protect banks and water quality."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "explorer",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "buffer-strips"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "4117e26df4e06031a735ee95c1fa4947e9b99bd16fe734ba1b9acca5e6da3066"
  },
  {
    "id": "soil-lab:erosion-conservation:policy-cost-share",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A buffer protects the creek but takes cropland out of use.",
    "buildsOn": [
      "soil-lab:erosion-conservation:buffer-strip"
    ],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "Why might a community help pay for a farmer's buffer strip?",
      "choices": [
        "Buffers raise yields on the land they occupy",
        "Sediment leaving the field benefits the creek",
        "Cleaner water helps everyone downstream",
        "Cost-share pays only for private crop gains"
      ],
      "correct": "Cleaner water helps everyone downstream",
      "derivation": "Policy item: conservation with public benefits is often cost-shared because gains are shared."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "field-ready",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "conservation-prescription",
      "buffer-strips"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "9fb06f1f73ddef1996dde25f80bf3614a6797c02baf6e25b8f0facdf6b01624b"
  },
  {
    "id": "soil-lab:erosion-conservation:defend-prescription",
    "group": "18+",
    "objective": "After this, a learner can answer a master Erosion & conservation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team defends a whole-field plan under questioning.",
    "buildsOn": [
      "soil-lab:erosion-conservation:policy-cost-share"
    ],
    "useElsewhere": [
      "envirothon: Erosion & conservation station practice"
    ],
    "answer": {
      "prompt": "Bare steep slope, rills, muddy creek below. Strongest defended plan?",
      "choices": [
        "One grass practice down at the creek bottom only",
        "Terraces on the slope with no cover between them",
        "Contour rows above, with the creek left unbuffered",
        "Cover and contour above, buffer at the creek"
      ],
      "correct": "Cover and contour above, buffer at the creek",
      "derivation": "Layered defense slows water from slope top to stream, which is how erosion is actually beaten. Layering practices along the flow path provides redundancy, so failure of one measure during an extreme storm does not expose the whole slope."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:erosion-conservation",
    "tier": "master",
    "lessonId": "soil-lesson:erosion-conservation",
    "taughtConcepts": [
      "conservation-prescription",
      "runoff-energy",
      "cover-residue"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Conservation Practice Standard 330, Contour Farming",
      "url": "https://efotg.sc.egov.usda.gov/references/public/Ca/Pages_(25-48)_from_PracticeStandards-TGNotice94.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "76c8ed226ebf56f47a637e94f6d2385fa8c4538b8d9c31069dfc4349c151693d"
  }
];
