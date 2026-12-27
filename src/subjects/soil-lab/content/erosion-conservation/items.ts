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
        "No erosion",
        "Sheet erosion",
        "Gully erosion",
        "Wind only"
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
    "contentHash": "d78ad4f5995b0d754a2216a5025288cad67da49cefec0f9a2714f7ce3e6354d9"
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
        "They are the same thing, just two names",
        "Gullies only form in loose sand, never clay",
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
    "contentHash": "a6bdab56744e84a8d28d5d779b1d86accef72be0f1899809a775fff45e018564"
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
        "It makes each raindrop fall heavier and faster",
        "It seals the soil surface like plastic sheeting",
        "It raises the slope so water runs off sooner",
        "It absorbs raindrop impact and slows runoff"
      ],
      "correct": "It absorbs raindrop impact and slows runoff",
      "derivation": "Residue and living cover armour soil: drops hit cover, water slows, soil stays."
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
    "contentHash": "bfb87480dce5566333801520390aa3b61ae27744775b60ca48398000cab893fe"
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
        "Speed changes the pH of the runoff water"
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
    "contentHash": "a52b60d3add0d02fabed28a09ca6c950f430f07a25548a90afdfcc47953ab95c"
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
        "Feeds the creek extra soil from the field",
        "Slows muddy runoff and traps sediment",
        "Stops all rain from reaching the ground",
        "Turns clay soil into loam by the bank"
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
    "contentHash": "598ca78c4ed1bf31af5b27943e360053a4781ded4ccb4173b3e255517592ccfa"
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
        "Creeks need extra sediment from the fields",
        "Soil never leaves a field once it is ploughed",
        "Cleaner water helps everyone downstream",
        "Buffers make corn grow faster in the field"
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
    "contentHash": "b11d630b2eaa4a5755e6495c48c90e354762942b813ede1927ba779343e158ae"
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
        "Deeper furrows running straight downhill",
        "Wait and hope for gentler rain next season",
        "Cover and contour above, buffer at the creek"
      ],
      "correct": "Cover and contour above, buffer at the creek",
      "derivation": "Layered defence slows water from slope top to stream, which is how erosion is actually beaten."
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
    "contentHash": "7af0b316bcc952056af1ef1a0ac04be2dfcdcd57aaa4a3f65e30d024cf8aa6fb"
  }
];
