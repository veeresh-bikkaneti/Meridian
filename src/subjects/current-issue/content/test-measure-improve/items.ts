import type { SubjectItem } from "../../../kit/subject-item.ts";
/** Test, measure, improve — 4 tiers, dark, UNVERIFIED under owner beta waiver. */
export const RECORDS_TEST_MEASURE_IMPROVE: SubjectItem[] = [
  {
    "id": "current-issue:plan:monitor-first",
    "group": "10-18",
    "objective": "After this, a learner can put measuring before fixing in a runoff plan, shown by a town choosing its first step.",
    "standard": "UNVERIFIED",
    "why": "A town argues about fixes before measuring anything.",
    "buildsOn": [
      "current-issue:stewardship-plan:defend-farm-plan"
    ],
    "useElsewhere": [
      "civics: measuring before a town spends"
    ],
    "answer": {
      "prompt": "A town wants cleaner creek water. What is the strongest first step?",
      "choices": [
        "Plant buffers on every bank first",
        "Ask residents which fix they prefer",
        "Copy a neighbouring town's plan",
        "Measure where pollution enters"
      ],
      "correct": "Measure where pollution enters",
      "derivation": "Data shows which sources matter most before money is spent."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:test-measure-improve",
    "tier": "beginner",
    "lessonId": "current-issue:test-measure-improve:lesson",
    "taughtConcepts": [
      "measure-first"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "73fb291e334ec580df16df0017a7615824c1400353d66687795a887747aee2bc"
  },
  {
    "id": "current-issue:test-measure-improve:test-before-feeding",
    "group": "10-18",
    "objective": "After this, a learner can answer a explorer test measure improve question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Theo's mixed sample test shows plenty of potassium but low phosphorus, and the farmer had planned to spread a blend containing both.",
    "buildsOn": [
      "current-issue:plan:monitor-first"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "What is the smartest next step, and why?",
      "choices": [
        "Spread the blend anyway because more is always better",
        "Add only phosphorus, matching nutrients to the test so money and creek are protected",
        "Skip all nutrients because one is already plenty",
        "Test again from one corner scoop and ignore the mixed sample"
      ],
      "correct": "Add only phosphorus, matching nutrients to the test so money and creek are protected",
      "derivation": "Smart use of evidence — the test lets the farmer feed plants what they lack without wasting the rest."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:test-measure-improve",
    "tier": "explorer",
    "lessonId": "current-issue:test-measure-improve:lesson",
    "taughtConcepts": [
      "soil-test",
      "adjust-plan"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "832ab42a8dbaa061e279dbba9f6250c99d8922b24e0a46e79ce25d9567d23676"
  },
  {
    "id": "current-issue:test-measure-improve:fair-trend",
    "group": "10-18",
    "objective": "After this, a learner can answer a field-ready test measure improve question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "Organic matter readings rise over several tests taken the same way each time, while a single test from a different depth and season jumps oddly.",
    "buildsOn": [
      "current-issue:test-measure-improve:test-before-feeding"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which evidence should guide the farmer's judgment?",
      "choices": [
        "The single odd test, because newest always wins",
        "Neither, because soil tests cannot show change",
        "The consistent trend from comparable sampling, with the odd test rechecked",
        "Whichever number is largest"
      ],
      "correct": "The consistent trend from comparable sampling, with the odd test rechecked",
      "derivation": "Careful reading — fair, repeatable sampling makes trends trustworthy, and one odd result earns a recheck, not a plan change."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:test-measure-improve",
    "tier": "field-ready",
    "lessonId": "current-issue:test-measure-improve:lesson",
    "taughtConcepts": [
      "sampling",
      "compare-results",
      "records"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "b83df4c8c1443ed2a72b63de8f75972176410f918aea7f532de3c5e59ddb34ed"
  },
  {
    "id": "current-issue:test-measure-improve:monitoring-design",
    "group": "18+",
    "objective": "After this, a learner can answer a master test measure improve question, shown by a first-try pick.",
    "standard": "UNVERIFIED",
    "why": "A grower adopts cover crops to build organic matter but has limited testing budget and needs to know within a few seasons whether the practice is paying off.",
    "buildsOn": [
      "current-issue:test-measure-improve:fair-trend"
    ],
    "useElsewhere": [
      "envirothon: current-issue practice"
    ],
    "answer": {
      "prompt": "Which monitoring design best supports a defend-or-revise decision?",
      "choices": [
        "Test once at the end and compare with memory",
        "Sample the same zones the same way on a set schedule, track costs and yields in records, and set in advance what change would trigger revising the practice",
        "Test a new random spot each time to cover more ground",
        "Rely on soil color alone and skip records"
      ],
      "correct": "Sample the same zones the same way on a set schedule, track costs and yields in records, and set in advance what change would trigger revising the practice",
      "derivation": "Well designed — consistent sampling, records, and preset triggers turn monitoring into a real decision tool within budget."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "released": false,
    "topicId": "current-issue:test-measure-improve",
    "tier": "master",
    "lessonId": "current-issue:test-measure-improve:lesson",
    "taughtConcepts": [
      "sampling",
      "compare-results",
      "adjust-plan",
      "records"
    ],
    "source": {
      "agency": "NCF-Envirothon",
      "title": "2027 Maryland Current Issue study resources",
      "url": "https://envirothon.org/2027-maryland/study-resources/"
    },
    "educatorVerdict": "UNVERIFIED",
    "contentHash": "852b589b8d885d011e186cfdac82aad2b10917c044b15ec9cd326b1cc5df7275"
  }
];
