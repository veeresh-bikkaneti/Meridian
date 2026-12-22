/**
 * Current Issue records — slice B dark coursework. Rotating-theme seed (runoff/watershed), no year stored in kid text.
 * Original questions, UNVERIFIED until educator sign-off; no
 * competition test text is used.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import { toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";
export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
export type { SubjectItem, SubjectAnswer };
export const CURRENT_ISSUE_RECORDS: SubjectItem[] = [
  {
    "id": "current-issue:runoff:rain-carries",
    "group": "7-10",
    "objective": "After this, a child can say rain washing over ground carries loose bits toward streams, shown by a muddy puddle trail.",
    "standard": "UNVERIFIED",
    "why": "Rain runs down a driveway toward a drain.",
    "buildsOn": [],
    "useElsewhere": [
      "outdoors: following rainwater downhill"
    ],
    "answer": {
      "prompt": "After rain, muddy water runs off a driveway into a drain. Where is that water most likely headed?",
      "choices": [
        "A stream or river",
        "A rain barrel on the roof",
        "The town water tower"
      ],
      "correct": "A stream or river",
      "derivation": "Runoff flows downhill through drains and ditches toward streams."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:runoff:buffer-strip",
    "group": "7-10",
    "objective": "After this, a child can pick a grassy strip as a way to slow muddy runoff, shown by a field beside a creek.",
    "standard": "UNVERIFIED",
    "why": "A bare field slopes down to a creek bank.",
    "buildsOn": [
      "current-issue:runoff:rain-carries"
    ],
    "useElsewhere": [
      "gardening: planting to protect a creek"
    ],
    "answer": {
      "prompt": "Which planting beside a creek best slows muddy runoff from a field?",
      "choices": [
        "A wide grassy strip",
        "A mown lawn edge",
        "A gravel path"
      ],
      "correct": "A wide grassy strip",
      "derivation": "Grass slows water and traps soil before it reaches the creek."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:home:leaves-off-drive",
    "group": "7-10",
    "objective": "After this, a child can choose sweeping leaves off pavement instead of washing them to a drain, shown by autumn leaves on a driveway.",
    "standard": "UNVERIFIED",
    "why": "Autumn leaves pile up on hard ground near a drain.",
    "buildsOn": [],
    "useElsewhere": [
      "home: yard care near a storm drain"
    ],
    "answer": {
      "prompt": "Leaves cover a driveway above a storm drain. What is the kindest choice for the creek?",
      "choices": [
        "Sweep them onto the lawn",
        "Hose them into the drain",
        "Leave them to wash away"
      ],
      "correct": "Sweep them onto the lawn",
      "derivation": "Leaves on lawn break down in place instead of loading the drain."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:source:point-vs-nonpoint",
    "group": "10-18",
    "objective": "After this, a learner can separate a single pipe source from spread-out runoff sources, shown by two pollution pictures.",
    "standard": "UNVERIFIED",
    "why": "One pipe drips; a whole hillside washes after rain.",
    "buildsOn": [
      "current-issue:runoff:rain-carries"
    ],
    "useElsewhere": [
      "science: tracing where pollution starts"
    ],
    "answer": {
      "prompt": "Which is a nonpoint source of pollution?",
      "choices": [
        "Runoff from many lawns and roads",
        "One factory pipe",
        "One leaking tank"
      ,
        "One storm drain outfall"
      ],
      "correct": "Runoff from many lawns and roads",
      "derivation": "Nonpoint pollution comes from many spread-out places, not one pipe."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:source:fertilizer-timing",
    "group": "10-18",
    "objective": "After this, a learner can time fertilizer away from heavy rain, shown by a forecast before a lawn treatment.",
    "standard": "UNVERIFIED",
    "why": "A storm forecast arrives the morning of a lawn treatment.",
    "buildsOn": [
      "current-issue:source:point-vs-nonpoint"
    ],
    "useElsewhere": [
      "gardening: timing lawn care with the weather"
    ],
    "answer": {
      "prompt": "Heavy rain is forecast tonight. When should lawn fertilizer go down?",
      "choices": [
        "After the storm passes",
        "Right before the storm, so rain waters it in",
        "While the heaviest rain is falling"
      ,
        "On the wet pavement just before the rain"
      ],
      "correct": "After the storm passes",
      "derivation": "Fertilizer spread before heavy rain washes toward waterways."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:soil:cover-crop",
    "group": "10-18",
    "objective": "After this, a learner can name cover crops as living soil cover between seasons, shown by a green winter field.",
    "standard": "UNVERIFIED",
    "why": "A winter field stays green while neighbours sit bare.",
    "buildsOn": [
      "current-issue:runoff:buffer-strip"
    ],
    "useElsewhere": [
      "farming: resting fields between crops"
    ],
    "answer": {
      "prompt": "What does a cover crop mainly protect between cash crops?",
      "choices": [
        "Soil from erosion",
        "Soil from being planted at all",
        "Weeds from ever returning"
      ,
        "Water from reaching any roots"
      ],
      "correct": "Soil from erosion",
      "derivation": "Living roots and leaves hold soil against wind and rain."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:water:wetland-filter",
    "group": "10-18",
    "objective": "After this, a learner can explain wetlands slowing and filtering runoff, shown by water entering a marsh.",
    "standard": "UNVERIFIED",
    "why": "Slow water spreads through reeds before a lake.",
    "buildsOn": [
      "current-issue:runoff:buffer-strip"
    ],
    "useElsewhere": [
      "outdoors: marshes that slow and clean water"
    ],
    "answer": {
      "prompt": "How does a marsh help a lake downstream?",
      "choices": [
        "It slows water and traps sediment",
        "It filters out every nutrient at once",
        "It stores the water forever"
      ,
        "It sends water around the lake"
      ],
      "correct": "It slows water and traps sediment",
      "derivation": "Wetland plants slow flow so sediment settles and nutrients are taken up."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:plan:monitor-first",
    "group": "10-18",
    "objective": "After this, a learner can put measuring before fixing in a runoff plan, shown by a town choosing its first step.",
    "standard": "UNVERIFIED",
    "why": "A town argues about fixes before measuring anything.",
    "buildsOn": [
      "current-issue:source:point-vs-nonpoint"
    ],
    "useElsewhere": [
      "civics: measuring before a town spends"
    ],
    "answer": {
      "prompt": "A town wants cleaner creek water. What is the strongest first step?",
      "choices": [
        "Measure where pollution enters",
        "Plant buffers on every bank first",
        "Ask residents which fix they prefer"
      ,
        "Copy a neighbouring town's plan"
      ],
      "correct": "Measure where pollution enters",
      "derivation": "Data shows which sources matter most before money is spent."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:tradeoff:cost-share",
    "group": "18+",
    "objective": "After this, a learner can weigh cost-share incentives for buffers, shown by two farm offers.",
    "standard": "UNVERIFIED",
    "why": "Two farms weigh planting strips along their creeks.",
    "buildsOn": [
      "current-issue:plan:monitor-first"
    ],
    "useElsewhere": [
      "civics: sharing costs for a public benefit"
    ],
    "answer": {
      "prompt": "Why do cost-share programs pay part of a buffer planting?",
      "choices": [
        "Buffers help everyone downstream, not only the farm",
        "Buffers raise only the farm's land value",
        "Buffers replace all other farm income"
      ,
        "Buffers remove the need for any other practice"
      ],
      "correct": "Buffers help everyone downstream, not only the farm",
      "derivation": "Public benefit downstream justifies sharing the private cost."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  },
  {
    "id": "current-issue:tradeoff:upstream-downstream",
    "group": "18+",
    "objective": "After this, a learner can trace upstream choices to downstream effects, shown by two towns on one river.",
    "standard": "UNVERIFIED",
    "why": "Two towns share one river, one above the other.",
    "buildsOn": [
      "current-issue:tradeoff:cost-share"
    ],
    "useElsewhere": [
      "geography: two towns sharing one river"
    ],
    "answer": {
      "prompt": "The upstream town paves its wetlands. What should the downstream town expect?",
      "choices": [
        "Faster, dirtier flood water",
        "The same flow, arriving later",
        "Less flooding, because pavement absorbs rain"
      ,
        "Cleaner water from faster runoff"
      ],
      "correct": "Faster, dirtier flood water",
      "derivation": "Lost wetlands mean less slowing and filtering upstream."
    },
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead"
  }
];
export function currentUnits(): UnitItem[] { return CURRENT_ISSUE_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return CURRENT_ISSUE_RECORDS.filter((r) => r.group === group).map(toUnitItem);
}
