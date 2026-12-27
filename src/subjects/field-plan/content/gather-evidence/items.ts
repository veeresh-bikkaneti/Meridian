import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Collect and judge evidence — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_GATHER_EVIDENCE: SubjectItem[] = [
  {
    "id": "field-plan:data:count-first",
    "group": "7-10",
    "objective": "After this, a child can choose counting before deciding, shown by a team at a pond edge.",
    "standard": "UNVERIFIED",
    "why": "A team stands at a pond with notebooks closed.",
    "buildsOn": [
      "field-plan:state-problem:defend-mud"
    ],
    "useElsewhere": [
      "science: observing before experimenting"
    ],
    "answer": {
      "prompt": "Before fixing a pond bank, what should a team do first?",
      "choices": [
        "Start digging the bank",
        "Count and note what is there",
        "Order plants before visiting"
      ],
      "correct": "Count and note what is there",
      "derivation": "Notes and counts show what the place needs."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:present:use-data",
    "group": "10-18",
    "objective": "After this, a learner can cite measured numbers inside a plan, shown by two draft openings.",
    "standard": "UNVERIFIED",
    "why": "Two draft openings sit side by side on a desk.",
    "buildsOn": [
      "field-plan:data:count-first"
    ],
    "useElsewhere": [
      "writing: opening with measured evidence"
    ],
    "answer": {
      "prompt": "Which opening uses evidence best?",
      "choices": [
        "Creeks like ours usually need help",
        "Our team visited the creek twice",
        "Our plan has three parts",
        "Our counts showed bare banks along most of the creek"
      ],
      "correct": "Our counts showed bare banks along most of the creek",
      "derivation": "Measured evidence makes a plan believable."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:gather-evidence:photo-vs-measures",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready gather evidence question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team weighs one sunny photo against repeated soil readings.",
    "buildsOn": [
      "field-plan:present:use-data"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Which evidence best supports 'the shady bed stays damper'?",
      "choices": [
        "A drawing of a watering can",
        "One photo of dark soil",
        "A friend saying shade feels damp",
        "Soil readings from both beds, checked three times each"
      ],
      "correct": "Soil readings from both beds, checked three times each",
      "derivation": "Well judged! Repeated measurements from both beds fit the claim far better than a single photo or a guess."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:gather-evidence:odd-reading",
    "group": "18+",
    "objective": "After this, a learner can answer a master gather evidence question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A pretend judge spots one soil reading that disagrees with a team's claim.",
    "buildsOn": [
      "field-plan:gather-evidence:photo-vs-measures"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "One of nine readings disagrees with your claim. What is the best response?",
      "choices": [
        "Say you would recheck that bed, report the odd result honestly, and revise the claim if rechecks confirm it",
        "Throw away all nine readings",
        "Claim the judge misread it",
        "Hide that reading"
      ],
      "correct": "Say you would recheck that bed, report the odd result honestly, and revise the claim if rechecks confirm it",
      "derivation": "Honest and scientific! Rechecking and revising beats hiding an awkward result every time."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
