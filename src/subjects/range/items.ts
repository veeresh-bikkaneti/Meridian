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
      "prompt": "A pasture was never plowed. Grasses cover most of it, shrubs a smaller share, and the manager treats it as a natural ecosystem. The next field is plowed and planted to wheat every year. Which label fits the unplowed pasture?",
      "choices": [
        "A yearly crop, because people make decisions on both fields",
        "Only shrubland, because any shrub blocks the rangeland label",
        "Rangeland, because native plants are managed as a natural ecosystem",
        "Only grassland, because a few shrubs cancel the grasses"
      ],
      "correct": "Rangeland, because native plants are managed as a natural ecosystem",
      "derivation": "Rangeland keeps native grasses, forbs, or shrubs and is managed as a natural ecosystem. A field plowed and planted every year is a different kind of land."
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
    "contentHash": "54262e1278441bcf868f6b7afa44d6e1bcdbadd6afdd7b9d464a46dfb5d1aa8f"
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
      "prompt": "A dry year leaves the grass shorter, and the herd stays the same size. The plan records cattle weight and skips the plants and the soil. Which missing link should the plan add?",
      "choices": [
        "A second weighing of the same cattle and nothing else",
        "The plants, the soil cover, and the weather, together with the herd",
        "A note that animals are the only part of a prairie",
        "A decision to ignore the shorter grass"
      ],
      "correct": "The plants, the soil cover, and the weather, together with the herd",
      "derivation": "Animals are one link. Plants, soil, and weather still belong in the same picture."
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
    "contentHash": "1e6f49f82339fe2fd30ad77ad1e94809f85b1ab0c9b9c023afeaff058165abc1"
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
      "prompt": "The manager wants more animals this season and also wants grass left for next spring. Which plan weighs both wants?",
      "choices": [
        "Graze the last of the plants now and start next spring from bare soil",
        "Leave enough plants standing so the land can feed animals again later",
        "Add animals until no grass remains, then hope the weather repairs it",
        "Mow the leftover grass so it cannot be grazed later"
      ],
      "correct": "Leave enough plants standing so the land can feed animals again later",
      "derivation": "This season's animals and next season's plants are linked. Leaving plants standing is the trade that keeps both."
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
    "contentHash": "9994d0d55f35a904292ff6eadb34e47cdb0a362ad75ec58676bc85c4746841ab"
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
      "prompt": "Hill A is mostly grasses. Hill B is mostly shrubs. Neither hill is plowed, and both are managed as natural ecosystems. Which label can both hills share?",
      "choices": [
        "Yearly cropland, because both hills grow plants",
        "Shrubland only, because a grassland cannot be rangeland",
        "Rangeland, because each one keeps native plants as a natural ecosystem",
        "Grassland only, because a shrubland cannot be rangeland"
      ],
      "correct": "Rangeland, because each one keeps native plants as a natural ecosystem",
      "derivation": "A grassland and a shrubland can both be rangeland when native plants are managed as a natural ecosystem."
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
    "contentHash": "d4e74d0699dbe9a2f28078ba6669550e5d0e7fda277b96fb13f915db143dd1be"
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
      "prompt": "You compare two plants. One has long narrow leaves and no wood. The other has a wide flat leaf. Which label fits the narrow-leaved plant?",
      "choices": [
        "Forb, because every green leaf is a forb",
        "Shrub, because a narrow leaf means the stem is wood",
        "Grass, because the leaf is long and narrow and there is no wood",
        "Forb, because a wide leaf and a narrow leaf are the same shape"
      ],
      "correct": "Grass, because the leaf is long and narrow and there is no wood",
      "derivation": "A grass usually has a long narrow leaf and is not woody. A wide leaf points to a forb."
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
    "contentHash": "a8b3e6c5404c2c69035b218112c48eeefccfdf6323ed45248a53db87559cf1ad"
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
      "prompt": "One plant is knee high with several woody stems from one base. The plant beside it has a soft green stem and no wood. Which label fits the woody plant?",
      "choices": [
        "Shrub, because several woody stems share one low base",
        "Grass, because any short plant is a grass",
        "Forb, because a brown stem means a broad leaf",
        "Grass, because wood and a narrow leaf are the same clue"
      ],
      "correct": "Shrub, because several woody stems share one low base",
      "derivation": "A shrub is a woody plant with several stems, shorter than a tree. A soft green stem is not that clue."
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
    "contentHash": "89dce7a633c8ba187dc9047c1c6ded31443b706b0ef9a40d7c924cec30252555"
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
      "prompt": "A planting needs the tall native grass. One plant is waist high and grows as a bunch. Another is much taller and its seed head splits three ways. A third has one wide leaf and a flower. Which plant is big bluestem?",
      "choices": [
        "The wide-leaved plant with one flower",
        "The waist-high bunch",
        "The much taller plant whose seed head has three parts",
        "The wide leaf counted together with the bunch"
      ],
      "correct": "The much taller plant whose seed head has three parts",
      "derivation": "Big bluestem is the tall native grass with the three-part seed head. The bunch form is little bluestem, and the wide leaf is a forb."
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
    "contentHash": "c7fa00aa8bf049baa02620f060db4f8f6465ba1e1e3a51263ea1fe713881facf"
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
      "prompt": "The mix has a waist-high bunchgrass and a taller grass whose seed head splits three ways. You need the bunch form the lesson calls little bluestem. Which plant do you mark?",
      "choices": [
        "The waist-high bunchgrass",
        "The taller three-part grass",
        "Both grasses, because height does not separate them",
        "The taller one, because three parts mean a bunch"
      ],
      "correct": "The waist-high bunchgrass",
      "derivation": "Little bluestem is the bunchgrass. Big bluestem is the taller three-part grass."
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
    "contentHash": "7ddd2d6d047bf8f8bb27cdfe63474b14a4ed813f39744884be720ea27829d552"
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
      "prompt": "Along one line you count bare soil at many steps, then you repeat the count after a wet month. Which clue are the two counts comparing?",
      "choices": [
        "How much of the ground the plants hide",
        "The color of the boots that walked the line",
        "Only the name of the nearest cloud",
        "Whether the gate latch is new"
      ],
      "correct": "How much of the ground the plants hide",
      "derivation": "Plant cover is how much of the ground the plants hide. Repeating the line compares that cover, not gear or the sky."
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
    "contentHash": "797a5edcc39842003391c2ce419016fe161c4e3c4f004df2ffdbe501f359a07b"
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
      "prompt": "After one hard rain, compare a site with thick cover and little washing to a bare site with tiny rills. What should you conclude?",
      "choices": [
        "Both sites shed water in exactly the same way",
        "Rain never reaches soil that has plants on it",
        "Rills mean the bare site has no soil left to manage",
        "Cover and site change how the rain moves, and the bare site lost more soil"
      ],
      "correct": "Cover and site change how the rain moves, and the bare site lost more soil",
      "derivation": "Plant cover helps a site catch rain. A bare site can wash, so the two sites are not answering the storm the same way."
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
    "contentHash": "b42c0c56e151fb276e89d6afe5ef58cab8d5420d95888c44f9a15766771d1c8f"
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
      "prompt": "A team wants both more grazing and a site that still holds its soil and its plants. Which plan weighs those wants?",
      "choices": [
        "Remove the plants so the soil is easy to see",
        "Keep soil, plants, and water working, and fit the grazing to that",
        "Treat soil as outside the health of the site",
        "Graze harder, because water is never part of health"
      ],
      "correct": "Keep soil, plants, and water working, and fit the grazing to that",
      "derivation": "Rangeland health is soil, plants, and water still working. A grazing plan has to leave that possible."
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
    "contentHash": "1656caaa6dd43a418c2d35af0b1ad4dc1f654c8ee770d9a57a6af51e92aa1e61"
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
      "prompt": "A manager copies a stocking number from a greener site and does not check this site's soil or plants. Which risk fits?",
      "choices": [
        "No risk, because every site must share one stocking number",
        "No risk, because soil cannot change a plan",
        "This ecological site may not grow the same plants or answer management the same way",
        "No risk, because plants are the same on all land"
      ],
      "correct": "This ecological site may not grow the same plants or answer management the same way",
      "derivation": "An ecological site has its own soil and its own plant potential. A number from another site can miss both."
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
    "contentHash": "ccc43281ac8ef906d2844524a25bc5e59b77c65f4c46e52f6d935977a956b888"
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
      "prompt": "A patch is eaten short and the herd is still standing on it day after day, with no rest planned. Which field clue is that?",
      "choices": [
        "A completed rest, because the animals are present",
        "A rest rotation, because the patch is short",
        "Repeated grazing without a rest",
        "Recovery already finished, because the leaves are short"
      ],
      "correct": "Repeated grazing without a rest",
      "derivation": "Grazing is animals eating the plants. Rest means a time with no grazing. Staying on a short patch is grazing without that rest."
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
    "contentHash": "54819337ab3cbea0a21ef890a1df6eecdd3903f578add7995270a391b06ccd16"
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
      "prompt": "Two paddocks were grazed the same week. Compare the one rested in a wet spring with the one grazed again during a dry spell. Which caution fits?",
      "choices": [
        "Both paddocks recover on the same day no matter the weather",
        "Rain cannot change how fast grass returns",
        "Rest always finishes overnight, even in a dry spell",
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
    "contentHash": "21fe66d7da73866865f646d51a589e6224c2565c7a60c75671ed4f8f08c24963"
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
      "prompt": "The plan wants forage next season, not only a short pasture today. Which tradeoff fits?",
      "choices": [
        "Keep animals on the same plants until nothing green is left",
        "Give the patch a rest so leaves and roots can recover",
        "Scrape the soil away to make the roots easier to see",
        "Skip the rest because the season cannot change regrowth"
      ],
      "correct": "Give the patch a rest so leaves and roots can recover",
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
    "contentHash": "6b4d7e344946232084f07b7b9078b2edd7b4be84a49f3732411e9a72f652fa92"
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
      "prompt": "Three paddocks share one herd. The herd uses one, then another, and the unused ones are rested. A neighbor's herd stays in a single pasture all season. Which plan includes a rest?",
      "choices": [
        "Both plans, because every herd rests the plants by standing on them",
        "Only the single pasture, because staying put is a rest",
        "The three-paddock plan, because each paddock is grazed and then left",
        "Neither plan, because a paddock cannot be rested"
      ],
      "correct": "The three-paddock plan, because each paddock is grazed and then left",
      "derivation": "Rotational grazing moves animals so each paddock is grazed and then rested. One pasture all season does not give that rest."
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
    "contentHash": "56de29232b984557019837719d9c2b5b4d1443d5184dbfd4841ed94b30ddafec"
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
        "Demand is double the available amount",
        "Demand is under the available amount, so the applied stocking is below what this example can offer",
        "The two numbers cannot be compared",
        "Available forage is zero"
      ],
      "correct": "Demand is under the available amount, so the applied stocking is below what this example can offer",
      "derivation": "Compare demand with available. 30 is under 60. Stocking rate is what you apply. The available amount is the offer in this example, not a promise for every year."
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
    "contentHash": "ec228bc4a5a03c565b933eae285b76abdef05b948e678da7b62026160a602fc6"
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
      "prompt": "Next year is dry and the same acres grow less forage, but the manager keeps last year's animal numbers for the same months. Which risk fits the lesson?",
      "choices": [
        "Dry weather always grows more forage",
        "Carrying capacity cannot change",
        "The stocking rate may now be above the land's carrying capacity",
        "Animal numbers are unrelated to forage"
      ],
      "correct": "The stocking rate may now be above the land's carrying capacity",
      "derivation": "Carrying capacity depends on the forage the site can sustain. Less forage can lower it. Keeping the old stocking rate can put demand over the new offer."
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
    "contentHash": "3ad2441baf98d27b3a8e91c09bd10960b2d32854d5597d654f946a3070c2541f"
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
        "On the intact prairie, because thick cover leaves the most open soil",
        "On both places equally, because cover never matters",
        "On the bare ground, where the disturbance left room",
        "On the intact prairie, because bare soil resists a new plant"
      ],
      "correct": "On the bare ground, where the disturbance left room",
      "derivation": "Disturbance opens soil. An introduced plant finds room there more easily than in intact cover."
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
    "contentHash": "9e697b93bb21143cdeb672270c6386aa4e22f12f8a1a3cbfc61f1151a5992b13"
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
      "prompt": "Early checking finds a small patch of an introduced plant, with native grass still around it. Which next step matches the lesson?",
      "choices": [
        "Wait until the native plants are gone, then start",
        "Open more bare ground so the patch is easier to see",
        "Leave the patch, because every site is already finished",
        "Act while the native plants can still be helped"
      ],
      "correct": "Act while the native plants can still be helped",
      "derivation": "Restoration is the early help. A small patch is the time to care for the native plants, not after the grass is gone."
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
    "contentHash": "40933b8724f05a733b889dbb2c04d3dffa29ef738bd8b482275d065545594b88"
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
        "Both sites must end up identical",
        "The two sites can follow different paths, and cover changes the odds",
        "Cover never changes whether a new plant spreads",
        "Early care is useless on every site"
      ],
      "correct": "The two sites can follow different paths, and cover changes the odds",
      "derivation": "Succession is not one path for every site. Intact cover leaves less open soil than a scraped site."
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
    "contentHash": "c53aac632b67386c1f310525c0af885a40d3ed59e24066f1e71875685a1f7a89"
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
        "Open more bare ground and wait",
        "Replace the native grasses with a bare lot",
        "Catch the new plant early and help the native cover return",
        "Assume every acre will come to match the damaged one"
      ],
      "correct": "Catch the new plant early and help the native cover return",
      "derivation": "Bare ground gave the new plant room. Early care aims at native cover instead of more open soil."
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
    "contentHash": "321aab86aa27b9abe81d7e892d996e121844bec658f3d63f369d00634e760df5"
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
        "Bank plants do not matter to the water",
        "A bare bank is the health goal for a stream",
        "The plants that protect the bank and the water are being lost",
        "A creek has no bank to watch"
      ],
      "correct": "The plants that protect the bank and the water are being lost",
      "derivation": "Riparian land is the stream side, where plants and water work together. Losing those plants is the concern."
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
    "contentHash": "fcecf3b34ac2183258298474b609d9b4127661b007a4d7dca82b551b8ca46339"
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
        "Removing the bank plants to see the soil",
        "Grazing the same bank every day with no rest",
        "Cutting the upland grass to the soil before the rest",
        "The plants left standing, which give animals cover"
      ],
      "correct": "The plants left standing, which give animals cover",
      "derivation": "The lesson treats standing plants as cover for animals, on the upland and along the bank."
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
    "contentHash": "23af9393f3785e794a6dbf5eb77812f89779ccb72878b43ef7cc73d832d85044"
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
        "Add animals and graze the bank harder",
        "Rest a paddock, lower the herd to the smaller forage, and let the bank plants recover",
        "Keep last year's herd and stop looking at the bank",
        "Graze only the bank, because the upland no longer counts"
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
    "contentHash": "74ece68730cb224f7dc8149cd7a455149c4a245f548fd048bc5f29c5865a67fb"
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
        "Never look again, because one good year fixes the trend",
        "Remove the bank plants to help the creek",
        "Keep the normal-year stocking, keep watching the bank, and reduce animals or months if forage falls",
        "Double the herd while the rain is still unknown"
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
    "contentHash": "0adff275c529498d93ac4f5eb4ae6800e52fef9ef559ed2202aafd9f5e4b1d74"
  }
]);

export function rangeUnits(): UnitItem[] {
  return RANGE_RECORDS.map((record) => toUnitItem(record));
}

export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return rangeUnits().filter((unit) => unit.group === group);
}
