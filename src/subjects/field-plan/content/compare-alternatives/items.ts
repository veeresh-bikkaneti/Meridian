import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Compare alternatives — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_COMPARE_ALTERNATIVES: SubjectItem[] = [
  {
    "id": "field-plan:plan:alternatives",
    "group": "10-18",
    "objective": "After this, a learner can compare two fixes before choosing, shown by two sketches of one bank.",
    "standard": "UNVERIFIED",
    "why": "Two sketches show different fixes for one bank.",
    "buildsOn": [
      "field-plan:gather-evidence:odd-reading"
    ],
    "useElsewhere": [
      "decisions: comparing two possible fixes"
    ],
    "answer": {
      "prompt": "Why compare two possible fixes before choosing one?",
      "choices": [
        "Costs and effects differ between fixes",
        "Two fixes always cost the same",
        "Comparing fixes takes no extra time",
        "The cheaper fix is always stronger"
      ],
      "correct": "Costs and effects differ between fixes",
      "derivation": "Comparing options shows the chosen fix fits the place."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:compare-alternatives:bins-hedge",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer compare alternatives question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team lists bins and a hedge as ways to stop litter reaching a creek.",
    "buildsOn": [
      "field-plan:plan:alternatives"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Bins are cheap but need emptying; a hedge shelters wildlife but grows slowly. What does comparing them show?",
      "choices": [
        "One option has only benefits",
        "Each option has a benefit and a drawback to weigh",
        "Cost is the only thing that matters",
        "Slow growth means hedges never help"
      ],
      "correct": "Each option has a benefit and a drawback to weigh",
      "derivation": "Great connecting! Every real option mixes benefits and drawbacks — naming both makes the choice fair."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:compare-alternatives:criteria-pick",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready compare alternatives question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team scores a fence, bins, and a hedge on cost, care, and wildlife.",
    "buildsOn": [
      "field-plan:compare-alternatives:bins-hedge"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Your criteria are low care and helping wildlife. Bins need weekly emptying, a fence blocks animals, and a hedge needs little care once grown. Which pick fits your criteria?",
      "choices": [
        "A fence, because it is tallest",
        "No pick is possible",
        "A hedge, accepting slow growth as the trade-off",
        "Bins, because they are cheapest to buy"
      ],
      "correct": "A hedge, accepting slow growth as the trade-off",
      "derivation": "Criteria in action! The hedge fits low care and wildlife best, and you named the trade-off honestly."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:compare-alternatives:cheaper-challenge",
    "group": "10-18",
    "objective": "After this, a learner can answer a master compare alternatives question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A pretend judge challenges a team with a cheaper option than their pick.",
    "buildsOn": [
      "field-plan:compare-alternatives:criteria-pick"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "A judge notes bins cost less than your hedge. How do you defend or revise well?",
      "choices": [
        "Switch picks instantly with no reason",
        "Refuse to discuss cost",
        "Say cost never matters",
        "Explain your criteria weighted wildlife and low care above purchase cost, but offer a bins-plus-hedge mix if the budget shrinks"
      ],
      "correct": "Explain your criteria weighted wildlife and low care above purchase cost, but offer a bins-plus-hedge mix if the budget shrinks",
      "derivation": "Masterful! You defended by criteria and showed a sensible revision if constraints change."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
