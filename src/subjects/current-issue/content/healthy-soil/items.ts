import type { SubjectItem } from "../../../kit/subject-item.ts";
/** What healthy soil is — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_HEALTHY_SOIL: SubjectItem[] = [
  {
    "id": "current-issue:healthy-soil:crumbly-handful",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner healthy soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Maya holds a dark handful of soil that forms a soft ball and then crumbles in her fingers.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "What does the soft, crumbly feel most likely show?",
      "choices": [
        "The soil has good crumbs with air and water spaces",
        "The soil is made only of sand",
        "The soil has no living things in it",
        "The soil is too hard for roots"
      ],
      "correct": "The soil has good crumbs with air and water spaces",
      "derivation": "Nice noticing — soft crumbs are a friendly clue that air, water, and roots can move through the soil."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:healthy-soil",
    "tier": "beginner",
    "lessonId": "current-issue:healthy-soil:lesson",
    "taughtConcepts": [
      "soil-structure",
      "air-in-soil"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "dca2ddd3a6c99d684a5e0a971351ca55011b72ba22c72909745a9eebefe5c43c"
  },
  {
    "id": "current-issue:healthy-soil:sponge-and-roots",
    "group": "7-10",
    "objective": "After this, a learner can answer a explorer healthy soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Two garden beds get the same rain, and a week later one is still moist with deep roots while the other is dry with shallow roots.",
    "buildsOn": [
      "current-issue:healthy-soil:crumbly-handful"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which pair of soil traits best explains the moist bed?",
      "choices": [
        "Pale color and hard clods",
        "Bare surface and packed soil",
        "Lots of stones and no air spaces",
        "Organic matter and good crumbs that hold water"
      ],
      "correct": "Organic matter and good crumbs that hold water",
      "derivation": "Good connecting — dark organic matter and crumbs act like a sponge, so roots can keep drinking after rain."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:healthy-soil",
    "tier": "explorer",
    "lessonId": "current-issue:healthy-soil:lesson",
    "taughtConcepts": [
      "organic-matter",
      "water-holding",
      "roots-and-growth"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "65ae0f1bcc657495ecce68efd78d0dd58a6b1701dc6e5b0a67e86a719102835b"
  },
  {
    "id": "current-issue:healthy-soil:two-beds-evidence",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready healthy soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Bed A is dark and crumbly, soaks up rain in minutes, and roots reach deep; Bed B is pale, crusts over, sheds water, and roots stay shallow.",
    "buildsOn": [
      "current-issue:healthy-soil:sponge-and-roots"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which conclusion is best supported by this evidence?",
      "choices": [
        "Bed B is healthier because its crust protects it",
        "Color alone proves Bed A needs no care",
        "Deep roots mean Bed A is losing its soil",
        "Bed A shows several healthy-soil traits working together"
      ],
      "correct": "Bed A shows several healthy-soil traits working together",
      "derivation": "Strong evidence work — structure, water soaking in, and root depth all point the same way for Bed A."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:healthy-soil",
    "tier": "field-ready",
    "lessonId": "current-issue:healthy-soil:lesson",
    "taughtConcepts": [
      "soil-structure",
      "water-holding",
      "roots-and-growth"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "4f99fa4dc220d8bcb36d04547b0ab81d6873978194f78e8d524be2018f70aa76"
  },
  {
    "id": "current-issue:healthy-soil:defend-soil-plan",
    "group": "18+",
    "objective": "After this, a learner can answer a master healthy soil question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A grower must raise a thirsty crop on soil that is crumbly but low in organic matter, with limited irrigation and a dry spell forecast.",
    "buildsOn": [
      "current-issue:healthy-soil:two-beds-evidence"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which plan best defends soil health under these constraints?",
      "choices": [
        "Till deeply before planting to loosen every inch",
        "Leave soil bare so the sun warms it faster",
        "Apply extra fertilizer to replace organic matter",
        "Add compost and mulch, keep living roots where possible, and irrigate to soil moisture rather than a fixed schedule"
      ],
      "correct": "Add compost and mulch, keep living roots where possible, and irrigate to soil moisture rather than a fixed schedule",
      "derivation": "Well defended — building organic matter, covering soil, and watering by need protects structure and water holding when water is scarce."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:healthy-soil",
    "tier": "master",
    "lessonId": "current-issue:healthy-soil:lesson",
    "taughtConcepts": [
      "organic-matter",
      "water-holding",
      "soil-structure"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "81c9a3ea8efcb154975ba6bce4630cf63f3419a29f87db84f0adca268dab4ba1"
  }
];
