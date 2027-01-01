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
        "A single map with no supporting soil data",
        "A rating table for one planned building only",
        "Maps plus data describing soils across an area",
        "A field test of one pit on one parcel"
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
    "contentHash": "4b761a0af320150346f2bf62898318e2bd8a72dca7db8f99fc49bc6b549eebcc"
  },
  {
    "id": "soil-lab:survey-maps-site:map-unit-meaning",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One colored patch stands for one kind of ground.",
    "buildsOn": [
      "soil-lab:survey-maps-site:what-is-survey"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "What does one map unit on a soil map represent?",
      "choices": [
        "The exact soil at every single inch",
        "One soil series with no other components",
        "A property boundary and nothing more",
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
    "contentHash": "30b094cd5d48f9ec07c0e28ff4c2ab4802479d23e26c60e45a2a70b1a886ad36"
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
        "The county zoning map for the parcel",
        "A soil test report from a private lab",
        "The state highway soil boring log"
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
    "contentHash": "19ca33f6d2216edbdd1cf57abb896a9f8d0042b5f78b539d67ad5a52c27c0358"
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
        "It is the very best soil for septic fields",
        "Unfavorable features; special design or new site",
        "Limitations are minor and easily overcome",
        "No rating exists for this kind of soil"
      ],
      "correct": "Unfavorable features; special design or new site",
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
    "contentHash": "8cf991246bc09e268891ac21d7f685f0c47e060f04c7dcefdda1351be0aa38f6"
  },
  {
    "id": "soil-lab:survey-maps-site:map-vs-field",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil survey, maps & site evaluation question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "The auger disagrees with the colored patch.",
    "buildsOn": [
      "soil-lab:survey-maps-site:rating-very-limited"
    ],
    "useElsewhere": [
      "envirothon: Soil survey, maps & site evaluation station practice"
    ],
    "answer": {
      "prompt": "Map says loam, auger at your exact spot finds wet clay. What wins for that spot?",
      "choices": [
        "The map, because map units have no inclusions",
        "Whichever reading was taken most recently",
        "The field check; maps are county-scale",
        "Neither; the rating alone decides the site"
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
    "contentHash": "55444c4967564e0abb382fc2b1912f0c816c9a868fa2df8964191e665fa74c1a"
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
        "The exact capability class of the whole parcel",
        "Laboratory nutrient levels for the field",
        "The legal boundary of the map unit",
        "Texture, color, wetness, depth to limits"
      ],
      "correct": "Texture, color, wetness, depth to limits",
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
    "contentHash": "8c30b9c4148e3fe5ad19271a64829cc21efc0f0c1ae266f2237bd1116f918cbc"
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
        "Apply nutrients before restoring cover and roots"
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
    "contentHash": "3db37fec496834be25895a1e5a7a16b20ddabd08aa7bf0c2714f2793a32a9edd"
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
        "Prime farmland cannot be built on by law",
        "Easiest to build on, hardest to replace",
        "Flat land is the hardest land to develop",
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
    "contentHash": "25e24580547c2a2b8c2e4440f8934f633c7d43e789dd5ac1b094ad31bbf7b456"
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
        "Recommend first and check the site later",
        "Copy a neighbor plan without checking",
        "Read the survey, verify in field, then defend",
        "Dig first and never read any soil maps"
      ],
      "correct": "Read the survey, verify in field, then defend",
      "derivation": "Survey, site check, then a defended recommendation is the professional chain. Each step constrains the next: the survey frames hypotheses, field evidence tests them at the point of use, and the recommendation states residual uncertainty."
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
    "contentHash": "22b6a9d72daaafaa0bfed37427fc14c04a798feb13078add0344d361670d5cd1"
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
        "It puts every acre into row crops each year",
        "It relies on the map rating without field checks",
        "It treats the wet spot as the best building site",
        "Uses match capability and claims are field-checked"
      ],
      "correct": "Uses match capability and claims are field-checked",
      "derivation": "Strong plans match use to soil, protect water, admit trade-offs, and verify on site. A defensible plan also names trade-offs explicitly, because protecting water and capability on one parcel can reduce the area available for production."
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
    "contentHash": "d93f10dd7502e62e0179d51e39e79414c073a8d5eb0cb15a82f162c99dfb25f4"
  }
];
