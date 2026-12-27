import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Water, nutrients and runoff — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_WATER_NUTRIENTS_RUNOFF: SubjectItem[] = [
  {
    "id": "current-issue:runoff:rain-carries",
    "group": "7-10",
    "objective": "After this, a child can say rain washing over ground carries loose bits toward streams, shown by a muddy puddle trail.",
    "standard": "UNVERIFIED",
    "why": "Rain runs down a driveway toward a drain.",
    "buildsOn": [
      "current-issue:living-soil:protect-food-web"
    ],
    "useElsewhere": [
      "outdoors: following rainwater downhill"
    ],
    "answer": {
      "prompt": "After rain, muddy water runs off a driveway into a drain. Where is that water most likely headed?",
      "choices": [
        "A stream or river",
        "A rain barrel on the roof",
        "The town water tower"
      ],
      "correct": "A stream or river",
      "derivation": "Runoff flows downhill through drains and ditches toward streams."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:water-nutrients-runoff",
    "tier": "beginner",
    "lessonId": "current-issue:water-nutrients-runoff:lesson",
    "taughtConcepts": [
      "runoff-carries"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "26aae50f927258da3c1938c13ede73a435982977c4ff4a7672526928b3575fac"
  },
  {
    "id": "current-issue:home:leaves-off-drive",
    "group": "7-10",
    "objective": "After this, a child can choose sweeping leaves off pavement instead of washing them to a drain, shown by autumn leaves on a driveway.",
    "standard": "UNVERIFIED",
    "why": "Autumn leaves pile up on hard ground near a drain.",
    "buildsOn": [
      "current-issue:runoff:rain-carries"
    ],
    "useElsewhere": [
      "home: yard care near a storm drain"
    ],
    "answer": {
      "prompt": "Leaves cover a driveway above a storm drain. What is the kindest choice for the creek?",
      "choices": [
        "Hose them into the drain",
        "Leave them to wash away",
        "Sweep them onto the lawn"
      ],
      "correct": "Sweep them onto the lawn",
      "derivation": "Leaves on lawn break down in place instead of loading the drain."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:water-nutrients-runoff",
    "tier": "explorer",
    "lessonId": "current-issue:water-nutrients-runoff:lesson",
    "taughtConcepts": [
      "runoff-carries",
      "home-choices"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "bed8fb979ddd1069be1fc0446cc5296ff7e2d5795cff271c063d470af7b41991"
  },
  {
    "id": "current-issue:source:point-vs-nonpoint",
    "group": "10-18",
    "objective": "After this, a learner can separate a single pipe source from spread-out runoff sources, shown by two pollution pictures.",
    "standard": "UNVERIFIED",
    "why": "One pipe drips; a whole hillside washes after rain.",
    "buildsOn": [
      "current-issue:home:leaves-off-drive"
    ],
    "useElsewhere": [
      "science: tracing where pollution starts"
    ],
    "answer": {
      "prompt": "Which is a nonpoint source of pollution?",
      "choices": [
        "One factory pipe",
        "One leaking tank",
        "One storm drain outfall",
        "Runoff from many lawns and roads"
      ],
      "correct": "Runoff from many lawns and roads",
      "derivation": "Nonpoint pollution comes from many spread-out places, not one pipe."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:water-nutrients-runoff",
    "tier": "field-ready",
    "lessonId": "current-issue:water-nutrients-runoff:lesson",
    "taughtConcepts": [
      "point-source",
      "nonpoint-source"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "c9724e84faedf2b9ffa789e789955f462a92ffd79662b3b9497556f326e4a516"
  },
  {
    "id": "current-issue:water-nutrients-runoff:revise-the-plan",
    "group": "18+",
    "objective": "After this, a learner can answer a master water nutrients runoff question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A farm plan worked for a year. A wet spring changed things.",
    "buildsOn": [
      "current-issue:source:point-vs-nonpoint"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "The creek is muddy again after heavy spring rain. What is the strongest next move?",
      "choices": [
        "Keep the plan unchanged and hope",
        "Measure first and adjust the plan",
        "Remove the grassy strips",
        "Add more fertilizer before the next storm"
      ],
      "correct": "Measure first and adjust the plan",
      "derivation": "Good stewardship revises the plan when evidence changes, starting with fresh measurements."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:water-nutrients-runoff",
    "tier": "master",
    "lessonId": "current-issue:water-nutrients-runoff:lesson",
    "taughtConcepts": [
      "infiltration"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "eec3f2245fac1cb494da2649960a974531e65479e94c023adb2f8cdced0b2724"
  }
];
