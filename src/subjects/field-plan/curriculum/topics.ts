/** Teach-first lessons + topic extras (story, flow, film hook,
 * narration blocks). Lesson objects match schema v1; extras stay
 * in this sidecar so frozen lesson records carry no extra fields. */
import type { SourceCitation } from "../../kit/lesson-schema.ts";
/** Station-local lesson shape: field-plan is not yet in the shared
 * station enum (integrator request, prompt 07), so lessons use the
 * same fields with a local station literal until it lands. */
export interface StationLesson {
  id: string; station: "field-plan"; topicId: string; title: string;
  covers: string[];
  vocabulary: { conceptId: string; term: string; plainMeaning: string }[];
  guidedPractice: { workedExample: string; tryWithHints: string };
  source: SourceCitation; educatorVerdict: "UNVERIFIED" | "VERIFIED" | "REJECTED";
}
export interface TopicExtra {
  topicId: string; slug: string; title: string;
  covers: { concept: string; label: string }[];
  story: string; demo: string; recap: string; guidedAnswer: string;
  mini: Record<"explorer" | "field-ready" | "master", string>;
  flow: { title: string; caption: string }[];
  film: { hook: string; discover: string; tryIt: string; pausePredict: string; pauseIdentify: string };
  narration: string[];
}
export const FIELD_PLAN_LESSONS: StationLesson[] = [
  {
    "id": "field-plan:state-problem:lesson",
    "station": "field-plan",
    "topicId": "field-plan:state-problem",
    "title": "State the problem",
    "covers": [
      "who-affected",
      "where-when",
      "cause-effect",
      "scope",
      "clear-statement"
    ],
    "vocabulary": [
      {
        "conceptId": "scope",
        "term": "scope",
        "plainMeaning": "how big or wide a problem is"
      },
      {
        "conceptId": "cause-effect",
        "term": "cause and effect",
        "plainMeaning": "what makes something happen and what happens next"
      },
      {
        "conceptId": "clear-statement",
        "term": "problem statement",
        "plainMeaning": "one clear sentence that names the problem"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'After rain, water pools at the garden gate, so younger students slip in mud on their way to the beds.' That sentence names who, where, when, and the effect.",
      "tryWithHints": "A path by the pond is icy in the morning and walkers slide near the bench. Write the who, where, and when. Hint: Start with who slides, then name the place and time."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "field-plan:gather-evidence:lesson",
    "station": "field-plan",
    "topicId": "field-plan:gather-evidence",
    "title": "Collect and judge evidence",
    "covers": [
      "observation",
      "measurement",
      "source-quality",
      "repeat-check",
      "evidence-fit",
      "count-first",
      "use-data"
    ],
    "vocabulary": [
      {
        "conceptId": "measurement",
        "term": "measurement",
        "plainMeaning": "using numbers to describe size or amount"
      },
      {
        "conceptId": "source-quality",
        "term": "reliable source",
        "plainMeaning": "a source you can trust and check"
      },
      {
        "conceptId": "evidence-fit",
        "term": "evidence",
        "plainMeaning": "facts that support an idea"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'Shady beds held damp soil on three checks, while sunny beds dried by noon.' Repeated measurement fits the claim about shade and dampness.",
      "tryWithHints": "You claim the north bed is driest. What evidence fits best? Hint: Look for a check you can repeat in both beds."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "field-plan:compare-alternatives:lesson",
    "station": "field-plan",
    "topicId": "field-plan:compare-alternatives",
    "title": "Compare alternatives",
    "covers": [
      "options-list",
      "benefits",
      "drawbacks",
      "tradeoff",
      "fit-criteria",
      "compare-options"
    ],
    "vocabulary": [
      {
        "conceptId": "tradeoff",
        "term": "trade-off",
        "plainMeaning": "giving up one good thing to gain another"
      },
      {
        "conceptId": "fit-criteria",
        "term": "criteria",
        "plainMeaning": "the rules you use to choose"
      },
      {
        "conceptId": "drawbacks",
        "term": "drawback",
        "plainMeaning": "a downside of a choice"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'Bins are cheap but need emptying; a hedge helps wildlife but takes time to grow.' Naming both sides shows the trade-off honestly.",
      "tryWithHints": "Name one benefit and one drawback of planting a hedge by the creek. Hint: Think about wildlife and growing time."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "field-plan:budget-timeline:lesson",
    "station": "field-plan",
    "topicId": "field-plan:budget-timeline",
    "title": "Plan budget and timeline",
    "covers": [
      "cost-list",
      "total-budget",
      "timeline-steps",
      "buffer",
      "feasibility",
      "who-pays"
    ],
    "vocabulary": [
      {
        "conceptId": "buffer",
        "term": "buffer",
        "plainMeaning": "extra time or money kept for surprises"
      },
      {
        "conceptId": "feasibility",
        "term": "feasible",
        "plainMeaning": "able to really be done"
      },
      {
        "conceptId": "total-budget",
        "term": "budget",
        "plainMeaning": "a plan for spending money"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'Plants 40 coins, mulch 10, tools 5: total 55, with 5 kept as buffer.' The numbers are simple, added, and checked.",
      "tryWithHints": "Plants cost 30 coins and mulch costs 10. What is the total before a buffer? Hint: Add the two costs together."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "field-plan:team-talk:lesson",
    "station": "field-plan",
    "topicId": "field-plan:team-talk",
    "title": "Team roles and talk structure",
    "covers": [
      "roles",
      "speaking-turns",
      "signposting",
      "handoffs",
      "shared-plan",
      "talk-order",
      "everyone-speaks"
    ],
    "vocabulary": [
      {
        "conceptId": "signposting",
        "term": "signpost",
        "plainMeaning": "words that show where the talk is going"
      },
      {
        "conceptId": "handoffs",
        "term": "handoff",
        "plainMeaning": "passing the talk to the next speaker"
      },
      {
        "conceptId": "roles",
        "term": "role",
        "plainMeaning": "the job each person does"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'First, I will state the problem. Next, Sam will share our evidence.' The handoff names the person and the part.",
      "tryWithHints": "Write a handoff from the evidence speaker to the plan speaker. Hint: Name the person and what they will explain."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "field-plan:present-clearly:lesson",
    "station": "field-plan",
    "topicId": "field-plan:present-clearly",
    "title": "Present clearly",
    "covers": [
      "opening-hook",
      "plain-words",
      "visual-aid",
      "pace-volume",
      "closing-ask"
    ],
    "vocabulary": [
      {
        "conceptId": "visual-aid",
        "term": "visual aid",
        "plainMeaning": "a picture or chart that helps explain"
      },
      {
        "conceptId": "plain-words",
        "term": "plain words",
        "plainMeaning": "simple words everyone understands"
      },
      {
        "conceptId": "closing-ask",
        "term": "closing ask",
        "plainMeaning": "the clear request at the end"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'Our chart shows three wet spots. We ask for help planting grasses there.' The visual, plain words, and ask all line up.",
      "tryWithHints": "Turn 'utilize vegetation to ameliorate erosion' into plain words. Hint: Say use, plants, and stop soil washing away."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "field-plan:judges-limits:lesson",
    "station": "field-plan",
    "topicId": "field-plan:judges-limits",
    "title": "Answer judges and admit limits",
    "covers": [
      "listen-question",
      "answer-directly",
      "admit-limit",
      "next-step",
      "stay-calm",
      "judge-questions",
      "admit-limits"
    ],
    "vocabulary": [
      {
        "conceptId": "admit-limit",
        "term": "limit",
        "plainMeaning": "what your plan cannot do yet"
      },
      {
        "conceptId": "answer-directly",
        "term": "direct answer",
        "plainMeaning": "answering the question that was asked"
      },
      {
        "conceptId": "next-step",
        "term": "next step",
        "plainMeaning": "what you would do after this"
      }
    ],
    "guidedPractice": {
      "workedExample": "Worked example: 'We have not tested winter growth yet. Next, we would check the hedge after frost.' Honest limit, clear next step.",
      "tryWithHints": "A judge asks about winter growth you never tested. What is an honest answer? Hint: Admit the limit, then offer a check."
    },
    "source": {
      "agency": "NCF-Envirothon",
      "title": "Oral presentations",
      "url": "https://envirothon.org/the-competition/oral-presentations/"
    },
    "educatorVerdict": "UNVERIFIED"
  }
];
export const FIELD_PLAN_TOPICS: TopicExtra[] = [
  {
    "topicId": "field-plan:state-problem",
    "slug": "state-problem",
    "title": "State the problem",
    "covers": [
      {
        "concept": "who-affected",
        "label": "who is affected"
      },
      {
        "concept": "where-when",
        "label": "where and when it happens"
      },
      {
        "concept": "cause-effect",
        "label": "cause and effect"
      },
      {
        "concept": "scope",
        "label": "how big the problem is"
      },
      {
        "concept": "clear-statement",
        "label": "one clear problem sentence"
      }
    ],
    "story": "Maya's team finds muddy water pooling by the school garden gate after rain, and Ranger Jo walks the puddle edge with them. Together they ask who slips, where the water sits, and what sends it there.",
    "demo": "Ranger Jo points to the gate, the slope, and the muddy shoes in turn. The team turns those three clues into one clear problem sentence.",
    "recap": "A strong start names who is affected, where it happens, and why. One clear sentence helps the whole team plan the same fix.",
    "guidedAnswer": "Walkers slide on the icy pond path near the bench in the morning.",
    "mini": {
      "explorer": "Connect two clues: the puddle grows after rain and sits below a slope. Say how those clues point to one cause.",
      "field-ready": "Compare a tiny puddle at one gate with flooding across three paths. Explain how the scope changes the plan.",
      "master": "Defend your problem sentence when a judge asks if mud, not water, is the real problem. Revise it if the evidence needs a sharper cause."
    },
    "flow": [
      {
        "title": "Look",
        "caption": "Walk the place and notice what is happening."
      },
      {
        "title": "Ask who",
        "caption": "Name who is affected."
      },
      {
        "title": "Ask where",
        "caption": "Pin the problem to a place and time."
      },
      {
        "title": "Find cause",
        "caption": "Link cause to effect."
      },
      {
        "title": "Say it",
        "caption": "Write one clear problem sentence."
      }
    ],
    "film": {
      "hook": "Why is everyone tiptoeing at the garden gate?",
      "discover": "Maya's team follows the muddy footprints uphill with Ranger Jo.",
      "tryIt": "Point to who, where, and when in the scene.",
      "pausePredict": "Pause: where will the water go in the next rain?",
      "pauseIdentify": "Pause: which words make the problem sentence clear?"
    },
    "narration": [
      "Maya's team finds muddy water pooling by the school garden gate after rain, and Ranger Jo walks the puddle edge with them. Together they ask who slips, where the water sits, and what sends it there.",
      "Ranger Jo points to the gate, the slope, and the muddy shoes in turn. The team turns those three clues into one clear problem sentence.",
      "A strong start names who is affected, where it happens, and why. One clear sentence helps the whole team plan the same fix."
    ]
  },
  {
    "topicId": "field-plan:gather-evidence",
    "slug": "gather-evidence",
    "title": "Collect and judge evidence",
    "covers": [
      {
        "concept": "observation",
        "label": "careful observation"
      },
      {
        "concept": "measurement",
        "label": "simple measurement"
      },
      {
        "concept": "source-quality",
        "label": "judging source quality"
      },
      {
        "concept": "repeat-check",
        "label": "checking more than once"
      },
      {
        "concept": "evidence-fit",
        "label": "evidence that fits the claim"
      },
      {
        "concept": "count-first",
        "label": "count first"
      },
      {
        "concept": "use-data",
        "label": "use data"
      }
    ],
    "story": "Leo's team counts seedlings in sunny and shady beds while Dr. Priya shows them how to measure soil dampness with a simple probe. They check each bed twice so one odd reading does not fool them.",
    "demo": "Dr. Priya compares a guess, a photo, and a measured reading side by side. The team picks the reading they can check again.",
    "recap": "Good evidence is observed carefully, measured simply, and checked more than once. It must fit the claim you are making.",
    "guidedAnswer": "Measure soil dampness in each bed on three different days and compare.",
    "mini": {
      "explorer": "Connect a seedling count with a soil reading. Say what the two facts show together.",
      "field-ready": "Compare a single photo with repeated measurements from two beds. Judge which evidence is stronger and why.",
      "master": "Defend your evidence when a judge finds one reading that disagrees. Explain how you would recheck and revise the claim."
    },
    "flow": [
      {
        "title": "Observe",
        "caption": "Look closely and note details."
      },
      {
        "title": "Measure",
        "caption": "Use simple numbers."
      },
      {
        "title": "Check source",
        "caption": "Ask who made it and how."
      },
      {
        "title": "Repeat",
        "caption": "Check more than once."
      },
      {
        "title": "Match claim",
        "caption": "Keep evidence that fits."
      }
    ],
    "film": {
      "hook": "Is the shady bed really wetter, or does it just look that way?",
      "discover": "Leo's team measures both beds with Dr. Priya, twice each.",
      "tryIt": "Read the probe and call out the number.",
      "pausePredict": "Pause: which bed will dry first tomorrow?",
      "pauseIdentify": "Pause: which fact best fits the claim?"
    },
    "narration": [
      "Leo's team counts seedlings in sunny and shady beds while Dr. Priya shows them how to measure soil dampness with a simple probe. They check each bed twice so one odd reading does not fool them.",
      "Dr. Priya compares a guess, a photo, and a measured reading side by side. The team picks the reading they can check again.",
      "Good evidence is observed carefully, measured simply, and checked more than once. It must fit the claim you are making."
    ]
  },
  {
    "topicId": "field-plan:compare-alternatives",
    "slug": "compare-alternatives",
    "title": "Compare alternatives",
    "covers": [
      {
        "concept": "options-list",
        "label": "listing real options"
      },
      {
        "concept": "benefits",
        "label": "benefits of each option"
      },
      {
        "concept": "drawbacks",
        "label": "drawbacks of each option"
      },
      {
        "concept": "tradeoff",
        "label": "trade-offs"
      },
      {
        "concept": "fit-criteria",
        "label": "choosing by agreed criteria"
      },
      {
        "concept": "compare-options",
        "label": "compare options"
      }
    ],
    "story": "Sofia's team must stop litter blowing into the creek, and Park Ranger Sam lays out three ideas on a picnic table. They weigh a fence, extra bins, and a planted hedge against cost, care, and wildlife.",
    "demo": "Ranger Sam asks what each idea helps and what each idea hurts. The team fills a simple chart before choosing.",
    "recap": "Comparing alternatives means listing real options and weighing benefits against drawbacks. Agreed criteria make the choice fair and clear.",
    "guidedAnswer": "A hedge shelters wildlife, but it needs seasons to grow thick.",
    "mini": {
      "explorer": "Connect cost and care for two options. Say which pair of facts matters most.",
      "field-ready": "Compare fence, bins, and hedge on cost, care, and wildlife. Choose by criteria and name the trade-off.",
      "master": "Defend your choice when a judge says a cheaper option exists. Revise the plan if new limits change the best fit."
    },
    "flow": [
      {
        "title": "List options",
        "caption": "Write every real idea."
      },
      {
        "title": "Benefits",
        "caption": "Note what each helps."
      },
      {
        "title": "Drawbacks",
        "caption": "Note what each hurts."
      },
      {
        "title": "Criteria",
        "caption": "Agree how to choose."
      },
      {
        "title": "Choose",
        "caption": "Pick and name the trade-off."
      }
    ],
    "film": {
      "hook": "Fence, bins, or hedge — which stops litter best?",
      "discover": "Sofia's team tests each idea against Ranger Sam's chart.",
      "tryIt": "Add one benefit and one drawback to the chart.",
      "pausePredict": "Pause: which option will wildlife like most?",
      "pauseIdentify": "Pause: which criteria decided the winner?"
    },
    "narration": [
      "Sofia's team must stop litter blowing into the creek, and Park Ranger Sam lays out three ideas on a picnic table. They weigh a fence, extra bins, and a planted hedge against cost, care, and wildlife.",
      "Ranger Sam asks what each idea helps and what each idea hurts. The team fills a simple chart before choosing.",
      "Comparing alternatives means listing real options and weighing benefits against drawbacks. Agreed criteria make the choice fair and clear."
    ]
  },
  {
    "topicId": "field-plan:budget-timeline",
    "slug": "budget-timeline",
    "title": "Plan budget and timeline",
    "covers": [
      {
        "concept": "cost-list",
        "label": "listing costs"
      },
      {
        "concept": "total-budget",
        "label": "adding a total budget"
      },
      {
        "concept": "timeline-steps",
        "label": "ordering steps in time"
      },
      {
        "concept": "buffer",
        "label": "leaving a safety buffer"
      },
      {
        "concept": "feasibility",
        "label": "checking a plan can really happen"
      },
      {
        "concept": "who-pays",
        "label": "who pays"
      }
    ],
    "story": "Ben's team plans a rain garden with Ms. Alvarez, pricing plants, mulch, and tools on a whiteboard. They order the work week by week and keep a small buffer for surprises.",
    "demo": "Ms. Alvarez adds the prices aloud and checks the total against their pretend purse. Then she slides the steps into a sensible order.",
    "recap": "A plan needs a cost list, a total, and steps in order. A small buffer keeps surprises from breaking it.",
    "guidedAnswer": "40 coins.",
    "mini": {
      "explorer": "Connect a cost list with a step order. Say what must be bought before planting day.",
      "field-ready": "Compare two plans with the same total but different buffers. Judge which is safer if prices rise.",
      "master": "Defend your timeline when a judge cuts your pretend budget. Revise steps and costs without breaking the goal."
    },
    "flow": [
      {
        "title": "List costs",
        "caption": "Price every item."
      },
      {
        "title": "Add total",
        "caption": "Check the sum."
      },
      {
        "title": "Order steps",
        "caption": "Put work in sequence."
      },
      {
        "title": "Add buffer",
        "caption": "Keep a little spare."
      },
      {
        "title": "Check fit",
        "caption": "Ask if it can really happen."
      }
    ],
    "film": {
      "hook": "Can Ben's team build a rain garden with 60 pretend coins?",
      "discover": "Ms. Alvarez prices each item and orders the weeks of work.",
      "tryIt": "Add the costs and spot the buffer.",
      "pausePredict": "Pause: what surprise could cost extra?",
      "pauseIdentify": "Pause: which step must come first?"
    },
    "narration": [
      "Ben's team plans a rain garden with Ms. Alvarez, pricing plants, mulch, and tools on a whiteboard. They order the work week by week and keep a small buffer for surprises.",
      "Ms. Alvarez adds the prices aloud and checks the total against their pretend purse. Then she slides the steps into a sensible order.",
      "A plan needs a cost list, a total, and steps in order. A small buffer keeps surprises from breaking it."
    ]
  },
  {
    "topicId": "field-plan:team-talk",
    "slug": "team-talk",
    "title": "Team roles and talk structure",
    "covers": [
      {
        "concept": "roles",
        "label": "clear team roles"
      },
      {
        "concept": "speaking-turns",
        "label": "every member speaking"
      },
      {
        "concept": "signposting",
        "label": "signposting the talk"
      },
      {
        "concept": "handoffs",
        "label": "smooth handoffs"
      },
      {
        "concept": "shared-plan",
        "label": "one shared plan"
      },
      {
        "concept": "talk-order",
        "label": "talk order"
      },
      {
        "concept": "everyone-speaks",
        "label": "everyone speaks"
      }
    ],
    "story": "Aisha's team practices a pretend presentation to judges, with Coach Mara helping each member take a clear part. One opens, one shows evidence, one explains the plan, and one closes — everyone speaks.",
    "demo": "Coach Mara holds up signpost cards: first, next, finally. Each speaker hands off by naming the next person and their part.",
    "recap": "Clear roles and smooth handoffs let every member speak. Signposts help listeners follow one shared plan.",
    "guidedAnswer": "Next, Priya will explain our plan and its costs.",
    "mini": {
      "explorer": "Connect roles with speaking turns. Say how a role list makes sure nobody is left silent.",
      "field-ready": "Compare a talk where one person does everything with shared roles. Judge which is clearer and fairer.",
      "master": "Defend your structure when a judge asks why five voices beat one. Revise roles if a member is absent on practice day."
    },
    "flow": [
      {
        "title": "Assign roles",
        "caption": "Give everyone a part."
      },
      {
        "title": "Order talk",
        "caption": "Plan the speaking order."
      },
      {
        "title": "Signpost",
        "caption": "Use first, next, finally."
      },
      {
        "title": "Hand off",
        "caption": "Name the next speaker."
      },
      {
        "title": "Close together",
        "caption": "End with one shared message."
      }
    ],
    "film": {
      "hook": "Five teammates, one plan — who says what? (Official Envirothon teams have five members.)",
      "discover": "Aisha's team rehearses handoffs with Coach Mara.",
      "tryIt": "Say the signpost words out loud in order.",
      "pausePredict": "Pause: who should speak after evidence?",
      "pauseIdentify": "Pause: which handoff was smoothest, and why?"
    },
    "narration": [
      "Aisha's team practices a pretend presentation to judges, with Coach Mara helping each member take a clear part. One opens, one shows evidence, one explains the plan, and one closes — everyone speaks.",
      "Coach Mara holds up signpost cards: first, next, finally. Each speaker hands off by naming the next person and their part.",
      "Clear roles and smooth handoffs let every member speak. Signposts help listeners follow one shared plan."
    ]
  },
  {
    "topicId": "field-plan:present-clearly",
    "slug": "present-clearly",
    "title": "Present clearly",
    "covers": [
      {
        "concept": "opening-hook",
        "label": "a clear opening"
      },
      {
        "concept": "plain-words",
        "label": "plain words"
      },
      {
        "concept": "visual-aid",
        "label": "helpful visual aid"
      },
      {
        "concept": "pace-volume",
        "label": "pace and volume"
      },
      {
        "concept": "closing-ask",
        "label": "a clear closing ask"
      }
    ],
    "story": "Noah's team presents their pretend plan to a friendly panel, and storyteller June helps them open with a muddy shoe and a simple chart. They speak slowly, use plain words, and end by asking for help planting.",
    "demo": "June shows a cluttered chart, then a clean one with three big bars. The team reads the clean chart in seconds.",
    "recap": "Clear presenting starts strong, uses plain words and a helpful visual, and ends with a clear ask. Steady pace helps everyone follow.",
    "guidedAnswer": "Use plants to stop soil washing away.",
    "mini": {
      "explorer": "Connect a visual aid with plain words. Say how the chart and sentence help each other.",
      "field-ready": "Compare a fast, jargon-filled talk with a slow, plain one. Judge which a new listener can retell.",
      "master": "Defend your visual when a judge calls it too simple. Revise it to add proof without clutter."
    },
    "flow": [
      {
        "title": "Open strong",
        "caption": "Start with the problem."
      },
      {
        "title": "Plain words",
        "caption": "Keep language simple."
      },
      {
        "title": "Show visual",
        "caption": "Use one clear chart."
      },
      {
        "title": "Steady pace",
        "caption": "Speak slowly and clearly."
      },
      {
        "title": "Close with ask",
        "caption": "End with a clear request."
      }
    ],
    "film": {
      "hook": "Can a muddy shoe open a great talk?",
      "discover": "Noah's team pairs June's story opening with a clean chart.",
      "tryIt": "Read the chart's three bars aloud.",
      "pausePredict": "Pause: what will the team ask for at the end?",
      "pauseIdentify": "Pause: which words were plainest?"
    },
    "narration": [
      "Noah's team presents their pretend plan to a friendly panel, and storyteller June helps them open with a muddy shoe and a simple chart. They speak slowly, use plain words, and end by asking for help planting.",
      "June shows a cluttered chart, then a clean one with three big bars. The team reads the clean chart in seconds.",
      "Clear presenting starts strong, uses plain words and a helpful visual, and ends with a clear ask. Steady pace helps everyone follow."
    ]
  },
  {
    "topicId": "field-plan:judges-limits",
    "slug": "judges-limits",
    "title": "Answer judges and admit limits",
    "covers": [
      {
        "concept": "listen-question",
        "label": "listening to the question"
      },
      {
        "concept": "answer-directly",
        "label": "answering directly"
      },
      {
        "concept": "admit-limit",
        "label": "admitting limits honestly"
      },
      {
        "concept": "next-step",
        "label": "offering a next step"
      },
      {
        "concept": "stay-calm",
        "label": "staying calm and kind"
      },
      {
        "concept": "judge-questions",
        "label": "judge questions"
      },
      {
        "concept": "admit-limits",
        "label": "admit limits"
      }
    ],
    "story": "Emma's team faces pretend judges who ask hard questions about their hedge plan, and mentor Theo reminds them to listen first. They answer directly, admit what they do not know, and offer a next check.",
    "demo": "Theo asks a question the team cannot answer yet. Emma says so honestly and explains how they would find out.",
    "recap": "Good answers listen, answer directly, and admit limits honestly. A clear next step turns a limit into a plan.",
    "guidedAnswer": "We have not tested that yet; we would check after the first frost.",
    "mini": {
      "explorer": "Connect listening with answering directly. Say how repeating the question in your head helps.",
      "field-ready": "Compare guessing an answer with admitting a limit and offering a check. Judge which builds trust.",
      "master": "Defend your plan under a hard constraint question. Revise it live while admitting what still needs testing."
    },
    "flow": [
      {
        "title": "Listen",
        "caption": "Hear the whole question."
      },
      {
        "title": "Answer directly",
        "caption": "Answer what was asked."
      },
      {
        "title": "Admit limits",
        "caption": "Say what you do not know."
      },
      {
        "title": "Next step",
        "caption": "Offer a way to check."
      },
      {
        "title": "Stay calm",
        "caption": "Be kind and steady."
      }
    ],
    "film": {
      "hook": "What if a judge asks something you never tested?",
      "discover": "Emma's team practices honest answers with mentor Theo.",
      "tryIt": "Say the limit and the next step out loud.",
      "pausePredict": "Pause: will honesty help or hurt trust?",
      "pauseIdentify": "Pause: which answer was most direct?"
    },
    "narration": [
      "Emma's team faces pretend judges who ask hard questions about their hedge plan, and mentor Theo reminds them to listen first. They answer directly, admit what they do not know, and offer a next check.",
      "Theo asks a question the team cannot answer yet. Emma says so honestly and explains how they would find out.",
      "Good answers listen, answer directly, and admit limits honestly. A clear next step turns a limit into a plan."
    ]
  }
];
export function topicForRecord(recordId: string, topicId: string | undefined): TopicExtra | null {
  void recordId;
  return FIELD_PLAN_TOPICS.find((t) => t.topicId === topicId) ?? null;
}
