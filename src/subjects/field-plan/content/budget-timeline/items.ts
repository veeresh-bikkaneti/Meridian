import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Plan budget and timeline — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_BUDGET_TIMELINE: SubjectItem[] = [
  {
    "id": "field-plan:budget-timeline:add-costs",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner budget timeline question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team prices plants and mulch for a pretend rain garden.",
    "buildsOn": [
      "field-plan:compare-alternatives:cheaper-challenge"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Plants cost 20 coins and mulch costs 10 coins. What is the total?",
      "choices": [
        "30 coins",
        "200 coins",
        "10 coins",
        "20 coins"
      ],
      "correct": "30 coins",
      "derivation": "You got it! Adding the cost list — 20 plus 10 — gives a total of 30 coins."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:plan:who-pays",
    "group": "10-18",
    "objective": "After this, a learner can name who maintains a fix over time, shown by a planting plan with no caretaker.",
    "standard": "UNVERIFIED",
    "why": "A planting plan names no caretaker at all.",
    "buildsOn": [
      "field-plan:budget-timeline:add-costs"
    ],
    "useElsewhere": [
      "gardening: planning who waters each season"
    ],
    "answer": {
      "prompt": "What must a planting plan name besides the plants?",
      "choices": [
        "The exact weather on planting day",
        "Who will care for them each season",
        "A fence around every plant",
        "How tall the plants grow in year one"
      ],
      "correct": "Who will care for them each season",
      "derivation": "Maintenance keeps a fix alive after planting day."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:budget-timeline:buffer-safety",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready budget timeline question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Two pretend plans both total 60 coins, but only one keeps a buffer.",
    "buildsOn": [
      "field-plan:plan:who-pays"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Plan A spends all 60 coins. Plan B spends 55 and keeps 5 as buffer. Prices might rise a little. Which plan is safer, and why?",
      "choices": [
        "Plan A, because spending more is always better",
        "Plan B, because the buffer absorbs a small price rise",
        "Both are equally safe",
        "Neither, buffers never help"
      ],
      "correct": "Plan B, because the buffer absorbs a small price rise",
      "derivation": "Smart planning! A small buffer turns a price surprise into a shrug instead of a broken plan."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:budget-timeline:budget-cut",
    "group": "18+",
    "objective": "After this, a learner can answer a master budget timeline question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A pretend judge cuts a team's pretend budget from 60 to 45 coins.",
    "buildsOn": [
      "field-plan:budget-timeline:buffer-safety"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Your plan costs 55 coins plus a 5 buffer. The budget drops to 45. What revision keeps the goal feasible?",
      "choices": [
        "Keep every item and ignore the new limit",
        "Drop the buffer and borrow pretend coins",
        "Buy fewer plants first, keep mulch and a small buffer, and add more plants later",
        "Cancel the whole garden"
      ],
      "correct": "Buy fewer plants first, keep mulch and a small buffer, and add more plants later",
      "derivation": "Excellent revision! You protected the goal, the order of steps, and a buffer under a tighter constraint."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
