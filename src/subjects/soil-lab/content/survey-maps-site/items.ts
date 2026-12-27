import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Soil survey, maps & site evaluation — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Web Soil Survey. */
export const RECORDS_SURVEY_MAPS_SITE: SubjectItem[] = [
  {
    "id": "soil-lab:survey-maps-site:what-is-survey",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Mapped patches each carry notes about their soil.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "What is a soil survey?",
      "choices": [
        "A weather forecast for the coming season",
        "A seed catalogue with planting dates",
        "Maps plus data describing soils across an area",
        "A quiz that farmers take each spring"
      ],
      "correct": "Maps plus data describing soils across an area",
      "derivation": "Soil surveys map soil areas and describe properties and suitabilities for each."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "beginner",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "soil-survey"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "e8ff043b7f87ca1abb2d00483ba5addb288ce7784d8b51b749a7f30a9ccace01"
  },
  {
    "id": "soil-lab:survey-maps-site:map-unit-meaning",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One coloured patch stands for one kind of ground.",
    "buildsOn": [
      "soil-lab:survey-maps-site:what-is-survey"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "What does one map unit on a soil map represent?",
      "choices": [
        "One single plant growing in the field",
        "A property boundary and nothing more",
        "The exact soil at every single inch",
        "An area dominated by named soils, with data"
      ],
      "correct": "An area dominated by named soils, with data",
      "derivation": "Map units group similar soils; boundaries are useful but not inch-exact."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "beginner",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "map-units"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "07ae90486170ab0b9e5d1b89e0abcb5925ac23061698fd5f5840fe4a389f629d"
  },
  {
    "id": "soil-lab:survey-maps-site:wss-lookup",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Free official soil data lives online for most of the country.",
    "buildsOn": [
      "soil-lab:survey-maps-site:map-unit-meaning"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Where do you look up official soil maps and ratings for a site?",
      "choices": [
        "Web Soil Survey, run by USDA NRCS",
        "A social media post about the farm",
        "The label printed on the seed bag",
        "A road atlas and nothing else at all"
      ],
      "correct": "Web Soil Survey, run by USDA NRCS",
      "derivation": "Web Soil Survey gives official soil maps, descriptions and suitability ratings."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "beginner",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "web-soil-survey"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "ad178c8641d1f3561ae80d4de67f9109547a9cced56b7f2cf69988fe33950a5d"
  },
  {
    "id": "soil-lab:survey-maps-site:rating-very-limited",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Ratings warn before money is spent digging.",
    "buildsOn": [
      "soil-lab:survey-maps-site:wss-lookup"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "A soil rated very limited for septic fields means what?",
      "choices": [
        "It only matters during the winter months",
        "Unfavourable features; special design or new site",
        "It is the very best soil for septic fields",
        "No rating exists for this kind of soil"
      ],
      "correct": "Unfavourable features; special design or new site",
      "derivation": "Very limited means limitations generally cannot be overcome without major work."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "explorer",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "web-soil-survey",
      "site-evaluation"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "af0310914b0ccdb4ab522786a022a505485aee4e5f989f6d5563bfe2e84b2076"
  },
  {
    "id": "soil-lab:survey-maps-site:map-vs-field",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "The auger disagrees with the coloured patch.",
    "buildsOn": [
      "soil-lab:survey-maps-site:rating-very-limited"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Map says loam, auger at your exact spot finds wet clay. What wins for that spot?",
      "choices": [
        "Whichever one looks newer and cleaner",
        "Neither one; guessing is just as good",
        "The field check; maps are county-scale",
        "The map, always, whatever the auger finds"
      ],
      "correct": "The field check; maps are county-scale",
      "derivation": "Survey maps guide, field verification decides at a specific site."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "explorer",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "site-evaluation",
      "map-units"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "5b272da7bcd5271d1e02308b30eb469de32218cfcde52ad42df6ec7a7e25c753"
  },
  {
    "id": "soil-lab:survey-maps-site:auger-checks",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A hand auger brings the profile up in bites.",
    "buildsOn": [
      "soil-lab:survey-maps-site:map-vs-field"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "What can an auger check on site?",
      "choices": [
        "Tomorrow's weather over the whole county and beyond",
        "Crop prices at the market this autumn",
        "Property taxes owed on the parcel",
        "Texture, colour, wetness, depth to limits"
      ],
      "correct": "Texture, colour, wetness, depth to limits",
      "derivation": "Augering verifies texture, drainage signs, depth and restrictive layers."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "explorer",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "site-evaluation"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "224cf107097e4267a95cfd529b924c08cb3ad103e3435be47f0fdf9a97775ea7"
  },
  {
    "id": "soil-lab:survey-maps-site:health-plan-site",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A tired field gets a plan built from its own data.",
    "buildsOn": [
      "soil-lab:survey-maps-site:auger-checks"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Best soil-health plan start for a compacted, bare, eroding field?",
      "choices": [
        "Cover, living roots, less disturbance, retest",
        "More bare tillage through the whole growing season",
        "Remove all residue from the field surface",
        "Drain the creek so the field dries faster"
      ],
      "correct": "Cover, living roots, less disturbance, retest",
      "derivation": "Soil-health planning follows principles: cover, roots, diversity, less disturbance."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "field-ready",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "soil-health-plan",
      "site-evaluation"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "6abf10235c705fce630b27a26b8eb0b55c23dee546c9702ca72d8ec112e1bf97"
  },
  {
    "id": "soil-lab:survey-maps-site:policy-prime-paving",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A town must grow; the best farmland is flat and near roads.",
    "buildsOn": [
      "soil-lab:survey-maps-site:health-plan-site"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Why do communities debate paving prime farmland?",
      "choices": [
        "Crops grow well on fresh pavement surfaces",
        "Easiest to build on, hardest to replace",
        "Farmland can never be built on by law",
        "Soil maps forbid building anywhere at all"
      ],
      "correct": "Easiest to build on, hardest to replace",
      "derivation": "Policy item: development pressure targets flat prime land, so protection is a public choice."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "field-ready",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "policy-tradeoffs",
      "soil-survey"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d99872487ae3a2731b6a219f3ce6c4aee37e78fa16455b82d272e823c3950df0"
  },
  {
    "id": "soil-lab:survey-maps-site:scenario-chain-map",
    "group": "10-18",
    "objective": "After this, a learner can answer a master Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Three steps, in the right order, before a decision.",
    "buildsOn": [
      "soil-lab:survey-maps-site:policy-prime-paving"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Correct order for a site decision?",
      "choices": [
        "Dig first and never read any soil maps",
        "Copy a neighbour's plan without checking",
        "Read the survey, verify in field, then defend",
        "Recommend first and check the site later"
      ],
      "correct": "Read the survey, verify in field, then defend",
      "derivation": "Survey, site check, then a defended recommendation is the professional chain."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "master",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "soil-survey",
      "site-evaluation",
      "soil-health-plan"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "522c12b2e09dc90ab8765185a4f612ef6ef38571b5dab55e076f8b799a84431c"
  },
  {
    "id": "soil-lab:survey-maps-site:defend-full-plan",
    "group": "18+",
    "objective": "After this, a learner can answer a master Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Judges press on cost, creeks, and food at once.",
    "buildsOn": [
      "soil-lab:survey-maps-site:scenario-chain-map"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Team plan: farm class 2, buffer the creek, trees on class 7, verify septic spot by auger. Why is it strong?",
      "choices": [
        "It uses every acre for row crops each year",
        "It ignores the survey and the field checks",
        "It promises there are no trade-offs at all",
        "Uses match capability and claims are field-checked"
      ],
      "correct": "Uses match capability and claims are field-checked",
      "derivation": "Strong plans match use to soil, protect water, admit trade-offs, and verify on site."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:survey-maps-site",
    "tier": "master",
    "lessonId": "soil-lesson:survey-maps-site",
    "taughtConcepts": [
      "policy-tradeoffs",
      "soil-health-plan",
      "site-evaluation"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Web Soil Survey",
      "url": "https://websoilsurvey.nrcs.usda.gov/app/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "813e5a4a7abd1ec3290d81d635bc22f668cf58872af9c785108b3a57fb0c9f42"
  }
];
