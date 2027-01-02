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
        "Neutral, because 8 is close to 7",
        "Basic",
        "Acid, because any reading above 0 is acid",
        "Basic only if the soil also contains lime"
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
    "contentHash": "4f794cc2b483f0f79bd17fcc0830290f958a820538977931da9b23b3fbf199c3"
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
        "Gypsum, which neutralizes acidity like lime",
        "Sand, which dilutes the acid in the bed",
        "Lime",
        "Sulfur, which raises pH toward neutral"
      ],
      "correct": "Lime",
      "derivation": "Lime neutralizes acidity and raises pH toward neutral, helping nutrients become available."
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
    "contentHash": "69da2a4f9980e5c181552475cb2c13522822d107d0ace7d6a8b32ac3623a037c"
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
        "Twenty times more acid than pH 6 is",
        "Ten times more acid than pH 6 is",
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
    "contentHash": "db6042d8ae6da0d7d73a27c86d7b9a8ffb3111b5c2fd7af01a4da001c2ebf440"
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
        "Acid soil holds nutrients too tightly on clay",
        "Roots grow faster but take up less water",
        "Nitrogen becomes more available as pH falls"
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
    "contentHash": "410be95c0326255951c5a685e26b924025e045cdd9e424ea897a343c6e77a37f"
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
        "Replaces the need for nitrogen and phosphorus",
        "Feeds soil life and holds water and nutrients",
        "Raises pH to neutral in every soil",
        "Stops drainage so nutrients cannot leach"
      ],
      "correct": "Feeds soil life and holds water and nutrients",
      "derivation": "Organic matter is the pantry and sponge of soil: nutrients, water holding and structure. Organic matter simultaneously buffers pH, contributes cation exchange sites, and mineralizes nitrogen, which is why its loss degrades several functions at once."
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
    "contentHash": "b3cbf9c8d33647e24ac6b893295738a13b038f53e3a4b33c6128e5d8ebd5d440"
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
        "Cover keeps soil bare between cash crops",
        "Roots raise pH to exactly neutral",
        "Roots feed soil life and hold soil in place",
        "Cover replaces the need for soil testing"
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
    "contentHash": "8615a899284409c800c99d0b304e24eee17525da9685a99fa690eb5f9abbd1d8"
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
        "Apply extra nitrogen before correcting pH",
        "Spread gypsum to raise the pH first",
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
    "contentHash": "9bca3e4d5d7d204aec383be3a41f516d5c23c0d3aff47dca651c359bddc7750b"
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
        "pH 5 is only twice as acid as pH 7",
        "pH 5 is close enough to neutral for most crops",
        "The gap matters only below pH 4"
      ],
      "correct": "pH 5 is a hundred times more acid than pH 7",
      "derivation": "Two pH steps below neutral is 10 x 10: a hundredfold difference worth correcting. The logarithmic scale also means lime requirement cannot be read from pH alone; reserve acidity on clay and humus governs the dose."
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
    "contentHash": "9e5dd0b20895dbb36da38f66027089d5ba753df49847c9110ff7eafd99d9f478"
  }
];
