import type { SubjectItem } from "../../../kit/subject-item.ts";
/** State the problem — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_STATE_PROBLEM: SubjectItem[] = [
  {
    "id": "field-plan:state-problem:name-the-problem",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner state problem question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team stands at a muddy bank with a blank notebook.",
    "buildsOn": [],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "What should the team write first in their plan?",
      "choices": [
        "The problem they can see at the pond",
        "The price of every plant",
        "Who talks last",
        "A guess about next year"
      ],
      "correct": "The problem they can see at the pond",
      "derivation": "A strong plan starts by naming the problem clearly, in words anyone can picture."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:state-problem:puddle-slope",
    "group": "7-10",
    "objective": "After this, a learner can answer a explorer state problem question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team stares at a puddle below a grassy slope after rain.",
    "buildsOn": [
      "field-plan:state-problem:name-the-problem"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Water pools at the gate after rain, and the ground slopes down toward the gate. What cause-and-effect link fits best?",
      "choices": [
        "Rain runs downhill and collects at the low gate",
        "Muddy shoes create the slope",
        "The garden beds drink all the rain",
        "The gate makes rain fall harder"
      ],
      "correct": "Rain runs downhill and collects at the low gate",
      "derivation": "Nice connecting! Sloping ground sends rainwater downhill, so it collects at the low gate — cause meets effect."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:state-problem:scope-choice",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready state problem question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Two teams compare a single muddy gate with flooding across a whole park.",
    "buildsOn": [
      "field-plan:state-problem:puddle-slope"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "One gate is muddy, but three paths across the park flood after rain. How should the scope change the plan?",
      "choices": [
        "Use the same tiny fix everywhere without checking",
        "Study all three paths, since the wider scope needs a bigger, shared plan",
        "Wait and hope the water leaves",
        "Plan only for the gate and ignore the paths"
      ],
      "correct": "Study all three paths, since the wider scope needs a bigger, shared plan",
      "derivation": "Exactly — wider scope means more places and people affected, so the plan must grow to match."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:state-problem:defend-mud",
    "group": "18+",
    "objective": "After this, a learner can answer a master state problem question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A pretend judge presses a team on whether mud or water is the real problem.",
    "buildsOn": [
      "field-plan:state-problem:scope-choice"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "A judge says, 'Isn't mud the problem, not water?' Your evidence shows pooling water makes the mud. What is the strongest reply?",
      "choices": [
        "Change the topic to a new problem",
        "Agree at once and drop your evidence",
        "Say pooling water is making this mud, so fixing the pooling tackles this mud too, and offer to sharpen the statement",
        "Insist mud does not exist"
      ],
      "correct": "Say pooling water is making this mud, so fixing the pooling tackles this mud too, and offer to sharpen the statement",
      "derivation": "Strong defense! You used evidence, kept the cause clear, and stayed open to a sharper statement."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
