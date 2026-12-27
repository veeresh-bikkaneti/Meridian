import type { SubjectItem } from "../../../kit/subject-item.ts";

/** Soil formation & horizons — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS New Hampshire Soils Handbook. */
export const RECORDS_FORMATION_HORIZONS: SubjectItem[] = [
  {
    "id": "soil-lab:formation-horizons:formation-five",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Soil is made slowly, by more than one helper working together.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "Which list names helpers that make soil over time?",
      "choices": [
        "Climate, life, land shape, parent material, time",
        "Only rain, wind, and flowing water over long ages",
        "Only worms, roots, and fallen leaves together",
        "Only rock, fire, and shaking ground below"
      ],
      "correct": "Climate, life, land shape, parent material, time",
      "derivation": "Soil forms from climate, organisms, relief (land shape), parent material, and time — all five together."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "beginner",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "formation-factors"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "8a9284ba64935a21b480fef215e7e373c0616eb949e09480f2bc1635dd92190c"
  },
  {
    "id": "soil-lab:formation-horizons:a-horizon-dark",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "The top mineral band is the darkest one in the pit.",
    "buildsOn": [
      "soil-lab:formation-horizons:formation-five"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "Why is the A horizon usually dark?",
      "choices": [
        "It is painted dark by roots growing through it",
        "It holds the most decayed plant material",
        "It is made mostly of solid, unbroken rock",
        "It never gets wet, even in heavy rain"
      ],
      "correct": "It holds the most decayed plant material",
      "derivation": "Decayed plant material darkens the A horizon, the mineral topsoil where most roots feed."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "field-ready",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "topsoil-subsoil",
      "horizon-order"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "82fd70babe9ab6abd302856c1112d52bdd58b1d9010c36c4f3c08802e0557d3d"
  },
  {
    "id": "soil-lab:formation-horizons:e-horizon-pale",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "One pale band looks washed out compared with its neighbours.",
    "buildsOn": [
      "soil-lab:formation-horizons:a-horizon-dark"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "A pale, light-grey band sits under the topsoil. Which horizon is it most likely to be?",
      "choices": [
        "Layer R",
        "Layer O",
        "Layer E",
        "Layer B"
      ],
      "correct": "Layer E",
      "derivation": "E is the pale layer material has washed out of, leaving light colours behind."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "explorer",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "horizon-order",
      "profile-reading"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "52216cf1247c88996a60afe42f86825f195a0d56cab467fa795622a49f2f447c"
  },
  {
    "id": "soil-lab:formation-horizons:c-horizon-parent",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Below the gathered band, the digging turns gritty.",
    "buildsOn": [
      "soil-lab:formation-horizons:e-horizon-pale"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "What is the C horizon mostly made of?",
      "choices": [
        "Loose leaves that fell this autumn season",
        "Solid bedrock that cannot be dug by hand",
        "Dark topsoil rich in decayed plant matter",
        "Broken parent material, little changed"
      ],
      "correct": "Broken parent material, little changed",
      "derivation": "C is substratum: weathered parent material above bedrock, little affected by surface processes."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "explorer",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "parent-material"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "8dba95f8536db7369d461b9c50e69532d0f8af092fab19ef787bb778ddc331bd"
  },
  {
    "id": "soil-lab:formation-horizons:hilltop-vs-hollow",
    "group": "10-18",
    "objective": "After this, a learner can answer a field Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Two pits, one high and one in a dip, tell different stories.",
    "buildsOn": [
      "soil-lab:formation-horizons:c-horizon-parent"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "Which spot usually has thinner, drier soil?",
      "choices": [
        "The hilltop crest",
        "The low hollow",
        "Both are always equal",
        "The spot nearest the road"
      ],
      "correct": "The hilltop crest",
      "derivation": "Crests shed water and lose material, so soils stay thinner; hollows collect water and sediment."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "field-ready",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "landscape-position",
      "formation-factors"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "7de4c271771b1be1fd2f36091a02c3e709ced2a5429bf3a57b768da2c4eaa5c8"
  },
  {
    "id": "soil-lab:formation-horizons:profile-defend",
    "group": "18+",
    "objective": "After this, a learner can answer a master Soil formation & horizons question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team must defend a site reading from one pit wall.",
    "buildsOn": [
      "soil-lab:formation-horizons:hilltop-vs-hollow"
    ],
    "useElsewhere": [
      "envirothon: Soil formation & horizons station practice"
    ],
    "answer": {
      "prompt": "A pit shows thick dark A, no E, a browner dense B, then broken rock at depth. What is the best reading?",
      "choices": [
        "A flooded soil with almost no topsoil anywhere in the pit",
        "Deep, developed profile; material gathered in B",
        "A brand-new soil with no development at all",
        "Solid rock sitting right at the surface"
      ],
      "correct": "Deep, developed profile; material gathered in B",
      "derivation": "Thick dark A plus a developed B over C shows long formation in place; a missing E is normal in many soils."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:formation-horizons",
    "tier": "master",
    "lessonId": "soil-lesson:formation-horizons",
    "taughtConcepts": [
      "profile-reading",
      "landscape-position"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "New Hampshire Soils Handbook",
      "url": "https://efotg.sc.egov.usda.gov/references/public/NH/Soil_handbook_Final_Version.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "59bf85e3340030a0ca2b6913b6a241f69b238d36a03e757c3c8ef2c5d57a05d1"
  }
];
