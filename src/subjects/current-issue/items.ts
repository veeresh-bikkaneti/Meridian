/**
 * Current Issue records — slice B dark coursework. Rotating-theme seed (runoff/watershed), no year stored in kid text.
 * Original questions, UNVERIFIED until educator sign-off; no
 * competition test text is used.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../math/items.ts";
export { SubjectItemSchema } from "../math/items.ts";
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "After rain, muddy water runs off a driveway into a drain. Where is that water most likely headed?",
      "choices": [
        "A stream or river",
        "Back into the clouds at once",
        "Under the driveway forever"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "Which planting beside a creek best slows muddy runoff from a field?",
      "choices": [
        "A wide grassy strip",
        "A paved strip",
        "Bare dirt"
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
      "outdoors: caring for land and water"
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
      "outdoors: caring for land and water"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "Rain is forecast tonight. When should lawn fertilizer go down?",
      "choices": [
        "After the storm passes",
        "Right before the storm",
        "During the storm"
      ,
        "At midnight after rain"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "What does a cover crop mainly protect between cash crops?",
      "choices": [
        "Soil from erosion",
        "Barns from snow",
        "Roads from ice"
      ,
        "Fences from rust"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "How does a marsh help a lake downstream?",
      "choices": [
        "It slows water and traps sediment",
        "It speeds water up",
        "It adds fertilizer"
      ,
        "It removes all rain"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "A town wants cleaner creek water. What is the strongest first step?",
      "choices": [
        "Measure where pollution enters",
        "Pave the creek bank",
        "Ban all gardens"
      ,
        "Buy the biggest machine"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "Why do cost-share programs pay part of a buffer planting?",
      "choices": [
        "Buffers help everyone downstream, not only the farm",
        "Buffers raise crop prices",
        "Buffers need no upkeep"
      ,
        "Buffers grow money"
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
      "outdoors: caring for land and water"
    ],
    "answer": {
      "prompt": "The upstream town paves its wetlands. What should the downstream town expect?",
      "choices": [
        "Faster, dirtier flood water",
        "Cleaner, slower water",
        "No change at all"
      ,
        "More wetland downstream"
      ],
      "correct": "Faster, dirtier flood water",
      "derivation": "Lost wetlands mean less slowing and filtering upstream."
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
export function currentUnits(): UnitItem[] { return CURRENT_ISSUE_RECORDS.map(toUnitItem); }
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return CURRENT_ISSUE_RECORDS.filter((r) => r.group === group).map(toUnitItem);
}
