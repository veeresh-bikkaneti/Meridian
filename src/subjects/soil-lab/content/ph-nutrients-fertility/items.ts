import type { SubjectItem } from "../../../kit/subject-item.ts";

/** pH, nutrients & fertility — fresh-authored records, UNVERIFIED, dark. Source: USDA NRCS Soil Quality Agronomy Technical Note 8 (soil pH). */
export const RECORDS_PH_NUTRIENTS_FERTILITY: SubjectItem[] = [
  {
    "id": "soil-lab:ph-nutrients-fertility:ph-basic",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "The scale runs from acid through neutral to basic.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "A sample reads pH 8. Is it acid, neutral, or basic?",
      "choices": [
        "It cannot be read",
        "Basic",
        "Acid",
        "Neutral"
      ],
      "correct": "Basic",
      "derivation": "Above 7 is basic (alkaline), 7 is neutral, below 7 is acid."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "beginner",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "ph-scale"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "a01d145a7db7f71ebd2630097793a3ef1ac6507c948d0cbc172454d81612ec61"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:lime-lifts",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A sour, acid bed needs a gentle lift, not a shock.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:ph-basic"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "What is spread on acid soil to lift its pH?",
      "choices": [
        "Salt",
        "Vinegar",
        "Lime",
        "Sand"
      ],
      "correct": "Lime",
      "derivation": "Lime neutralises acidity and raises pH toward neutral, helping nutrients become available."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "beginner",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "lime",
      "ph-scale"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d2e68a7998475758383187d218fc2e89ac08e4bff2cb05c8904b581ba51c224d"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:ph-hundred",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Steps on this scale multiply instead of adding.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:lime-lifts"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "How much more acid is pH 4 than pH 6?",
      "choices": [
        "Twice as acid as the higher reading",
        "Ten times more acid than pH 6 is",
        "Four times more acid than pH 6 is",
        "A hundred times more acid"
      ],
      "correct": "A hundred times more acid",
      "derivation": "Each step is ten times: two steps down means 10 x 10 = a hundred times."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "explorer",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "ph-steps"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "666da0d09a2ec69b03342f97f60bf9b6b6141def630d2a64a1276ef6f8809e4e"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:acid-locks-nutrients",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Very acid soil can hold food plants cannot reach.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:ph-hundred"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "Why does strong acidity hurt many crops?",
      "choices": [
        "Some nutrients lock up and roots struggle",
        "Plants dislike the sour taste of the soil",
        "Acid slowly turns the soil into hard rock",
        "Rain stops falling on strongly acid fields"
      ],
      "correct": "Some nutrients lock up and roots struggle",
      "derivation": "pH controls nutrient availability; very acid soil locks up food and can release harmful metals."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "explorer",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "ph-scale",
      "nutrients"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "b7e9d2fed1f953e72b3d7e14281729437c26b1f52bbc62b2817beeef8eb8459d"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:dark-fertile",
    "group": "18+",
    "objective": "After this, a learner can answer a master pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Dark, crumbly topsoil smells earthy after rain.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:acid-locks-nutrients"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "What does organic matter do for fertility?",
      "choices": [
        "Replaces sunlight for the growing crop plants above",
        "Feeds soil life and holds water and nutrients",
        "Makes the soil heavier and nothing else",
        "Stops all drainage through the profile"
      ],
      "correct": "Feeds soil life and holds water and nutrients",
      "derivation": "Organic matter is the pantry and sponge of soil: nutrients, water holding and structure."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "master",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "organic-matter"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "7845f2e0695652431e4aa15a263ad316fdeef3294d7f2ee8b4a74d4cafd9f29a"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:cover-roots-health",
    "group": "10-18",
    "objective": "After this, a learner can answer a field pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Living roots stay in the ground between main crops.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:dark-fertile"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "Why keep living roots and cover on soil between crops?",
      "choices": [
        "Cover stops rain from ever reaching soil",
        "Roots make the pH exactly neutral always",
        "Roots feed soil life and hold soil in place",
        "To hide the bare field from the neighbours next door"
      ],
      "correct": "Roots feed soil life and hold soil in place",
      "derivation": "Soil-health basics: keep soil covered, keep living roots, disturb less, grow diversity."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "field-ready",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "soil-health-basics",
      "organic-matter"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "f3d0657a12db4a354998509cc289556aaf7276c9b9bd07bee15052aeb4d3bb55"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:fertility-plan",
    "group": "10-18",
    "objective": "After this, a learner can answer a field pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A test shows acid soil, low matter, hungry crop.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:cover-roots-health"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "Best first plan for acid, low-organic-matter soil?",
      "choices": [
        "Add sand until the whole bed drains fast",
        "Flood the bed every week through summer",
        "Spread salt to sweeten the acid soil",
        "Lime, add organic matter, feed as tested"
      ],
      "correct": "Lime, add organic matter, feed as tested",
      "derivation": "Fix pH and organic matter first; nutrient additions work better once soil can hold them."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "field-ready",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "nutrients",
      "lime",
      "organic-matter"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d17c4dcf6bacf2aab3df5ad3e164e6956a586eff2c16c10d16fd0774105dae9e"
  },
  {
    "id": "soil-lab:ph-nutrients-fertility:defend-fertility",
    "group": "10-18",
    "objective": "After this, a learner can answer a master pH, nutrients & fertility question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team defends a fertility plan with numbers.",
    "buildsOn": [
      "soil-lab:ph-nutrients-fertility:fertility-plan"
    ],
    "useElsewhere": [
      "envirothon: pH, nutrients & fertility station practice"
    ],
    "answer": {
      "prompt": "Soil reads pH 5. A teammate says it is only a little more acid than neutral. Best reply?",
      "choices": [
        "pH 5 is a hundred times more acid than pH 7",
        "pH 5 is basically neutral for most garden crops",
        "Acid soil needs vinegar to balance it out",
        "The numbers on the scale do not matter"
      ],
      "correct": "pH 5 is a hundred times more acid than pH 7",
      "derivation": "Two pH steps below neutral is 10 x 10: a hundredfold difference worth correcting."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "soil:ph-nutrients-fertility",
    "tier": "master",
    "lessonId": "soil-lesson:ph-nutrients-fertility",
    "taughtConcepts": [
      "ph-steps",
      "nutrients",
      "soil-health-basics"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "Soil Quality Agronomy Technical Note 8 (soil pH)",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2023-04/nrcs142p2_053252.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "d4c3a60205f9e4cdcce9a7c4c7451c2a8349b295d5802c3d35b75449a421d4f3"
  }
];
