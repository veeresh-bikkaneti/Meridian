import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Team roles and talk structure — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_TEAM_TALK: SubjectItem[] = [
  {
    "id": "field-plan:steps:order",
    "group": "7-10",
    "objective": "After this, a child can order look, plan, tell as the field plan steps, shown by three picture cards.",
    "standard": "UNVERIFIED",
    "why": "Three cards lie on a table out of order.",
    "buildsOn": [
      "field-plan:budget-timeline:budget-cut"
    ],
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
    "leadPolicy": "answer-not-in-lead",
    "released": false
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
      "prompt": "In official Envirothon oral presentation, what does the rubric score for participation?",
      "choices": [
        "The strongest speaker presents throughout",
        "One voice reads every slide",
        "All five members participate orally, sharing parts fairly",
        "Members speak only if asked"
      ],
      "correct": "All five members participate orally, sharing parts fairly",
      "derivation": "Official scoring rewards equal participation: all five team members must participate in the oral presentation."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:team-talk:shared-vs-solo",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready team talk question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team compares one speaker doing everything with everyone taking a part.",
    "buildsOn": [
      "field-plan:present:everyone-speaks"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Which practice structure is clearer and fairer for a team talk?",
      "choices": [
        "Nobody prepares and they improvise",
        "One person speaks while others stay silent",
        "Everyone talks at once",
        "Shared roles where each member speaks a clear part with handoffs"
      ],
      "correct": "Shared roles where each member speaks a clear part with handoffs",
      "derivation": "Exactly! Shared roles mean every voice is heard and handoffs keep the talk easy to follow."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:team-talk:absent-member",
    "group": "18+",
    "objective": "After this, a learner can answer a master team talk question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A pretend judge asks what happens if the evidence speaker is absent on practice day.",
    "buildsOn": [
      "field-plan:team-talk:shared-vs-solo"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Your evidence speaker cannot attend practice. What is the strongest revision?",
      "choices": [
        "Redistribute that part among teammates, keep signposts and handoffs, and note who covers each piece",
        "Let one person take over the whole talk",
        "Cancel the practice",
        "Skip the evidence section entirely"
      ],
      "correct": "Redistribute that part among teammates, keep signposts and handoffs, and note who covers each piece",
      "derivation": "Resilient teamwork! The shared plan survives because roles can flex while structure stays clear."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
