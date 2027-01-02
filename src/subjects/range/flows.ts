/** Data for the prairie cause-and-effect scenes. */
export type FlowToken = "raindrop" | "seed" | "animal" | "forage" | "boot";
export interface FlowNode { id: string; label: string }
export interface FlowStep { from: string; to: string; token: FlowToken; title: string; caption: string }
export interface RangeFlow { topicId: string; title: string; nodes: FlowNode[]; steps: FlowStep[] }
export const RANGE_FLOWS: readonly RangeFlow[] = [
  {
    "topicId": "range:rangeland-basics",
    "title": "How a prairie hangs together",
    "nodes": [
      {
        "id": "sky",
        "label": "Weather"
      },
      {
        "id": "soil",
        "label": "Soil"
      },
      {
        "id": "plants",
        "label": "Plants"
      },
      {
        "id": "animals",
        "label": "Animals"
      },
      {
        "id": "land",
        "label": "The rangeland"
      }
    ],
    "steps": [
      {
        "from": "sky",
        "to": "plants",
        "token": "raindrop",
        "title": "Rain arrives",
        "caption": "Weather is the first part Pip can see."
      },
      {
        "from": "soil",
        "to": "plants",
        "token": "seed",
        "title": "Soil joins in",
        "caption": "The soil decides which of those plants can stay."
      },
      {
        "from": "plants",
        "to": "animals",
        "token": "forage",
        "title": "Plants feed animals",
        "caption": "Animals find food where the plants grew."
      },
      {
        "from": "animals",
        "to": "land",
        "token": "animal",
        "title": "Animals change the land",
        "caption": "Grazing and hooves are part of the same place."
      },
      {
        "from": "land",
        "to": "plants",
        "token": "boot",
        "title": "One prairie",
        "caption": "Weather, soil, plants, and animals stay linked."
      }
    ]
  },
  {
    "topicId": "range:plant-identification",
    "title": "From leaf to name",
    "nodes": [
      {
        "id": "leaf",
        "label": "Leaf"
      },
      {
        "id": "group",
        "label": "Group"
      },
      {
        "id": "shape",
        "label": "Shape"
      },
      {
        "id": "name",
        "label": "Name"
      },
      {
        "id": "hill",
        "label": "Next hill"
      }
    ],
    "steps": [
      {
        "from": "leaf",
        "to": "group",
        "token": "seed",
        "title": "Start with the leaf",
        "caption": "Narrow, broad, or woody is the first sort."
      },
      {
        "from": "group",
        "to": "shape",
        "token": "forage",
        "title": "Add the stem",
        "caption": "Wood and several stems point to a shrub."
      },
      {
        "from": "shape",
        "to": "name",
        "token": "boot",
        "title": "Match a known grass",
        "caption": "Three parts on a tall head match big bluestem."
      },
      {
        "from": "name",
        "to": "hill",
        "token": "seed",
        "title": "Match the bunch",
        "caption": "A waist-high bunch matches little bluestem."
      },
      {
        "from": "hill",
        "to": "leaf",
        "token": "raindrop",
        "title": "Name after shape",
        "caption": "The picture comes first, then the name."
      }
    ]
  },
  {
    "topicId": "range:ecological-sites",
    "title": "Rain on two hills",
    "nodes": [
      {
        "id": "cloud",
        "label": "Rain"
      },
      {
        "id": "cover",
        "label": "Cover"
      },
      {
        "id": "soil",
        "label": "Soil"
      },
      {
        "id": "site",
        "label": "Site"
      },
      {
        "id": "health",
        "label": "Health"
      }
    ],
    "steps": [
      {
        "from": "cloud",
        "to": "cover",
        "token": "raindrop",
        "title": "Rain meets cover",
        "caption": "Plants are the first thing the rain touches."
      },
      {
        "from": "cover",
        "to": "soil",
        "token": "seed",
        "title": "Cover guards soil",
        "caption": "Less bare ground means less soil leaving."
      },
      {
        "from": "soil",
        "to": "site",
        "token": "boot",
        "title": "The site is specific",
        "caption": "This hill is not the hill next door."
      },
      {
        "from": "site",
        "to": "health",
        "token": "forage",
        "title": "Read the health",
        "caption": "Soil, plants, and water are the check."
      },
      {
        "from": "health",
        "to": "cloud",
        "token": "raindrop",
        "title": "No single number",
        "caption": "How fast water soaks in depends on the site."
      }
    ]
  },
  {
    "topicId": "range:grazing-and-recovery",
    "title": "Graze, move, rest, regrow",
    "nodes": [
      {
        "id": "bite",
        "label": "Graze"
      },
      {
        "id": "gate",
        "label": "Move on"
      },
      {
        "id": "quiet",
        "label": "Rest"
      },
      {
        "id": "leaf",
        "label": "Leaves and roots"
      },
      {
        "id": "again",
        "label": "Forage again"
      }
    ],
    "steps": [
      {
        "from": "bite",
        "to": "gate",
        "token": "animal",
        "title": "Animals graze one patch",
        "caption": "They take a bite where they stand."
      },
      {
        "from": "gate",
        "to": "quiet",
        "token": "animal",
        "title": "Animals move on",
        "caption": "The herd leaves that patch."
      },
      {
        "from": "quiet",
        "to": "leaf",
        "token": "seed",
        "title": "The patch rests",
        "caption": "No grazing for a set time."
      },
      {
        "from": "leaf",
        "to": "again",
        "token": "forage",
        "title": "Leaves and roots recover",
        "caption": "Regrowth still needs season and rain."
      },
      {
        "from": "again",
        "to": "bite",
        "token": "boot",
        "title": "Forage can return",
        "caption": "Heavy grazing without rest is the other path."
      }
    ]
  },
  {
    "topicId": "range:stocking-and-measurement",
    "title": "From forage to a plan",
    "nodes": [
      {
        "id": "clip",
        "label": "Measure"
      },
      {
        "id": "share",
        "label": "Keep a share"
      },
      {
        "id": "aum",
        "label": "To AUM"
      },
      {
        "id": "herd",
        "label": "Compare"
      },
      {
        "id": "plan",
        "label": "Adjust"
      }
    ],
    "steps": [
      {
        "from": "clip",
        "to": "share",
        "token": "forage",
        "title": "Measure the forage",
        "caption": "Acres times pounds per acre."
      },
      {
        "from": "share",
        "to": "aum",
        "token": "seed",
        "title": "Keep a share",
        "caption": "The harvest fraction is a site input."
      },
      {
        "from": "aum",
        "to": "herd",
        "token": "forage",
        "title": "Convert to AUM",
        "caption": "Use the pounds per AUM this problem states."
      },
      {
        "from": "herd",
        "to": "plan",
        "token": "animal",
        "title": "Compare demand",
        "caption": "Stocking rate is what you apply."
      },
      {
        "from": "plan",
        "to": "clip",
        "token": "boot",
        "title": "Adjust the plan",
        "caption": "Carrying capacity is what the land can sustain."
      }
    ]
  },
  {
    "topicId": "range:invasives-and-succession",
    "title": "Two branches after a scrape",
    "nodes": [
      {
        "id": "native",
        "label": "Native prairie"
      },
      {
        "id": "bare",
        "label": "Bare ground"
      },
      {
        "id": "new",
        "label": "New plant"
      },
      {
        "id": "loss",
        "label": "Less room"
      },
      {
        "id": "care",
        "label": "Care"
      }
    ],
    "steps": [
      {
        "from": "native",
        "to": "bare",
        "token": "seed",
        "title": "A community is intact",
        "caption": "Native plants cover the ground."
      },
      {
        "from": "bare",
        "to": "new",
        "token": "boot",
        "title": "Disturbance opens soil",
        "caption": "Bare ground is a place to start."
      },
      {
        "from": "new",
        "to": "loss",
        "token": "seed",
        "title": "An introduced plant spreads",
        "caption": "It was not part of the original flora."
      },
      {
        "from": "loss",
        "to": "care",
        "token": "forage",
        "title": "Natives lose space",
        "caption": "This branch is possible, not required."
      },
      {
        "from": "care",
        "to": "native",
        "token": "raindrop",
        "title": "Early care helps",
        "caption": "Intact prairie is the other branch."
      }
    ]
  },
  {
    "topicId": "range:adaptive-stewardship",
    "title": "A plan that can change",
    "nodes": [
      {
        "id": "eye",
        "label": "Look"
      },
      {
        "id": "sun",
        "label": "Dry year"
      },
      {
        "id": "creek",
        "label": "Stream"
      },
      {
        "id": "cover",
        "label": "Cover"
      },
      {
        "id": "note",
        "label": "Plan"
      }
    ],
    "steps": [
      {
        "from": "eye",
        "to": "sun",
        "token": "boot",
        "title": "Monitor the same place",
        "caption": "A second look shows the trend."
      },
      {
        "from": "sun",
        "to": "creek",
        "token": "raindrop",
        "title": "A dry year grows less",
        "caption": "Forage is not promised."
      },
      {
        "from": "creek",
        "to": "cover",
        "token": "seed",
        "title": "Protect the riparian plants",
        "caption": "They help the bank and the water."
      },
      {
        "from": "cover",
        "to": "note",
        "token": "animal",
        "title": "Leave wildlife cover",
        "caption": "Plants are cover for animals too."
      },
      {
        "from": "note",
        "to": "eye",
        "token": "forage",
        "title": "Write one plan",
        "caption": "Rest, forage, and the bank go together."
      }
    ]
  }
];

export function flowFor(topicId: string): RangeFlow | null {
  return RANGE_FLOWS.find((flow) => flow.topicId === topicId) ?? null;
}
export const FLOW_STEP_COUNT = 5;

/** One cause at a time. Future captions stay hidden. */
export function visibleCause(flow: RangeFlow, step: number): { index: number; caption: string; title: string } {
  const index = Math.min(flow.steps.length - 1, Math.max(0, step));
  const current = flow.steps[index]!;
  return { index, caption: current.caption, title: current.title };
}
