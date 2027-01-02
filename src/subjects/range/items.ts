/**
 * Range records. Dark, schema v1, one file so the registry
 * chunk stays data-only. Screens do not import this module
 * except through the lazy case config's projections.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem } from "../kit/subject-item.ts";
import { toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";

export { toAnswerEntry, toUnitItem };
export type { SubjectItem };

export const RANGE_TOPIC_IDS = ["range:rangeland-basics", "range:plant-identification", "range:ecological-sites", "range:grazing-and-recovery", "range:stocking-and-measurement", "range:invasives-and-succession", "range:adaptive-stewardship"] as const;

function asRecords(rows: SubjectItem[]): SubjectItem[] {
  return rows;
}

export const RANGE_RECORDS: SubjectItem[] = asRecords([
  {
    "id": "range:rangeland-basics:01",
    "group": "7-10",
    "released": false,
    "objective": "Recognize a rangeland.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which place is a rangeland?",
      "choices": [
        "A prairie of native grasses and wildflowers",
        "A wheat field plowed and planted every year",
        "A paved lot with no plants",
        "A greenhouse full of tomato pots"
      ],
      "correct": "A prairie of native grasses and wildflowers",
      "derivation": "A rangeland keeps native grasses, forbs, or shrubs and is managed as a natural ecosystem. A yearly plowed crop field is not that."
    },
    "topicId": "range:rangeland-basics",
    "tier": "beginner",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "rangeland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "182ec2c1dd6dc1e5c82aa35bb0bf91ed244fed5921a899fd5600cad4b5c4c1ae"
  },
  {
    "id": "range:rangeland-basics:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize a grassland.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which land is a grassland?",
      "choices": [
        "Land covered mostly by tall trees",
        "Land covered mostly by grasses",
        "A lake with no shore plants",
        "A roof covered with metal"
      ],
      "correct": "Land covered mostly by grasses",
      "derivation": "A grassland is land where grasses are the main plants."
    },
    "topicId": "range:rangeland-basics",
    "tier": "beginner",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "grassland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "86144656b9cfdcb36099c440afc68718ea1146a554da1621d9425e9fee819119"
  },
  {
    "id": "range:rangeland-basics:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize a shrubland.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which land is a shrubland?",
      "choices": [
        "Land where only a mowed lawn grows",
        "Open water with no plants",
        "Land where woody shrubs cover most of the ground",
        "A barn with a dirt floor"
      ],
      "correct": "Land where woody shrubs cover most of the ground",
      "derivation": "Shrubland is land whose vegetation is dominated by shrubs."
    },
    "topicId": "range:rangeland-basics",
    "tier": "beginner",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "shrubland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "18e388c80391975603f3e53183573e23395465b0f9723293d37630f0ed4bcf9f"
  },
  {
    "id": "range:rangeland-basics:04",
    "group": "10-18",
    "released": false,
    "objective": "Compare grassland and shrubland.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "How is a grassland different from a shrubland?",
      "choices": [
        "Both words mean a plowed crop field",
        "A grassland has no plants at all",
        "A shrubland is always under water",
        "Grasses cover a grassland, shrubs cover a shrubland"
      ],
      "correct": "Grasses cover a grassland, shrubs cover a shrubland",
      "derivation": "The names tell which plants dominate. Both can still be rangeland."
    },
    "topicId": "range:rangeland-basics",
    "tier": "explorer",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "grassland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "ca2dac5e5f0229da0ffa643b6bab156e9c1bed36adb01d912bfe57689e3ed15c"
  },
  {
    "id": "range:rangeland-basics:05",
    "group": "7-10",
    "released": false,
    "objective": "Tell rangeland from planted pasture.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A friend says every grassy place is a rangeland. Which reply fits the lesson?",
      "choices": [
        "A planted field that is plowed and renovated is pasture or cropland, not automatically rangeland",
        "Any green place is a rangeland, including a flower pot",
        "Rangeland means the ocean",
        "Only parking lots are rangeland"
      ],
      "correct": "A planted field that is plowed and renovated is pasture or cropland, not automatically rangeland",
      "derivation": "Pastureland is planted to forage and gets treatments such as tillage or fertilizer. Rangeland is managed as a natural ecosystem."
    },
    "topicId": "range:rangeland-basics",
    "tier": "explorer",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "rangeland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "ee76593f150c6ed4e77a74138d3571a2dcd2084b43cdfecee54ebec4d2e61601"
  },
  {
    "id": "range:rangeland-basics:06",
    "group": "18+",
    "released": false,
    "objective": "Connect climate, soil, plants, and animals.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A dry year and a thin soil change which plants can live on a site. What does that show?",
      "choices": [
        "Plants ignore the weather completely",
        "Climate and soil are tied to the plants and the animals",
        "Soil never matters to animals",
        "Only the color of the sky matters"
      ],
      "correct": "Climate and soil are tied to the plants and the animals",
      "derivation": "On rangeland, climate, soil, plants, and animals connect. A change in one part shows up in the others."
    },
    "topicId": "range:rangeland-basics",
    "tier": "explorer",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "prairie-links"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "fb259055f4e8504114295ae93dec864932e9b9a603689c5004a9633629ab0747"
  },
  {
    "id": "range:rangeland-basics:07",
    "group": "10-18",
    "released": false,
    "objective": "Use the rangeland idea on a field visit.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A 100-acre pasture was never plowed. Grasses cover 70 acres, shrubs cover 20, and the manager keeps native plants as a natural ecosystem. The next 100 acres are plowed for wheat every year. Which choice keeps the unplowed pasture a rangeland?",
      "choices": [
        "Plow the 70 grass acres so both fields follow the wheat plan",
        "Keep the native grasses and shrubs, and do not turn the pasture into a yearly crop",
        "Remove the 20 shrub acres, because any shrub ends a natural ecosystem",
        "Stop all management, because a manager's decision makes the land a crop"
      ],
      "correct": "Keep the native grasses and shrubs, and do not turn the pasture into a yearly crop",
      "derivation": "A rangeland keeps native grasses, forbs, or shrubs and is managed as a natural ecosystem. Plowing it into wheat each year makes it a crop field."
    },
    "topicId": "range:rangeland-basics",
    "tier": "field-ready",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "rangeland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "8e59d9b84618995bc1facfa1a5f4dc777b337eb48812db65e70140dd3926e8ea"
  },
  {
    "id": "range:rangeland-basics:08",
    "group": "18+",
    "released": false,
    "objective": "Spot an incomplete rangeland picture.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A dry year leaves the grass shorter, and the herd stays the same size. The record has cattle weight only. Which addition links the animals to the plants and the soil?",
      "choices": [
        "Add a second cattle weight and leave the shorter grass out",
        "Add the shorter grass, the soil cover, and the dry weather beside the herd",
        "Drop the herd and keep only a note that the year felt dry",
        "Add a note that animals stand outside the plants and the soil"
      ],
      "correct": "Add the shorter grass, the soil cover, and the dry weather beside the herd",
      "derivation": "Climate and soil are tied to the plants and the animals. A herd record that skips the shorter grass and the soil misses that link."
    },
    "topicId": "range:rangeland-basics",
    "tier": "field-ready",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "prairie-links"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "b7280bf577465dc2695e16b6971a51a6a0051e797eb9fd438fa4629fa4c6b947"
  },
  {
    "id": "range:rangeland-basics:09",
    "group": "7-10",
    "released": false,
    "objective": "Weigh animals now against plants later.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "The manager wants more animals this season and also wants grass left for next spring. Which plan meets both wants?",
      "choices": [
        "Graze every leaf now and plan to start next spring from bare soil",
        "Leave enough grass standing so the land can feed animals again next spring",
        "Remove the herd forever, because any grazing spends next spring",
        "Mow the leftover grass so animals cannot use it later"
      ],
      "correct": "Leave enough grass standing so the land can feed animals again next spring",
      "derivation": "Using some grass now and leaving some standing serves both the herd this season and the plants next spring."
    },
    "topicId": "range:rangeland-basics",
    "tier": "master",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "prairie-links"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "65334bbae7ed38b64ef9521fc4b0556a5bace0ad248844a6facb32275b1a4acb"
  },
  {
    "id": "range:rangeland-basics:10",
    "group": "10-18",
    "released": false,
    "objective": "Combine the grassland and shrubland ideas.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Hill A is 80 acres of grasses. Hill B is 40 acres of shrubs. Neither hill is plowed, and both are managed as natural ecosystems. One plan must cover both. Which choice fits?",
      "choices": [
        "Write a wheat plan, because 120 acres of plants should be plowed together",
        "Plan only the 80 grass acres, because shrubs cannot share a natural-ecosystem plan",
        "Manage both hills as rangeland, because each keeps native plants as a natural ecosystem",
        "Plan only the 40 shrub acres, because grasses are outside a natural ecosystem"
      ],
      "correct": "Manage both hills as rangeland, because each keeps native plants as a natural ecosystem",
      "derivation": "Grassland and shrubland can both be rangeland when native plants are managed as a natural ecosystem and the land is not a yearly crop."
    },
    "topicId": "range:rangeland-basics",
    "tier": "master",
    "lessonId": "range-lesson-rangeland-basics",
    "taughtConcepts": [
      "rangeland"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "8fcf20865726da81e53fcc761f79b8b2baf4ce7a6ba0efa6290788cb303983cb"
  },
  {
    "id": "range:plant-identification:01",
    "group": "7-10",
    "released": false,
    "objective": "Recognize a grass.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which plant is a grass?",
      "choices": [
        "A plant with long narrow leaves in the grass family",
        "A woody plant with many hard stems",
        "A broad-leaved wildflower",
        "A fish in the creek"
      ],
      "correct": "A plant with long narrow leaves in the grass family",
      "derivation": "Grasses are members of the grass family. Their leaves are the long narrow ones."
    },
    "topicId": "range:plant-identification",
    "tier": "beginner",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "grass"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "23bb86b03cfd4c66c6c72c9f5b0dc958ca168747d2753a9430fce3ebc727057e"
  },
  {
    "id": "range:plant-identification:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize a forb.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which plant is a forb?",
      "choices": [
        "A plant with only a long narrow grass blade",
        "A broad-leaved herb that is not a grass",
        "A tall tree with one trunk",
        "A rock with lichen"
      ],
      "correct": "A broad-leaved herb that is not a grass",
      "derivation": "A forb is a broad-leaved herbaceous plant other than grasses, sedges, and rushes."
    },
    "topicId": "range:plant-identification",
    "tier": "beginner",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "forb"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "425a30cf6e54ac8b00640ca9167535bf3b353a21a0ab5fb2e03d9a17ca4c3b97"
  },
  {
    "id": "range:plant-identification:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize a shrub.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which plant is a shrub?",
      "choices": [
        "A soft wildflower with no wood",
        "A blade of lawn grass",
        "A woody plant with several stems and a low shape",
        "A puddle"
      ],
      "correct": "A woody plant with several stems and a low shape",
      "derivation": "A shrub has persistent woody stems, a low growth habit, and usually several shoots rather than one trunk."
    },
    "topicId": "range:plant-identification",
    "tier": "beginner",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "shrub"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "5a16ebdf6f9832263d6da3853262ba2e5945d0d0e791bb64686c045fc9147d0a"
  },
  {
    "id": "range:plant-identification:04",
    "group": "10-18",
    "released": false,
    "objective": "Compare a forb and a grass.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "How is a forb different from a grass?",
      "choices": [
        "They are the same plant",
        "A forb is always made of wood",
        "A grass has no leaves at all",
        "A forb has a broad leaf, a grass has a long narrow leaf"
      ],
      "correct": "A forb has a broad leaf, a grass has a long narrow leaf",
      "derivation": "Use the leaf. Broad and soft points to a forb. Long and narrow points to a grass."
    },
    "topicId": "range:plant-identification",
    "tier": "explorer",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "forb"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "fe9ebcd45be9c463a0d0e2a4d365b6d7c60a8e33bc1638313e8c22007e02c22a"
  },
  {
    "id": "range:plant-identification:05",
    "group": "7-10",
    "released": false,
    "objective": "Match the big bluestem shape.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which grass matches big bluestem from the lesson?",
      "choices": [
        "A tall grass whose seed head often splits into three parts",
        "A short bunch with fluffy white seeds",
        "A woody shrub",
        "A broad-leaved forb"
      ],
      "correct": "A tall grass whose seed head often splits into three parts",
      "derivation": "Big bluestem is a large native grass. Its seed head often has three parts, like a turkey foot."
    },
    "topicId": "range:plant-identification",
    "tier": "explorer",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "big-bluestem"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "8598b446de02a7ea53ee2dff6fa1d240d8c2a4a5450b71cd5a5c0c8c09a59545"
  },
  {
    "id": "range:plant-identification:06",
    "group": "18+",
    "released": false,
    "objective": "Match the little bluestem shape.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which grass matches little bluestem from the lesson?",
      "choices": [
        "A vine climbing a barn",
        "A shorter bunchgrass, about three feet, with a bunch form",
        "A broad-leaved forb",
        "A grass as tall as a house with a three-part head"
      ],
      "correct": "A shorter bunchgrass, about three feet, with a bunch form",
      "derivation": "Little bluestem grows as a bunch. The plants database lists a mature height of about three feet."
    },
    "topicId": "range:plant-identification",
    "tier": "explorer",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "little-bluestem"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "50c3701e0fc4d7b1bb5a85472a60e06d9ffacb676a650d850ba811a304ea3ea3"
  },
  {
    "id": "range:plant-identification:07",
    "group": "10-18",
    "released": false,
    "objective": "Sort a plant in the field.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "You measure two leaves for a grass row. One leaf is 8 millimeters wide and has no wood. The other is 40 millimeters wide. Which choice uses the measurement?",
      "choices": [
        "Seed the 8-millimeter leaf in the grass row, and keep the 40-millimeter leaf out",
        "Seed the 40-millimeter leaf in the grass row, because wider means a grass",
        "Seed both leaves in the grass row, because width does not change the plant",
        "Reject the 8-millimeter leaf, because a grass row needs a woody stem"
      ],
      "correct": "Seed the 8-millimeter leaf in the grass row, and keep the 40-millimeter leaf out",
      "derivation": "A grass usually has a long narrow leaf and no wood. The 8-millimeter leaf matches that clue. The 40-millimeter leaf does not."
    },
    "topicId": "range:plant-identification",
    "tier": "field-ready",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "grass"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "d3b0732db29be04ceb99c86dcd7cdafc580919333180e303827124385a2465e1"
  },
  {
    "id": "range:plant-identification:08",
    "group": "18+",
    "released": false,
    "objective": "Sort a woody plant in the field.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A shelter row needs a woody plant. One plant is 50 centimeters tall with several woody stems from one base. Another is 30 centimeters tall, soft, and has no wood. Which choice uses both clues?",
      "choices": [
        "Plant the 50-centimeter woody stems, because several woody stems make the shrub form",
        "Plant the 30-centimeter soft stem, because the shorter plant is the woody one",
        "Plant either one, because height alone shows which stem is wood",
        "Skip both, because a shrub must be one tall trunk with no side stems"
      ],
      "correct": "Plant the 50-centimeter woody stems, because several woody stems make the shrub form",
      "derivation": "A shrub is a woody plant with several stems, shorter than a tree. Wood plus several stems is the clue, not height alone."
    },
    "topicId": "range:plant-identification",
    "tier": "field-ready",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "shrub"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "6e9a29a66f3c4cc9a3189e8732a10685ee5b4a1e014535b5965192aa1ab7630b"
  },
  {
    "id": "range:plant-identification:09",
    "group": "7-10",
    "released": false,
    "objective": "Choose big bluestem among lookalikes.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A filter strip should reach about 150 centimeters by late summer. Little bluestem stays near 70 centimeters in a bunch. Big bluestem is the taller grass whose head splits into 3 parts. Which choice meets the height?",
      "choices": [
        "Use only the 70-centimeter bunch, because that height already meets 150 centimeters",
        "Use the taller grass with the 3-part head, because 150 centimeters meets the strip and 70 does not",
        "Use a wide-leaved flower, because a broad leaf is counted as 150 centimeters of grass",
        "Cut both grasses to the soil, because height should not decide the strip"
      ],
      "correct": "Use the taller grass with the 3-part head, because 150 centimeters meets the strip and 70 does not",
      "derivation": "The strip needs about 150 centimeters. The 3-part grass reaches that height. The 70-centimeter bunch does not."
    },
    "topicId": "range:plant-identification",
    "tier": "master",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "big-bluestem"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "da5b37953c1141828782d631bee77a5b75f1f1797a1568225814be598d7efb95"
  },
  {
    "id": "range:plant-identification:10",
    "group": "10-18",
    "released": false,
    "objective": "Keep little bluestem and big bluestem apart.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A dry ridge needs a waist-high bunch that holds the soil. A 150-centimeter grass with a 3-part head lodges there. Little bluestem is the bunch near 70 centimeters. Which choice fits the ridge?",
      "choices": [
        "Plant the 150-centimeter grass, because taller grass always holds soil better",
        "Plant the 70-centimeter bunch, because the ridge needs that shorter bunch form",
        "Plant both at 150 centimeters, because the bunch will grow to match the taller grass",
        "Skip the bunch, because a 3-part head is the form that stays near 70 centimeters"
      ],
      "correct": "Plant the 70-centimeter bunch, because the ridge needs that shorter bunch form",
      "derivation": "Little bluestem is the shorter bunch. On this ridge the 70-centimeter bunch holds the soil, and the taller grass lodges."
    },
    "topicId": "range:plant-identification",
    "tier": "master",
    "lessonId": "range-lesson-plant-identification",
    "taughtConcepts": [
      "little-bluestem"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "2ac87db3249fd24279f1963170c94879caf9ef4d5893726c7de7591895bf5e94"
  },
  {
    "id": "range:ecological-sites:01",
    "group": "7-10",
    "released": false,
    "objective": "Recognize an ecological site.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is an ecological site?",
      "choices": [
        "A kind of land that grows a distinct plant community and answers management in its own way",
        "A parking space number",
        "A kind of cloud only",
        "A horse's nickname"
      ],
      "correct": "A kind of land that grows a distinct plant community and answers management in its own way",
      "derivation": "An ecological site differs from other land in the vegetation it can produce and in how it responds to management."
    },
    "topicId": "range:ecological-sites",
    "tier": "beginner",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "ecological-site"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "36a775dba9daee3931d63108a2f133b6be3fdd0cecc81bf9996f43704eb79866"
  },
  {
    "id": "range:ecological-sites:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize plant cover.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What does plant cover describe?",
      "choices": [
        "The name of the nearest town",
        "How much of the ground the plants are hiding",
        "The color of a hat",
        "The number of trucks"
      ],
      "correct": "How much of the ground the plants are hiding",
      "derivation": "Cover is the plants over the soil. More cover means less bare ground to see."
    },
    "topicId": "range:ecological-sites",
    "tier": "beginner",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "plant-cover"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "7b08e8605c0c9eb9b6153e2742e5e433157e6b05e64df5178de67e8d457e8305"
  },
  {
    "id": "range:ecological-sites:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize rangeland health.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Rangeland health asks about which parts?",
      "choices": [
        "Only the paint on a barn",
        "Only a calendar date",
        "Soil, plants, and water working together",
        "Only a shoe size"
      ],
      "correct": "Soil, plants, and water working together",
      "derivation": "Rangeland health is the degree to which soil, vegetation, water, and the site's processes stay in balance."
    },
    "topicId": "range:ecological-sites",
    "tier": "beginner",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "rangeland-health"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "a850c6f8d48fdea218a9c5320a7d13561912316a7a05be7a27cc358aa69b726e"
  },
  {
    "id": "range:ecological-sites:04",
    "group": "10-18",
    "released": false,
    "objective": "Compare two sites.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Two slopes get the same rain, but one has deep soil and the other has thin soil. Why might their plants differ?",
      "choices": [
        "Rain forbids any difference",
        "Soil is not part of a site",
        "Plants are assigned by hat color",
        "They can be different ecological sites"
      ],
      "correct": "They can be different ecological sites",
      "derivation": "An ecological site includes the physical character of the land, so soil can change the plant community."
    },
    "topicId": "range:ecological-sites",
    "tier": "explorer",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "ecological-site"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "319b45f5fe119ac71bd80f5fdfc53b6c86cf375902faf3ec652e6e0182ddfe7e"
  },
  {
    "id": "range:ecological-sites:05",
    "group": "7-10",
    "released": false,
    "objective": "Connect cover with rain.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Why does the lesson talk about rain and plant cover together?",
      "choices": [
        "Cover helps the site catch and hold water instead of losing bare soil",
        "Cover makes rain impossible",
        "Bare ground always stores more water than plants",
        "Rain ignores the ground"
      ],
      "correct": "Cover helps the site catch and hold water instead of losing bare soil",
      "derivation": "Hydrologic function includes capturing and storing water. Keeping the right vegetation is how a site protects that function."
    },
    "topicId": "range:ecological-sites",
    "tier": "explorer",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "rain-capture"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "bff8b09f9f0f64e4d3eb037eb2d75a0e9c4709fd94636f331d3e3cd02eb391a5"
  },
  {
    "id": "range:ecological-sites:06",
    "group": "18+",
    "released": false,
    "objective": "Read a simple health clue.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A site has washing soil and very little plant cover. Which health reading fits the lesson?",
      "choices": [
        "The site has no soil or water in the question",
        "Soil and water functions need attention",
        "Hat color is the health test",
        "Bare ground is always the goal"
      ],
      "correct": "Soil and water functions need attention",
      "derivation": "Health includes soil and water. Losing soil and cover is a warning, not a goal."
    },
    "topicId": "range:ecological-sites",
    "tier": "explorer",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "rangeland-health"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "07b219036385fe255cfc572360ed0d79a05e44c7948874056b4f43aa9979f8ee"
  },
  {
    "id": "range:ecological-sites:07",
    "group": "10-18",
    "released": false,
    "objective": "Measure cover with a simple look.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Along one line you count bare soil at many steps, then you repeat the count after a wet month. Which reading of the two counts is plant cover?",
      "choices": [
        "The two counts compare how much ground the plants cover",
        "The two counts compare only the color of the soil, not the plant cover",
        "The two counts compare how the tape stretched, not how much ground was bare",
        "The two counts compare a species list, because cover means the number of names"
      ],
      "correct": "The two counts compare how much ground the plants cover",
      "derivation": "Plant cover is how much of the ground the plants hide. Repeating the bare-soil count shows whether that cover changed."
    },
    "topicId": "range:ecological-sites",
    "tier": "field-ready",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "plant-cover"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "161bd4ca2d892c1b01e77180401488a4edfff5a0e4ace0dd61b02455e26111c0"
  },
  {
    "id": "range:ecological-sites:08",
    "group": "18+",
    "released": false,
    "objective": "Reason about rain on two sites.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "After one hard rain, a site with thick cover shows little washing, and a bare site shows tiny rills. What should you conclude about the soil?",
      "choices": [
        "Both sites lost the same soil, because the rain was one storm",
        "The thick site lost more soil, because plants keep water from soaking in",
        "The bare site lost no soil, because a rill means the water stayed put",
        "Cover changes how the rain moves, and the bare site lost more soil"
      ],
      "correct": "Cover changes how the rain moves, and the bare site lost more soil",
      "derivation": "Plant cover helps a site catch water. A bare site with rills lost more soil in the same rain."
    },
    "topicId": "range:ecological-sites",
    "tier": "field-ready",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "rain-capture"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "0e4c9876db95e257f1295f5ed8e12f97d1dd6babbb6bb312c600375e1ddaa1df"
  },
  {
    "id": "range:ecological-sites:09",
    "group": "7-10",
    "released": false,
    "objective": "Weigh grazing against health.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A team wants more grazing and a site that still holds its soil, its plants, and its water. Which plan weighs those wants?",
      "choices": [
        "Remove the plants so the soil is easy to see and graze the bare ground",
        "Keep soil, plants, and water working, and fit the grazing to that cover",
        "Treat water as outside the health of the site and graze by herd size only",
        "Graze harder whenever it rains, because rain replaces any lost soil"
      ],
      "correct": "Keep soil, plants, and water working, and fit the grazing to that cover",
      "derivation": "Rangeland health is soil, plants, and water working together. Grazing has to fit that, not strip it away."
    },
    "topicId": "range:ecological-sites",
    "tier": "master",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "rangeland-health"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "e6a29eb0db2075ee48b1bcd2eef56f53060d688a46258764e33f1c23996aa171"
  },
  {
    "id": "range:ecological-sites:10",
    "group": "10-18",
    "released": false,
    "objective": "Refuse a one-number plan.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A manager wants to copy a stocking number from a greener site and skip this site's soil and plants. Which risk fits an ecological site?",
      "choices": [
        "Copy the stocking number, because nearby sites share one herd size",
        "Check this site's soil and plants first, because sites do not answer management the same way",
        "Skip the soil, because a stocking number stays right on every site",
        "Use the greener site's plant list as this site's stocking plan"
      ],
      "correct": "Check this site's soil and plants first, because sites do not answer management the same way",
      "derivation": "An ecological site grows its own plant community and answers management in its own way. A number from a greener site may not fit."
    },
    "topicId": "range:ecological-sites",
    "tier": "master",
    "lessonId": "range-lesson-ecological-sites",
    "taughtConcepts": [
      "ecological-site"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "dae36e623c733bf6d5ea039b39cdc5ab71b32197256d8a3a6e6ac8c27d5504c4"
  },
  {
    "id": "range:grazing-and-recovery:01",
    "group": "7-10",
    "released": false,
    "objective": "Recognize grazing.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is grazing in this lesson?",
      "choices": [
        "Animals eating the plants on the land",
        "Painting a barn",
        "Paving a road",
        "Planting a pot indoors"
      ],
      "correct": "Animals eating the plants on the land",
      "derivation": "Grazing is the animals taking the forage. The lesson starts there."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "beginner",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "grazing"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "11ba016efa03029881ec8f0228fc3d97f608ca3956fa16de1a99c4b8189262f3"
  },
  {
    "id": "range:grazing-and-recovery:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize rest.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What does rest mean for a pasture?",
      "choices": [
        "Animals stay on it every day of the year",
        "The piece of land is left ungrazed for a set time",
        "The soil is removed",
        "The word means a nap for the herder only"
      ],
      "correct": "The piece of land is left ungrazed for a set time",
      "derivation": "Rest means leaving grazing land ungrazed or unharvested for a specific time, such as a season or a planned period."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "beginner",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "rest"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "09e4be8f549b44286179a64eafe793bdf1d56a7811c5c54246b69133866f6ece"
  },
  {
    "id": "range:grazing-and-recovery:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize rotational grazing.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is rotational grazing in this lesson?",
      "choices": [
        "Animals never move and never rest a paddock",
        "The grass is paved",
        "Animals move among paddocks, and each paddock gets grazing and then rest",
        "One animal lives in a barn forever"
      ],
      "correct": "Animals move among paddocks, and each paddock gets grazing and then rest",
      "derivation": "The range term rotational stocking means recurring grazing and rest among two or more paddocks. The lesson calls that pattern rotational grazing."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "beginner",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "rotational-grazing"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "902a073acea7a71df1152d5e3ede59ce2bdfc0d98647fff757e17543547e7d20"
  },
  {
    "id": "range:grazing-and-recovery:04",
    "group": "10-18",
    "released": false,
    "objective": "Compare rest with nonstop grazing.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "How is a rested paddock different from one that is grazed every day?",
      "choices": [
        "They are managed exactly the same",
        "Rest means extra animals every hour",
        "A rested paddock has no soil",
        "The rested paddock has a stretch with no grazing"
      ],
      "correct": "The rested paddock has a stretch with no grazing",
      "derivation": "Rest is a time without grazing. Continuous use does not give that stretch."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "explorer",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "rest"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "ca1c3552a16ed108a3dcfd5cd14ca0d2f0be20bc2ba684e7b7f4de653e12df07"
  },
  {
    "id": "range:grazing-and-recovery:05",
    "group": "7-10",
    "released": false,
    "objective": "Connect leaves and roots.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Why does the lesson connect leaves and roots?",
      "choices": [
        "After grazing, leaves and roots both need time to recover",
        "Roots do not exist",
        "Leaves recover only if the plant is grazed every hour",
        "Roots are hats"
      ],
      "correct": "After grazing, leaves and roots both need time to recover",
      "derivation": "The lesson's recovery chain is leaves regrowing and roots recovering while the paddock rests. Recovery still depends on season and rain."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "explorer",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "root-recovery"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "0e62161ab60f41e993aa972283f4ef4dc5f8d8f37561ecae9160fd207caee280"
  },
  {
    "id": "range:grazing-and-recovery:06",
    "group": "18+",
    "released": false,
    "objective": "Name the move-and-rest pattern.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A herd grazes one patch, then moves, and that patch is empty for weeks. Which idea is that?",
      "choices": [
        "A plan with no movement and no rest",
        "Rotational grazing with a rest",
        "Paving the patch",
        "Ignoring the plants"
      ],
      "correct": "Rotational grazing with a rest",
      "derivation": "Move, then rest, is the pattern. The empty weeks are the rest."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "explorer",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "rotational-grazing"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "5c4d6d340fcd60c5bf9cf0064bfbe547fbbd140a0322c8796c3a3065ccc1298e"
  },
  {
    "id": "range:grazing-and-recovery:07",
    "group": "10-18",
    "released": false,
    "objective": "Recognize grazing without rest.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A patch is eaten short and the herd is still on it day after day, with no rest planned. Which grazing reading fits?",
      "choices": [
        "The patch is in a completed rest, because the animals are still present",
        "The patch is rotating, because short leaves prove the herd already left",
        "The patch is under repeated grazing without a rest",
        "The patch has finished recovery, because short leaves mean the roots are done"
      ],
      "correct": "The patch is under repeated grazing without a rest",
      "derivation": "Grazing is animals eating the plants. Rest is a time with no grazing. Staying on a short patch is grazing without that rest."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "field-ready",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "grazing"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "ba3ac2a0b1c782990dc31522d2c82454e8d7ff69f1d0a6f7f368194bb314aa71"
  },
  {
    "id": "range:grazing-and-recovery:08",
    "group": "18+",
    "released": false,
    "objective": "Reason about recovery in two seasons.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Two paddocks were grazed the same week. One is then rested in a wet spring. The other is grazed again during a dry spell. Which caution about recovery fits?",
      "choices": [
        "Both paddocks finish recovery on the same day, because the grazing week matched",
        "Rain cannot change recovery, because a rest has the same length in every season",
        "Recovery finishes overnight, even when the rested paddock is in a dry spell",
        "Recovery depends on the rest and also on the rain and the season"
      ],
      "correct": "Recovery depends on the rest and also on the rain and the season",
      "derivation": "Moving the herd starts a rest. Leaves and roots still need rain and the season before the paddock has recovered."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "field-ready",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "root-recovery"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "3dd1ce3e94a583401dbdf652ee49986ff2508bbb7173d01d709d87ee5ab0285c"
  },
  {
    "id": "range:grazing-and-recovery:09",
    "group": "7-10",
    "released": false,
    "objective": "Choose recovery over nonstop use.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "The plan wants forage next season, not only a short pasture today. Which tradeoff fits recovery?",
      "choices": [
        "Keep the herd grazing until the rest never starts and no leaf remains",
        "Give the patch a rest so leaves and roots can recover for next season",
        "Skip the rest, because the season cannot change how fast grass returns",
        "Harvest the roots now, because next season only needs the soil surface"
      ],
      "correct": "Give the patch a rest so leaves and roots can recover for next season",
      "derivation": "A rest lets leaves and roots recover. Taking every leaf today spends the forage the next season needs."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "master",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "root-recovery"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "f3e6464e72a8c6311e451c713657a64ec826831385caf3ed4e00bb2bf3957792"
  },
  {
    "id": "range:grazing-and-recovery:10",
    "group": "10-18",
    "released": false,
    "objective": "Compare two grazing plans.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Three paddocks share one herd. The herd uses one, then another, and the unused paddocks are rested. A neighbor's herd stays in one pasture all season. Which plan includes a rest?",
      "choices": [
        "Both plans include a paddock rest, because standing on the plants all season is enough",
        "Only the single pasture is a rested paddock, because staying put replaces a grazing plan",
        "The three-paddock plan, because each paddock is grazed and then rested",
        "Neither plan, because a paddock cannot be both grazed and rested"
      ],
      "correct": "The three-paddock plan, because each paddock is grazed and then rested",
      "derivation": "Rotational grazing moves the herd so each paddock gets a rest. Staying all season in one pasture does not."
    },
    "topicId": "range:grazing-and-recovery",
    "tier": "master",
    "lessonId": "range-lesson-grazing-and-recovery",
    "taughtConcepts": [
      "rotational-grazing"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "e6e0deeaf24b466f36662d030c41e3318c190f8e9204feff85cbc36f93d2ad20"
  },
  {
    "id": "range:stocking-and-measurement:01",
    "group": "7-10",
    "released": false,
    "objective": "Compute total forage.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A practice pasture has 100 acres. Each acre grew 1,200 pounds of dry forage. How many pounds grew in all?",
      "choices": [
        "120,000 pounds",
        "12,000 pounds",
        "1,200 pounds",
        "240,000 pounds"
      ],
      "correct": "120,000 pounds",
      "derivation": "Total forage is area times production per acre. 100 times 1,200 is 120,000 pounds. This is a practice example."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "beginner",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "forage-production"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "c8ad7cc8d705713090bc915d84630bec009e0ae3b4fb7e95f70c14487e5cc999"
  },
  {
    "id": "range:stocking-and-measurement:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize an animal unit.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which animal matches one animal unit in the lesson?",
      "choices": [
        "A single grasshopper",
        "About a 1,000 pound cow, with or without a calf up to six months",
        "A barn cat",
        "A truck"
      ],
      "correct": "About a 1,000 pound cow, with or without a calf up to six months",
      "derivation": "The glossary treats one animal unit as one mature cow of about 1,000 pounds, dry or with a calf up to six months, or the equivalent."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "beginner",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "animal-unit"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "2a53576ea8affd60dc0b6c39a53a6b815540491d1187cb52ba1d6090ff964c3a"
  },
  {
    "id": "range:stocking-and-measurement:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize an animal unit month.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "In this lesson, what is an animal unit month?",
      "choices": [
        "The name of a town",
        "A kind of soil color",
        "The forage one animal unit needs for one month",
        "A fence style"
      ],
      "correct": "The forage one animal unit needs for one month",
      "derivation": "An animal unit month is the oven-dry forage one animal unit needs for 30 days. It is not a second name for a calendar page."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "beginner",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "aum"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "5e6063e4afea9a6b204db3fb2544aa71049163de25cc48eec3b4ddd3d4c8b92a"
  },
  {
    "id": "range:stocking-and-measurement:04",
    "group": "10-18",
    "released": false,
    "objective": "Compute utilization.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "If 400 pounds are removed from 1,000 pounds of forage produced, what is the utilization?",
      "choices": [
        "4 percent",
        "400 percent",
        "25 percent",
        "40 percent"
      ],
      "correct": "40 percent",
      "derivation": "Utilization percent is removed divided by produced, times 100. 400 divided by 1,000 is 0.4, which is 40 percent. Same dry units in both numbers."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "explorer",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "utilization"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "c379f54fc67473da351440a56d11724dbe47646a2f16ca01ae94d6f3837c98b0"
  },
  {
    "id": "range:stocking-and-measurement:05",
    "group": "7-10",
    "released": false,
    "objective": "Separate stocking rate from carrying capacity.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "How is carrying capacity different from stocking rate?",
      "choices": [
        "Carrying capacity is what the land can sustain, stocking rate is the grazing actually applied",
        "They are the same word for a hat size",
        "Stocking rate ignores both animals and time",
        "Carrying capacity is always a paved road"
      ],
      "correct": "Carrying capacity is what the land can sustain, stocking rate is the grazing actually applied",
      "derivation": "Stocking rate relates the animals to the area over a stated time. Carrying capacity is what the unit can sustain for the plan. One can be above the other."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "explorer",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "carrying-capacity"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "c67493b8f5ad4ac39120a6d8bb417a5dbefbd037249c25baa833c9bb2b3e5256"
  },
  {
    "id": "range:stocking-and-measurement:06",
    "group": "18+",
    "released": false,
    "objective": "Compute demand in animal unit months.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Ten animals, each counted as 1.0 animal unit, graze for 3 months. How many animal unit months is that demand?",
      "choices": [
        "13 animal unit months",
        "30 animal unit months",
        "300 animal unit months",
        "3 animal unit months"
      ],
      "correct": "30 animal unit months",
      "derivation": "Demand is animals times animal-unit equivalent times months. 10 times 1 times 3 is 30. Practice numbers, not a universal herd."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "explorer",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "aum"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "7be4fad9ab97231db8d185bffd2281ae6efc80768db18b4e93cf4c2c648c69b7"
  },
  {
    "id": "range:stocking-and-measurement:07",
    "group": "10-18",
    "released": false,
    "objective": "Apply a stated harvest fraction.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A practice run has 120,000 pounds of dry forage and a stated harvest fraction of 40 percent. How many pounds are usable?",
      "choices": [
        "120,000 pounds",
        "40 pounds",
        "48,000 pounds",
        "4,800 pounds"
      ],
      "correct": "48,000 pounds",
      "derivation": "Usable forage is total times the harvest fraction you were given. 120,000 times 0.40 is 48,000. The fraction is an input for this site, not a universal rule."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "field-ready",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "forage-production"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "7d9246de333fe9dd3f7bde18dbec0c1206303c9c65f9140deae061620f64fac1"
  },
  {
    "id": "range:stocking-and-measurement:08",
    "group": "18+",
    "released": false,
    "objective": "Convert usable forage to animal unit months.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A problem states 48,000 pounds of usable forage and 800 pounds per animal unit month. How many animal unit months are available?",
      "choices": [
        "48 animal unit months",
        "800 animal unit months",
        "6 animal unit months",
        "60 animal unit months"
      ],
      "correct": "60 animal unit months",
      "derivation": "Available animal unit months are usable pounds divided by the stated pounds per animal unit month. 48,000 divided by 800 is 60. Another problem may state a different conversion."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "field-ready",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "aum"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "dc638b8a3adcf718039ffee9299851c6709b35ab2e92f8dc7812a9455402b7a5"
  },
  {
    "id": "range:stocking-and-measurement:09",
    "group": "7-10",
    "released": false,
    "objective": "Compare demand with available forage.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "The herd's demand is 30 animal unit months. The land's available forage in this practice problem is 60 animal unit months. Which reading fits?",
      "choices": [
        "Demand is double the available forage, so the herd is over the offer",
        "Demand is under the available forage, so the applied stocking is below what this example can offer",
        "The available demand cannot be compared with the forage number",
        "Available forage is zero whenever demand is also a number of months"
      ],
      "correct": "Demand is under the available forage, so the applied stocking is below what this example can offer",
      "derivation": "30 animal unit months of demand is under 60 available. The applied stocking in this example sits below the forage on offer."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "master",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "stocking-rate"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "National Range and Pasture Handbook, Chapter 5",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Chapter%205%20-%20Management%20of%20Grazing%20Lands.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "2ea175f98988c8e0d7f4b41631b9ae3325aa624765df1813d04bb362f9a66f54"
  },
  {
    "id": "range:stocking-and-measurement:10",
    "group": "10-18",
    "released": false,
    "objective": "Adjust when the year changes.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Next year is dry and the same acres grow less forage, but the manager keeps last year's animal numbers for the same months. Which risk fits carrying capacity?",
      "choices": [
        "Carrying capacity rises in a dry year, so last year's stocking still fits",
        "Carrying capacity cannot change, so the animal numbers are safe",
        "The stocking rate may now be above the land's carrying capacity",
        "Carrying capacity ignores stocking, so the animal numbers can stay"
      ],
      "correct": "The stocking rate may now be above the land's carrying capacity",
      "derivation": "Carrying capacity is what the land can sustain. Less forage with the same animals and months can push stocking above that capacity."
    },
    "topicId": "range:stocking-and-measurement",
    "tier": "master",
    "lessonId": "range-lesson-stocking-and-measurement",
    "taughtConcepts": [
      "carrying-capacity"
    ],
    "source": {
      "agency": "USDA NRCS",
      "title": "National Range and Pasture Handbook, Chapter 5",
      "url": "https://www.nrcs.usda.gov/sites/default/files/2022-09/Chapter%205%20-%20Management%20of%20Grazing%20Lands.pdf"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "11ac2f5066cff5736a339eeadd66384dd807deeda102191a3f8789afd8ef8aef"
  },
  {
    "id": "range:invasives-and-succession:01",
    "group": "7-10",
    "released": false,
    "objective": "Recognize succession.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is succession in this lesson?",
      "choices": [
        "The plant community changing over time after a disturbance",
        "A fence that never changes",
        "A single day of weather only",
        "A rock that is the whole community"
      ],
      "correct": "The plant community changing over time after a disturbance",
      "derivation": "Succession is the change in the community as plants come and go after something opens the cover."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "beginner",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "succession"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "bfb61a503262787987c346737c17dc91a9c7bdb96949d6c4bc80277e7156ee6e"
  },
  {
    "id": "range:invasives-and-succession:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize a disturbance.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which event is a disturbance in the lesson?",
      "choices": [
        "A cloud that does not touch the land",
        "Something that opens bare ground in the plant cover",
        "A hat left on a post",
        "A quiet day with no change to the plants"
      ],
      "correct": "Something that opens bare ground in the plant cover",
      "derivation": "Disturbance here means the cover is opened or damaged so soil can be bare."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "beginner",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "disturbance"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "c31d567651fabc3615dd6cf9e832f600828389811d9c8c5e40cf98cc5342f7a7"
  },
  {
    "id": "range:invasives-and-succession:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize an introduced plant.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is an introduced plant?",
      "choices": [
        "Every native grass",
        "A rock",
        "A species that was not part of the original plants of that place",
        "A cloud"
      ],
      "correct": "A species that was not part of the original plants of that place",
      "derivation": "An introduced species is not part of the original flora of the area. The lesson uses that word for the new plant."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "beginner",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "introduced-plant"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "0617aaf7bd2dfa08c16f053410c4c0565cda4480d923575b4b2dbe0da31bcde5"
  },
  {
    "id": "range:invasives-and-succession:04",
    "group": "10-18",
    "released": false,
    "objective": "Compare bare ground with intact cover.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Why might a new plant spread more easily after a disturbance than in an intact prairie?",
      "choices": [
        "Intact cover always has more bare soil",
        "Disturbance removes the sky",
        "New plants cannot grow in soil",
        "Bare ground gives it a place to start, while intact cover leaves less open soil"
      ],
      "correct": "Bare ground gives it a place to start, while intact cover leaves less open soil",
      "derivation": "The lesson's two branches: open soil can welcome a new plant, and a covered prairie resists that start. Not every site follows one script."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "explorer",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "disturbance"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "7b5efe547a0a3f5c3f027b33b2c84a4fbc1f2ce55474c8badaee1d9692fff77a"
  },
  {
    "id": "range:invasives-and-succession:05",
    "group": "7-10",
    "released": false,
    "objective": "Recognize restoration.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What does restoration mean in this lesson?",
      "choices": [
        "Care that helps the native plants recover space",
        "Paving the prairie",
        "Removing all soil",
        "Never looking at the land again"
      ],
      "correct": "Care that helps the native plants recover space",
      "derivation": "Restoration in the lesson is the early work that gives native plants a chance after a new plant spreads."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "explorer",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "restoration"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "a69452ea32c9c0e8096fab7c953047e63a48354fcee1a5db0894e92447d8da14"
  },
  {
    "id": "range:invasives-and-succession:06",
    "group": "18+",
    "released": false,
    "objective": "Keep succession from becoming a single script.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A prairie is opened by a disturbance, a new plant arrives, and native plants have less room. What story is that?",
      "choices": [
        "A rule that every prairie does this next year",
        "One possible succession path, not a path every site must follow",
        "Proof that native plants cannot exist",
        "A story about ocean tides"
      ],
      "correct": "One possible succession path, not a path every site must follow",
      "derivation": "The lesson shows a path and a second branch. Intact prairie can resist. Do not treat one sequence as fate."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "explorer",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "succession"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "7d0c7eaf1dc4c06ac33a3ac94eed4f49afd374a326a64dfa6c6b17cfcd709fac"
  },
  {
    "id": "range:invasives-and-succession:07",
    "group": "10-18",
    "released": false,
    "objective": "Locate the likely start.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "An introduced plant is spreading on bare ground, while the intact prairie beside it has almost no open soil. Where did that plant more likely get its start?",
      "choices": [
        "On the intact prairie, because thick cover leaves the most open ground for the plant",
        "On both places equally, because cover never changes where a new plant starts",
        "On the bare ground, where the disturbance left room for the introduced plant",
        "On the intact prairie, because bare soil resists an introduced plant"
      ],
      "correct": "On the bare ground, where the disturbance left room for the introduced plant",
      "derivation": "Disturbance that opens soil gives an introduced plant room. Thick native cover leaves little open soil."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "field-ready",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "introduced-plant"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "3e571ab060e2744bc7088b67c31bc3f25b40f1e107561a073ba2f90550b629d1"
  },
  {
    "id": "range:invasives-and-succession:08",
    "group": "18+",
    "released": false,
    "objective": "Choose an early response.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Early checking finds a small patch of an introduced plant, and native grass is still around it. Which next step matches the lesson?",
      "choices": [
        "Wait until the native grass is gone, then start the work",
        "Open more bare ground around the native grass so the patch is easier to see",
        "Leave the patch, because the native grass has already finished changing",
        "Act while the native grass can still be helped"
      ],
      "correct": "Act while the native grass can still be helped",
      "derivation": "Early care works while native plants are still present. Waiting until they are gone makes the return harder."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "field-ready",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "restoration"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "eb24926152d9c4122ba252242a0bae1f7d9c88fce4d7283c15ac0d77a3242c66"
  },
  {
    "id": "range:invasives-and-succession:09",
    "group": "7-10",
    "released": false,
    "objective": "Weigh two succession paths.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "One site lost its cover and an introduced plant spread. A second site kept thick native cover and the new plant is rare. What should a plan accept?",
      "choices": [
        "Both sites must end up with the same cover and the same plants",
        "The two sites can follow different paths, and cover changes the odds",
        "Cover never changes whether an introduced plant spreads",
        "Early care is useless, because every site follows one fixed path"
      ],
      "correct": "The two sites can follow different paths, and cover changes the odds",
      "derivation": "Succession is not one fixed ending. Cover changes the chance that an introduced plant spreads."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "master",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "succession"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "bf3189789ef722fdd7312699c3eb26c4c10af229c9ce7ed26e0ce122edaba2dc"
  },
  {
    "id": "range:invasives-and-succession:10",
    "group": "10-18",
    "released": false,
    "objective": "Plan restoration with the whole story.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A note lists bare ground, a spreading introduced plant, and a goal of native cover. Which plan holds all three together?",
      "choices": [
        "Open more bare ground and wait for the introduced plant to fade",
        "Replace the native grass with more bare ground",
        "Catch the introduced plant early and help the native cover return",
        "Let the damaged acres set the native cover goal for every other acre"
      ],
      "correct": "Catch the introduced plant early and help the native cover return",
      "derivation": "The goal is native cover. Early action on the introduced plant and the bare ground aims at that return."
    },
    "topicId": "range:invasives-and-succession",
    "tier": "master",
    "lessonId": "range-lesson-invasives-and-succession",
    "taughtConcepts": [
      "restoration"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "fde804fa7bb5f7e1938d706661fb44f8e052559fd0ea6234c2f6a659a36bb6a7"
  },
  {
    "id": "range:adaptive-stewardship:01",
    "group": "7-10",
    "released": false,
    "objective": "Recognize monitoring.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is monitoring in this lesson?",
      "choices": [
        "Looking again at the same place to see the trend",
        "Guessing once and never returning",
        "Paving the trail",
        "Renaming the cows every day"
      ],
      "correct": "Looking again at the same place to see the trend",
      "derivation": "Monitoring means a repeat look. A change in bare ground or bank cover is a trend you can act on."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "beginner",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "monitoring"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "6a7595a13419aad1023d097b53b8b54604ceb07af6f1e66ef9f3a4c1e2eb91cc"
  },
  {
    "id": "range:adaptive-stewardship:02",
    "group": "10-18",
    "released": false,
    "objective": "Recognize a riparian area.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Which place is the riparian area in the lesson?",
      "choices": [
        "A dry paved lot far from water",
        "The land along a stream where plants and water work together",
        "The top of a barn",
        "A greenhouse with no stream"
      ],
      "correct": "The land along a stream where plants and water work together",
      "derivation": "The lesson uses riparian for the stream-side land. Its health includes catching, storing, and safely releasing water, and keeping enough of the right plants."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "beginner",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "riparian"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "c488f0782de61511b1cc536820c66097e7631de7c0e77872c53e7b43169b3542"
  },
  {
    "id": "range:adaptive-stewardship:03",
    "group": "18+",
    "released": false,
    "objective": "Recognize a drought plan.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "What is a drought plan in this lesson?",
      "choices": [
        "Adding animals because dry weather grows more grass",
        "Ignoring forage in a dry year",
        "Changing animals or days of grazing when a dry year grows less forage",
        "Paving the pasture to save water"
      ],
      "correct": "Changing animals or days of grazing when a dry year grows less forage",
      "derivation": "Less rain can mean less forage. Carrying capacity is not a forever number, so the plan can change."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "beginner",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "drought-plan"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "1ba1da12526e3061a42b34d9384a32c6b5aa790dbedbd944ab9f0a73bab7fcd4"
  },
  {
    "id": "range:adaptive-stewardship:04",
    "group": "10-18",
    "released": false,
    "objective": "Connect riparian plants with wildlife.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Why can a healthy riparian area matter to wildlife?",
      "choices": [
        "Wildlife cannot use plants",
        "A stream erases every animal",
        "Cover is only a hat",
        "Its plants and water help sustain animal life and give cover"
      ],
      "correct": "Its plants and water help sustain animal life and give cover",
      "derivation": "Stream-side plants are part of keeping water and living cover. The lesson ties that to wildlife, not to a hat."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "explorer",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "wildlife-cover"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "073d2afa88343c2e35a49515642156b77143ce2145f72278262dee28e25d57f8"
  },
  {
    "id": "range:adaptive-stewardship:05",
    "group": "7-10",
    "released": false,
    "objective": "Use a repeat look.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Last summer the stream bank was mostly plants. This summer the same bank is mostly bare. What should happen next?",
      "choices": [
        "Treat the change as a trend and adjust the plan",
        "Assume a single look is enough forever",
        "Pave the bank because bare soil is the goal",
        "Ignore the bank"
      ],
      "correct": "Treat the change as a trend and adjust the plan",
      "derivation": "Monitoring is the repeat look. More bare bank is the warning the lesson told you to notice."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "explorer",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "monitoring"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "713d0caade83899b1c5ead71a663ed6a32d420e302cbae5df9fe823afb802745"
  },
  {
    "id": "range:adaptive-stewardship:06",
    "group": "18+",
    "released": false,
    "objective": "Bring the stocking idea into a dry year.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Forage is short in a dry year, but the herd and the months stay the same as a wet year. Which risk returns from the stocking lesson?",
      "choices": [
        "Dry years always increase forage",
        "Demand may rise above what the land can sustain this year",
        "Months do not count",
        "The land's offer cannot change"
      ],
      "correct": "Demand may rise above what the land can sustain this year",
      "derivation": "Drought can lower the forage offer. An unchanged stocking rate can sit above carrying capacity."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "explorer",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "drought-plan"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "70e9edb6d7fc257709a96d16f7b72d3e7a44184916f6215ac055b0034872b0dc"
  },
  {
    "id": "range:adaptive-stewardship:07",
    "group": "10-18",
    "released": false,
    "objective": "Read a stream-bank scene.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "Cattle spend the hot season in the green strip along the creek, and the bank plants thin out. Which concern fits the riparian land?",
      "choices": [
        "Bank plants do not affect the water, so the thin strip is fine",
        "A bare bank is the health goal, so losing plants helps the creek",
        "The plants that protect the bank and the water are being lost",
        "A creek has no riparian bank, so the green strip can be ignored"
      ],
      "correct": "The plants that protect the bank and the water are being lost",
      "derivation": "Riparian health watches the plants that hold the bank and protect the water. A herd that stays there can thin those plants."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "field-ready",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "riparian"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "906b5e3ed5864ee67425c1fe9a15e6e6db4d4669a6326fdcbac2007d3d9229f5"
  },
  {
    "id": "range:adaptive-stewardship:08",
    "group": "18+",
    "released": false,
    "objective": "Include wildlife cover in a plan.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A plan keeps grass on the upland and plants on the stream bank, and it leaves a rest after grazing. Which part of that plan is wildlife cover?",
      "choices": [
        "Removing the bank plants so the soil is easier to see",
        "Grazing the standing plants every day and skipping the cover they give",
        "Cutting the standing plants to the soil before animals can use the cover",
        "The plants left standing, which give animals cover"
      ],
      "correct": "The plants left standing, which give animals cover",
      "derivation": "Wildlife cover is the plants left standing. The rest and the bank plants keep that cover in the plan."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "field-ready",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "wildlife-cover"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "164ed947395358ece0359b9f6a74d08c1db399ff0dc7206e747cf54a9112ad34"
  },
  {
    "id": "range:adaptive-stewardship:09",
    "group": "7-10",
    "released": false,
    "objective": "Combine rest, forage, and the stream.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "A dry year, a tired stream bank, and a herd that has not moved all season arrive together. Which plan uses the rest, the forage, and the bank?",
      "choices": [
        "Add animals and graze the bank harder while the forage is short",
        "Rest a paddock, lower the herd to the smaller forage, and let the bank plants recover",
        "Keep last year's herd and stop looking at the bank and the forage",
        "Graze only the bank, because the upland forage no longer counts"
      ],
      "correct": "Rest a paddock, lower the herd to the smaller forage, and let the bank plants recover",
      "derivation": "A dry year grows less forage. The plan changes the herd or the time, rests a paddock, and protects the stream bank."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "master",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "capstone-plan"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "bcb13124df968bf632b39e168c34d979b2b4b33c64d2991479dc57b38fc8ec3d"
  },
  {
    "id": "range:adaptive-stewardship:10",
    "group": "10-18",
    "released": false,
    "objective": "Write a careful capstone plan.",
    "standard": "UNVERIFIED",
    "why": "Think it through before you tap.",
    "buildsOn": [],
    "useElsewhere": [],
    "answer": {
      "prompt": "In a normal year, demand sits under the available forage and the creek bank is still covered. A drought might come. Which written plan is the careful one?",
      "choices": [
        "Never look again, because one good forage year fixes the trend",
        "Remove the bank plants so the creek has less cover to watch",
        "Keep the normal-year stocking, keep watching the bank, and reduce animals or months if forage falls",
        "Double the herd now, because the drought forage is still unknown"
      ],
      "correct": "Keep the normal-year stocking, keep watching the bank, and reduce animals or months if forage falls",
      "derivation": "Monitoring is the repeat look. The drought note reduces animals or months if forage falls, and the covered bank stays in the plan."
    },
    "topicId": "range:adaptive-stewardship",
    "tier": "master",
    "lessonId": "range-lesson-adaptive-stewardship",
    "taughtConcepts": [
      "capstone-plan"
    ],
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED",
    "provenance": "UNVERIFIED",
    "media": [],
    "leadPolicy": "answer-not-in-lead",
    "contentHash": "017a46bd6013d302e888bd40d4c419168d6b250e301aa520cb3a9299c701205b"
  }
]);

export function rangeUnits(): UnitItem[] {
  return RANGE_RECORDS.map((record) => toUnitItem(record));
}

export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return rangeUnits().filter((unit) => unit.group === group);
}
