/**
 * Wildlife lessons — one teach-first lesson per topic, frozen
 * LessonSchema shape. Film/narration paths live in media.ts
 * (7 of 7 clips present, narration 7 of 7); the lesson
 * record itself carries no film descriptor.
 * educatorVerdict stays UNVERIFIED under the owner beta waiver
 * until a human educator signs (EDUCATOR-PACKET.md).
 */
import type { Lesson } from "../kit/lesson-schema.ts";

export const WILDLIFE_LESSONS: Lesson[] = [
  {
    "id": "wildlife-lesson-habitat",
    "station": "wildlife",
    "topicId": "wildlife:habitat",
    "title": "Habitat: Food, Water, Shelter and Space",
    "covers": ["habitat-needs", "food", "water", "shelter-cover", "space", "home-range", "territory", "edge", "habitat-vs-home", "arrangement"],
    "vocabulary": [
      {
        "conceptId": "habitat-needs",
        "term": "habitat",
        "plainMeaning": "the place that gives an animal food, water, shelter and space"
      },
      {
        "conceptId": "shelter-cover",
        "term": "shelter (cover)",
        "plainMeaning": "a safe place to hide, rest and raise young"
      },
      {
        "conceptId": "edge",
        "term": "edge",
        "plainMeaning": "where two kinds of habitat meet, like field and forest"
      }
    ],
    "guidedPractice": {
      "workedExample": "Think of a pond frog. It eats insects (food), lives in and near pond water (water), hides among reeds (shelter), and needs room to hop and hunt (space). All four needs are met in one place: that is its habitat.",
      "tryWithHints": "Picture a rabbit in a meadow with brush piles and a creek nearby. Name its food, water, shelter and space. Hint: grass is food; brush is shelter. Try before you peek at the choices in the puzzles."
    },
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "What We Do — Stone Lakes National Wildlife Refuge",
      "url": "https://www.fws.gov/locations/stone-lakes-national-wildlife-refuge/what-we-do"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "wildlife-lesson-signs",
    "station": "wildlife",
    "topicId": "wildlife:signs",
    "title": "Reading Sign: Tracks, Scat and Marks",
    "covers": ["tracks", "scat-pellets", "rubs-scrapes", "feeding-sign", "beds", "safe-observing", "sign-vs-sighting", "trails"],
    "vocabulary": [
      {
        "conceptId": "tracks",
        "term": "track",
        "plainMeaning": "a footprint an animal leaves in mud, dust or snow"
      },
      {
        "conceptId": "scat-pellets",
        "term": "scat",
        "plainMeaning": "animal droppings; pellets are small round droppings"
      },
      {
        "conceptId": "rubs-scrapes",
        "term": "rub and scrape",
        "plainMeaning": "marks a deer makes by rubbing antlers and pawing earth"
      }
    ],
    "guidedPractice": {
      "workedExample": "Mud by a stream holds a print like a tiny hand with five long toes. Five toes plus a hand shape points to a raccoon. Notice we read the clue, not the animal itself — that is sign.",
      "tryWithHints": "On a trail you see small round pellets and a sapling with bark rubbed off. Which animal left both? Hint: think of a deer standing, feeding and marking. Decide before the puzzles."
    },
    "source": {
      "agency": "Missouri Department of Conservation",
      "title": "Raccoon (field guide)",
      "url": "https://mdc.mo.gov/discover-nature/field-guide/raccoon"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "wildlife-lesson-id",
    "station": "wildlife",
    "topicId": "wildlife:id",
    "title": "Naming Wildlife: Keys, Skulls and Adaptations",
    "covers": ["field-marks", "dichotomous-key", "skull-teeth", "adaptations", "camouflage", "nocturnal", "track-families", "beaks-feet"],
    "vocabulary": [
      {
        "conceptId": "dichotomous-key",
        "term": "dichotomous key",
        "plainMeaning": "a tool of paired choices that leads to a name"
      },
      {
        "conceptId": "adaptations",
        "term": "adaptation",
        "plainMeaning": "a body feature or behaviour that helps survival"
      },
      {
        "conceptId": "field-marks",
        "term": "field marks",
        "plainMeaning": "visible features used to identify a species"
      }
    ],
    "guidedPractice": {
      "workedExample": "A skull with flat, ridged back teeth and no fangs ground up plants. Teeth are tools: flat molars crush, sharp fangs and shearing teeth slice meat. The skull tells the diet.",
      "tryWithHints": "A four-toed print shows claw marks in dust. Dog family or cat family? Hint: one family walks with claws out. Choose, then check in the puzzles."
    },
    "source": {
      "agency": "Missouri Department of Conservation",
      "title": "Mountain Lion Signs",
      "url": "https://mdc.mo.gov/wildlife/report-wildlife-sightings/mountain-lion-reports/mountain-lion-signs"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "wildlife-lesson-food-webs",
    "station": "wildlife",
    "topicId": "wildlife:food-webs",
    "title": "Food Webs: Who Eats Whom",
    "covers": ["producers", "consumers", "decomposers", "food-chain", "food-web", "energy-flow", "predator-prey", "trophic-cascade"],
    "vocabulary": [
      {
        "conceptId": "producers",
        "term": "producer",
        "plainMeaning": "a plant that makes food from sunlight"
      },
      {
        "conceptId": "consumers",
        "term": "consumer",
        "plainMeaning": "an animal that eats plants or other animals"
      },
      {
        "conceptId": "decomposers",
        "term": "decomposer",
        "plainMeaning": "a living thing that breaks down dead material"
      }
    ],
    "guidedPractice": {
      "workedExample": "Sunlight grows grass. A mouse eats grass seeds. An owl eats the mouse. Arrows point from food to eater — grass to mouse to owl — showing energy on the move.",
      "tryWithHints": "If the owls leave a meadow, what happens first to the mice? Hint: fewer hunters, more survivors. Answer before the puzzles."
    },
    "source": {
      "agency": "USGS",
      "title": "The Fragile Fringe — Glossary",
      "url": "https://www.usgs.gov/educational-resources/fragile-fringe-glossary"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "wildlife-lesson-populations",
    "station": "wildlife",
    "topicId": "wildlife:populations",
    "title": "Populations: Limits and Counting",
    "covers": ["population", "limiting-factors", "carrying-capacity", "surveys", "mark-recapture", "density", "seasonal-change"],
    "vocabulary": [
      {
        "conceptId": "population",
        "term": "population",
        "plainMeaning": "all the animals of one species in one area"
      },
      {
        "conceptId": "limiting-factors",
        "term": "limiting factor",
        "plainMeaning": "something that holds a population back, like winter food"
      },
      {
        "conceptId": "carrying-capacity",
        "term": "carrying capacity",
        "plainMeaning": "the number a habitat can support through hard times"
      }
    ],
    "guidedPractice": {
      "workedExample": "A deer herd grows while summers are kind. Then a hard winter arrives and winter food runs short. The herd had passed the number its habitat can carry through the hardest season — its carrying capacity.",
      "tryWithHints": "A pond holds many frogs in spring, fewer after a dry summer. Which limiting factor changed? Hint: think water. Decide before the puzzles."
    },
    "source": {
      "agency": "California Department of Fish and Game",
      "title": "Deer Book, part 2",
      "url": "https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=83536"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "wildlife-lesson-migration",
    "station": "wildlife",
    "topicId": "wildlife:migration",
    "title": "Migration, Corridors and Succession",
    "covers": ["migration", "flyways", "stopover", "fragmentation", "corridors", "succession"],
    "vocabulary": [
      {
        "conceptId": "migration",
        "term": "migration",
        "plainMeaning": "seasonal travel between breeding and wintering areas"
      },
      {
        "conceptId": "stopover",
        "term": "stopover habitat",
        "plainMeaning": "a resting and feeding place along a migration route"
      },
      {
        "conceptId": "corridors",
        "term": "corridor",
        "plainMeaning": "a connected strip of habitat animals travel through"
      }
    ],
    "guidedPractice": {
      "workedExample": "A warbler breeds in northern forest and winters far south. Between them lie stopover wetlands where it rests and refuels. Lose the stopovers, and the journey fails even if both ends remain.",
      "tryWithHints": "A road splits a wetland from the woods. What happens to frogs that must cross? Hint: think fragmentation. Answer before the puzzles."
    },
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "Migratory Bird Program Administrative Flyways",
      "url": "https://www.fws.gov/partner/migratory-bird-program-administrative-flyways?page=18"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "wildlife-lesson-management",
    "station": "wildlife",
    "topicId": "wildlife:management",
    "title": "Managing Wildlife: Inventory, Buffers and Monitoring",
    "covers": ["inventory", "riparian-buffers", "invasive-species", "endangered-threatened", "monitoring", "adaptive-management"],
    "vocabulary": [
      {
        "conceptId": "inventory",
        "term": "inventory",
        "plainMeaning": "a survey of what habitat and wildlife already exist"
      },
      {
        "conceptId": "invasive-species",
        "term": "invasive species",
        "plainMeaning": "a non-native species that thrives and causes harm"
      },
      {
        "conceptId": "monitoring",
        "term": "monitoring",
        "plainMeaning": "repeated checks over time to see if a plan works"
      }
    ],
    "guidedPractice": {
      "workedExample": "Before planting anything, walk the farm and map what exists: creek, brush, old field, wet corner. Inventory first — existing habitat decides what to protect, plant or change.",
      "tryWithHints": "A stream runs bare between two fields. What single change helps its wildlife most? Hint: think buffer. Decide before the puzzles."
    },
    "source": {
      "agency": "US Fish & Wildlife Service",
      "title": "Inventory and Monitoring Plan, Washita and Optima NWR",
      "url": "https://iris.fws.gov/APPS/ServCat/DownloadFile/53131"
    },
    "educatorVerdict": "UNVERIFIED"
  }
];

export const WILDLIFE_TOPIC_ORDER: readonly string[] =
  WILDLIFE_LESSONS.map((lesson) => lesson.topicId);

export function lessonForTopic(topicId: string): Lesson | null {
  return WILDLIFE_LESSONS.find((lesson) => lesson.topicId === topicId) ?? null;
}
