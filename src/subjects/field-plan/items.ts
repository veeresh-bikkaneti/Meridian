/**
 * Field Plan records — slice B dark coursework. Labelled oral-presentation practice substitute: data, plan, present. Never presented as the real oral.
 * Original questions, UNVERIFIED until educator sign-off; no
 * competition test text is used.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import { toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
export const FIELD_PLAN_RECORDS: SubjectItem[] = [
  {
    "id": "field-plan:steps:order",
    "group": "7-10",
    "objective": "After this, a child can order look, plan, tell as the field plan steps, shown by three picture cards.",
    "standard": "UNVERIFIED",
    "why": "Three cards lie on a table out of order.",
    "buildsOn": [],
    "useElsewhere": [
      "school: planning a project in steps"
    ],
    "answer": {
      "prompt": "What order makes a strong field plan?",
      "choices": [
        "Look at the place, make a plan, tell the plan",
        "Tell the plan, look later, plan last",
        "Look, tell, then make the plan"
      ],
      "correct": "Look at the place, make a plan, tell the plan",
      "derivation": "Evidence first, then a plan, then presenting it."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "field-plan:data:count-first",
    "group": "7-10",
    "objective": "After this, a child can choose counting before deciding, shown by a team at a pond edge.",
    "standard": "UNVERIFIED",
    "why": "A team stands at a pond with notebooks closed.",
    "buildsOn": [
      "field-plan:steps:order"
    ],
    "useElsewhere": [
      "science: observing before experimenting"
    ],
    "answer": {
      "prompt": "Before fixing a pond bank, what should a team do first?",
      "choices": [
        "Count and note what is there",
        "Start digging the bank",
        "Order plants before visiting"
      ],
      "correct": "Count and note what is there",
      "derivation": "Notes and counts show what the place needs."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "field-plan:present:everyone-speaks",
    "group": "10-18",
    "objective": "After this, a learner can share speaking parts across a team, shown by a rehearsal roster.",
    "standard": "UNVERIFIED",
    "why": "A rehearsal roster lists one name again and again.",
    "buildsOn": [
      "field-plan:steps:order"
    ],
    "useElsewhere": [
      "school: sharing speaking parts in a team"
    ],
    "answer": {
      "prompt": "In a team presentation, what earns the strongest teamwork mark?",
      "choices": [
        "Every member presents a part",
        "The strongest speaker presents throughout",
        "One voice reads every slide"
      ,
        "Members speak only if asked"
      ],
      "correct": "Every member presents a part",
      "derivation": "Judges reward shared presenting across the whole team."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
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
        "Our counts showed bare banks along most of the creek",
        "Creeks like ours usually need help",
        "Our team visited the creek twice"
      ,
        "Our plan has three parts"
      ],
      "correct": "Our counts showed bare banks along most of the creek",
      "derivation": "Measured evidence makes a plan believable."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "field-plan:plan:alternatives",
    "group": "10-18",
    "objective": "After this, a learner can compare two fixes before choosing, shown by two sketches of one bank.",
    "standard": "UNVERIFIED",
    "why": "Two sketches show different fixes for one bank.",
    "buildsOn": [
      "field-plan:present:use-data"
    ],
    "useElsewhere": [
      "decisions: comparing two possible fixes"
    ],
    "answer": {
      "prompt": "Why compare two possible fixes before choosing one?",
      "choices": [
        "Costs and effects differ between fixes",
        "Two fixes always cost the same",
        "Comparing fixes takes no extra time"
      ,
        "The cheaper fix is always stronger"
      ],
      "correct": "Costs and effects differ between fixes",
      "derivation": "Comparing options shows the chosen fix fits the place."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "field-plan:plan:who-pays",
    "group": "10-18",
    "objective": "After this, a learner can name who maintains a fix over time, shown by a planting plan with no caretaker.",
    "standard": "UNVERIFIED",
    "why": "A planting plan names no caretaker at all.",
    "buildsOn": [
      "field-plan:plan:alternatives"
    ],
    "useElsewhere": [
      "gardening: planning who waters each season"
    ],
    "answer": {
      "prompt": "What must a planting plan name besides the plants?",
      "choices": [
        "Who will care for them each season",
        "The exact weather on planting day",
        "A fence around every plant"
      ,
        "How tall the plants grow in year one"
      ],
      "correct": "Who will care for them each season",
      "derivation": "Maintenance keeps a fix alive after planting day."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "field-plan:judge:questions",
    "group": "18+",
    "objective": "After this, a learner can prepare for judge questions with data, shown by a team rehearsing answers.",
    "standard": "UNVERIFIED",
    "why": "A team rehearses answers the night before judging.",
    "buildsOn": [
      "field-plan:present:everyone-speaks"
    ],
    "useElsewhere": [
      "school: answering questions with your data"
    ],
    "answer": {
      "prompt": "A judge asks why your buffer width was chosen. Strongest reply?",
      "choices": [
        "Cite the slope and runoff data behind it",
        "Say other teams used the same width",
        "Offer to widen it immediately"
      ,
        "Repeat the question back to the judge"
      ],
      "correct": "Cite the slope and runoff data behind it",
      "derivation": "Data-backed answers show the plan was reasoned."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "field-plan:judge:limits",
    "group": "18+",
    "objective": "After this, a learner can state a plan limit honestly, shown by a closing slide draft.",
    "standard": "UNVERIFIED",
    "why": "A closing slide claims a fix solves everything.",
    "buildsOn": [
      "field-plan:judge:questions"
    ],
    "useElsewhere": [
      "presenting: an honest closing slide"
    ],
    "answer": {
      "prompt": "What should a closing slide honestly include?",
      "choices": [
        "Limits and next steps",
        "A guarantee the fix will work",
        "Only the successes so far"
      ,
        "Thanks, with no follow-up plan"
      ],
      "correct": "Limits and next steps",
      "derivation": "Honest limits and next steps build judge trust."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  }
];
export function fieldUnits(): UnitItem[] { return FIELD_PLAN_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return FIELD_PLAN_RECORDS.filter((r) => r.group === group).map(toUnitItem);
}
