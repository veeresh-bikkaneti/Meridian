import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Present clearly — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_PRESENT_CLEARLY: SubjectItem[] = [
  {
    "id": "field-plan:present-clearly:plain-words",
    "group": "7-10",
    "objective": "After this, a learner can answer a beginner present clearly question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team turns a tangled sentence into words everyone can follow.",
    "buildsOn": [
      "field-plan:team-talk:absent-member"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Which sentence uses plain words?",
      "choices": [
        "Utilize vegetation to ameliorate erosion",
        "Use plants to stop soil washing away",
        "Implement flora for sediment mitigation",
        "Commence botanical intervention forthwith"
      ],
      "correct": "Use plants to stop soil washing away",
      "derivation": "Plain and clear! Simple words let every listener picture the plan at once."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:present-clearly:chart-and-sentence",
    "group": "7-10",
    "objective": "After this, a learner can answer a explorer present clearly question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A team pairs a three-bar chart with one spoken sentence.",
    "buildsOn": [
      "field-plan:present-clearly:plain-words"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Your chart shows three wet spots, and you say, 'These three spots flood first.' How do chart and sentence help each other?",
      "choices": [
        "Only the sentence matters",
        "They repeat nothing and confuse listeners",
        "The chart shows where, and the sentence tells listeners what to notice",
        "Only the chart matters"
      ],
      "correct": "The chart shows where, and the sentence tells listeners what to notice",
      "derivation": "Lovely teamwork between picture and words — the visual shows, the sentence guides."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:present-clearly:retell-test",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready present clearly question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Two practice talks are tested by asking a new listener to retell the plan.",
    "buildsOn": [
      "field-plan:present-clearly:chart-and-sentence"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "Talk A is fast and full of jargon. Talk B is slower, plain, and ends with a clear ask. Which can a new listener retell best?",
      "choices": [
        "Neither can be retold",
        "Both equally, style never matters",
        "Talk A, because speed sounds expert",
        "Talk B, because pace, plain words, and a clear ask aid memory"
      ],
      "correct": "Talk B, because pace, plain words, and a clear ask aid memory",
      "derivation": "Well judged! Clarity is measured by what listeners can retell, not by fancy words."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  },
  {
    "id": "field-plan:present-clearly:simple-chart",
    "group": "18+",
    "objective": "After this, a learner can answer a master present clearly question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A pretend judge calls a team's chart too simple and asks for proof.",
    "buildsOn": [
      "field-plan:present-clearly:retell-test"
    ],
    "useElsewhere": [
      "envirothon: field-plan practice"
    ],
    "answer": {
      "prompt": "A judge says your three-bar chart is too simple. What revision defends and improves it?",
      "choices": [
        "Keep three clear bars, add the measured numbers on each, and explain how they were checked",
        "Remove the chart entirely",
        "Argue that proof is unnecessary",
        "Add ten more bars and tiny labels"
      ],
      "correct": "Keep three clear bars, add the measured numbers on each, and explain how they were checked",
      "derivation": "Strong revision! You added proof without clutter, so clarity and evidence both win."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false
  }
];
