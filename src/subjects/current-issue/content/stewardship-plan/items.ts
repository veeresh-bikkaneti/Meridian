import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Stewardship plans for a farm — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_STEWARDSHIP_PLAN: SubjectItem[] = [
  {
    "id": "current-issue:water:wetland-filter",
    "group": "10-18",
    "objective": "After this, a learner can explain wetlands slowing and filtering runoff, shown by water entering a marsh.",
    "standard": "UNVERIFIED",
    "why": "Slow water spreads through reeds before a lake.",
    "buildsOn": [
      "current-issue:source:fertilizer-timing"
    ],
    "useElsewhere": [
      "outdoors: marshes that slow and clean water"
    ],
    "answer": {
      "prompt": "How does a marsh help a lake downstream?",
      "choices": [
        "It filters out every nutrient at once",
        "It stores the water forever",
        "It slows water and traps sediment",
        "It sends water around the lake"
      ],
      "correct": "It slows water and traps sediment",
      "derivation": "Wetland plants slow flow so sediment settles and nutrients are taken up."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:stewardship-plan",
    "tier": "beginner",
    "lessonId": "current-issue:stewardship-plan:lesson",
    "taughtConcepts": [
      "wetland-filter"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "3ec367a2ddb2ea9cac10f067a5fda8e0c3f205954c20e3f4050e94992d14e071"
  },
  {
    "id": "current-issue:tradeoff:cost-share",
    "group": "18+",
    "objective": "After this, a learner can weigh financial-assistance incentives for buffers, shown by two farm offers.",
    "standard": "UNVERIFIED",
    "why": "Two farms weigh planting strips along their creeks.",
    "buildsOn": [
      "current-issue:water:wetland-filter"
    ],
    "useElsewhere": [
      "civics: sharing costs for a public benefit"
    ],
    "answer": {
      "prompt": "Why do financial-assistance programs help pay for a buffer planting? (Some pay a share of cost; EQIP pays set payment rates, so it is not a cost-share program.)",
      "choices": [
        "Buffers help everyone downstream, not only the farm",
        "Buffers raise only the farm's land value",
        "Buffers replace all other farm income",
        "Buffers remove the need for any other practice"
      ],
      "correct": "Buffers help everyone downstream, not only the farm",
      "derivation": "Public benefit downstream justifies public help with the private cost."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:stewardship-plan",
    "tier": "explorer",
    "lessonId": "current-issue:stewardship-plan:lesson",
    "taughtConcepts": [
      "cost-share"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "48791303184f4c00f5d1dce41d60129f2764b7bd2251c48bf3271866cef91068"
  },
  {
    "id": "current-issue:tradeoff:upstream-downstream",
    "group": "18+",
    "objective": "After this, a learner can trace upstream choices to downstream effects, shown by two towns on one river.",
    "standard": "UNVERIFIED",
    "why": "Two towns share one river, one above the other.",
    "buildsOn": [
      "current-issue:tradeoff:cost-share"
    ],
    "useElsewhere": [
      "geography: two towns sharing one river"
    ],
    "answer": {
      "prompt": "The upstream town paves its wetlands. What should the downstream town expect?",
      "choices": [
        "The same flow, arriving later",
        "Faster, dirtier flood water",
        "Less flooding, because pavement absorbs rain",
        "Cleaner water from faster runoff"
      ],
      "correct": "Faster, dirtier flood water",
      "derivation": "Lost wetlands mean less slowing and filtering upstream."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:stewardship-plan",
    "tier": "field-ready",
    "lessonId": "current-issue:stewardship-plan:lesson",
    "taughtConcepts": [
      "upstream-downstream"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "55a73c48a802aaed91a65023bd51935942552c28262c5ae3ac6481e8c0a7fc3f"
  },
  {
    "id": "current-issue:stewardship-plan:defend-farm-plan",
    "group": "18+",
    "objective": "After this, a learner can answer a master stewardship plan question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A farm has a steep creek-side field, flat productive fields, tight labor, and a goal of cutting soil loss without cutting income sharply.",
    "buildsOn": [
      "current-issue:tradeoff:upstream-downstream"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which stewardship plan is most defensible?",
      "choices": [
        "Crop every field the same way to save planning time",
        "Retire the whole farm from production",
        "Put permanent grass buffer on the steep creek field, cover-crop flat fields, phase costs over seasons, and monitor soil loss and income to revise",
        "Plow the steep field more often so water runs off faster"
      ],
      "correct": "Put permanent grass buffer on the steep creek field, cover-crop flat fields, phase costs over seasons, and monitor soil loss and income to revise",
      "derivation": "Strong defense — the plan matches practices to places, respects labor and income limits, and builds in checking and revising."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:stewardship-plan",
    "tier": "master",
    "lessonId": "current-issue:stewardship-plan:lesson",
    "taughtConcepts": [
      "farm-goals",
      "field-map",
      "practices",
      "tradeoffs",
      "monitoring"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "36d152127975f54ed69ca29ee0f1b747de121db1f07dcd1d6883f08503374b16"
  }
];
