/**
 * Field Plan records — slice B dark coursework. Labelled oral-presentation practice substitute: data, plan, present. Never presented as the real oral.
 * Original questions, UNVERIFIED until educator sign-off; no
 * competition test text is used.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../math/items.ts";
export { SubjectItemSchema } from "../math/items.ts";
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "What order makes a strong field plan?",
      "choices": [
        "Look at the place, make a plan, tell the plan",
        "Tell first, look later, plan last",
        "Plan, tell, never look"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "Before fixing a pond bank, what should a team do first?",
      "choices": [
        "Count and note what is there",
        "Dig at once",
        "Plant anything handy"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "In a team presentation, what earns the strongest teamwork mark?",
      "choices": [
        "Every member presents a part",
        "One member talks throughout",
        "Nobody speaks, slides only"
      ,
        "The tallest member presents"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "Which opening uses evidence best?",
      "choices": [
        "Our counts showed bare banks along most of the creek",
        "We feel the creek is sad",
        "Everyone knows creeks matter"
      ,
        "Our poster is the prettiest"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "Why compare two possible fixes before choosing one?",
      "choices": [
        "Costs and effects differ between fixes",
        "Judges dislike choices",
        "The first idea is always best"
      ,
        "Two sketches look better"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "What must a planting plan name besides the plants?",
      "choices": [
        "Who will care for them each season",
        "The colour of the fence",
        "A song for planting day"
      ,
        "A name for the team"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "A judge asks why your buffer width was chosen. Strongest reply?",
      "choices": [
        "Cite the slope and runoff data behind it",
        "Say it looked nice",
        "Change the plan on the spot"
      ,
        "Say the width was a guess"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "What should a closing slide honestly include?",
      "choices": [
        "Limits and next steps",
        "A promise of perfection",
        "No mention of cost"
      ,
        "A joke to end on"
      ],
      "correct": "Limits and next steps",
      "derivation": "Honest limits and next steps build judge trust."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  }
];
export function toAnswerEntry(record: SubjectItem): SubjectAnswer { return record.answer; }
export function toUnitItem(record: SubjectItem): UnitItem {
  const { answer: _answer, provenance: _p, media: _m, leadPolicy: _l, ...unit } = record;
  return unit;
}
export function fieldUnits(): UnitItem[] { return FIELD_PLAN_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return FIELD_PLAN_RECORDS.filter((r) => r.group === group).map(toUnitItem);
}
