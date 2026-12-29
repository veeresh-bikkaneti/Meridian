import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Answer judges and admit limits — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_JUDGES_LIMITS: SubjectItem[] = [
  {
    "id": "field-plan:judge:questions",
    "group": "18+",
    "objective": "After this, a learner can prepare for judge questions with data, shown by a team rehearsing answers.",
    "standard": "UNVERIFIED",
    "why": "A team rehearses answers the night before judging.",
    "buildsOn": [
      "field-plan:present-clearly:simple-chart"
    ],
    "useElsewhere": [
      "school: answering questions with your data"
    ],
    "answer": {
      "prompt": "A judge asks why your buffer width was chosen. Strongest reply?",
      "choices": [
        "Say other teams used the same width",
        "Offer to widen it immediately",
        "Cite the slope and runoff data behind it",
        "Repeat the question back to the judge"
      ],
      "correct": "Cite the slope and runoff data behind it",
      "derivation": "Data-backed answers show the plan was reasoned."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:judge:limits",
    "group": "18+",
    "objective": "After this, a learner can state a plan limit honestly, shown by a closing slide draft (practice advice, not an official rule).",
    "standard": "UNVERIFIED",
    "why": "A closing slide claims a fix solves everything.",
    "buildsOn": [
      "field-plan:judge:questions"
    ],
    "useElsewhere": [
      "presenting: an honest closing slide"
    ],
    "answer": {
      "prompt": "Practice advice (not an official rubric rule): what should a closing slide honestly include?",
      "choices": [
        "A guarantee the fix will work",
        "Only the successes so far",
        "Thanks, with no follow-up plan",
        "Limits and next steps"
      ],
      "correct": "Limits and next steps",
      "derivation": "As practice advice, honest limits and next steps make a closing slide stronger; the official rubric scores the conclusion and visual aids generally, with no closing-slide rule."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:judges-limits:guess-vs-admit",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready judges limits question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team decides between guessing and admitting a limit to pretend judges.",
    "buildsOn": [
      "field-plan:judge:limits"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "A judge asks about winter growth you never tested. Which answer builds the most trust?",
      "choices": [
        "Change the subject",
        "Admit you have not tested it and offer a frost check as the next step",
        "Say the question is unfair",
        "Invent a confident number"
      ],
      "correct": "Admit you have not tested it and offer a frost check as the next step",
      "derivation": "Trust earned! Honest limits plus a next step beat a guess every time."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:judges-limits:hard-constraint",
    "group": "18+",
    "objective": "After this, a learner can answer a master judges limits question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Pretend judges halve a team's pretend budget and ask for a live revision.",
    "buildsOn": [
      "field-plan:judges-limits:guess-vs-admit"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Judges cut your pretend budget in half and ask what changes. What is the strongest live response?",
      "choices": [
        "Blame the judges for the limit",
        "Panic and abandon the plan",
        "Listen, answer directly with a smaller first phase, admit what still needs testing, and stay calm",
        "Promise the full plan at half cost with no changes"
      ],
      "correct": "Listen, answer directly with a smaller first phase, admit what still needs testing, and stay calm",
      "derivation": "Composed and credible! You revised under constraint while being honest about limits."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
