/**
 * Range lessons, schema v1. Story text lives in stories.ts
 * because LessonSchema has no story field.
 */
import type { Lesson } from "../kit/lesson-schema.ts";

function asLessons(rows: Lesson[]): Lesson[] {
  return rows;
}

export const RANGE_LESSONS: Lesson[] = asLessons([
  {
    "id": "range-lesson-rangeland-basics",
    "station": "range",
    "topicId": "range:rangeland-basics",
    "title": "What a rangeland is",
    "covers": [
      "rangeland",
      "grassland",
      "shrubland",
      "prairie-links"
    ],
    "vocabulary": [
      {
        "conceptId": "rangeland",
        "term": "Rangeland",
        "plainMeaning": "Land where native grasses, forbs, or shrubs are managed as a natural ecosystem."
      },
      {
        "conceptId": "grassland",
        "term": "Grassland",
        "plainMeaning": "Land where grasses are the plants you see the most."
      },
      {
        "conceptId": "shrubland",
        "term": "Shrubland",
        "plainMeaning": "Land where shrubs, not trees or only grass, cover most of the ground."
      }
    ],
    "guidedPractice": {
      "workedExample": "Pip points to a native prairie that nobody plows, full of grasses and a few shrubs. Reed says that matches rangeland. The wheat field next door is planted and plowed every year, so Pip does not call that one a rangeland.",
      "tryWithHints": "Your turn: a sunny slope of native grasses, managed as a natural ecosystem. Is it closer to a rangeland or to a paved lot? Hint: look for native grasses, forbs, or shrubs, not pavement."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland",
      "url": "https://rangelandsgateway.org/taxonomy/term/24779"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "range-lesson-plant-identification",
    "station": "range",
    "topicId": "range:plant-identification",
    "title": "Grasses, forbs, and shrubs",
    "covers": [
      "grass",
      "forb",
      "shrub",
      "big-bluestem",
      "little-bluestem"
    ],
    "vocabulary": [
      {
        "conceptId": "grass",
        "term": "Grass",
        "plainMeaning": "A plant in the grass family, usually with a long narrow leaf."
      },
      {
        "conceptId": "forb",
        "term": "Forb",
        "plainMeaning": "A broad-leaved herb that is not a grass, sedge, or rush."
      },
      {
        "conceptId": "shrub",
        "term": "Shrub",
        "plainMeaning": "A woody plant with several stems, shorter than a tree."
      }
    ],
    "guidedPractice": {
      "workedExample": "Reed hands Pip a plant with a wide soft leaf and no wood. Pip says forb, because a grass would have a long narrow leaf and a shrub would have woody stems.",
      "tryWithHints": "Your turn: a tall grass with a seed head in three parts. Is it closer to big bluestem or to a forb? Hint: use the three-part head and the height."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: grass",
      "url": "https://rangelandsgateway.org/taxonomy/term/24498"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "range-lesson-ecological-sites",
    "station": "range",
    "topicId": "range:ecological-sites",
    "title": "Sites, cover, and health",
    "covers": [
      "ecological-site",
      "plant-cover",
      "rain-capture",
      "rangeland-health"
    ],
    "vocabulary": [
      {
        "conceptId": "ecological-site",
        "term": "Ecological site",
        "plainMeaning": "A kind of land with its own soil and its own plant potential."
      },
      {
        "conceptId": "plant-cover",
        "term": "Plant cover",
        "plainMeaning": "How much of the ground the plants hide."
      },
      {
        "conceptId": "rangeland-health",
        "term": "Rangeland health",
        "plainMeaning": "Whether soil, plants, and water are still working on that site."
      }
    ],
    "guidedPractice": {
      "workedExample": "Reed shows a thick grass cover next to a bare patch. Pip says the covered site is in a better place to catch rain and keep soil. Reed agrees and reminds Pip that the two hills may be different ecological sites.",
      "tryWithHints": "Your turn: thin soil, few plants, little rills after rain. Is that a health clue or a hat-color test? Hint: health includes soil, plants, and water."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rangeland health",
      "url": "https://rangelandsgateway.org/taxonomy/term/24780"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "range-lesson-grazing-and-recovery",
    "station": "range",
    "topicId": "range:grazing-and-recovery",
    "title": "Grazing, rest, and recovery",
    "covers": [
      "grazing",
      "rest",
      "rotational-grazing",
      "root-recovery"
    ],
    "vocabulary": [
      {
        "conceptId": "grazing",
        "term": "Grazing",
        "plainMeaning": "Animals eating the plants on the land."
      },
      {
        "conceptId": "rest",
        "term": "Rest",
        "plainMeaning": "Leaving a piece of land ungrazed for a set time."
      },
      {
        "conceptId": "rotational-grazing",
        "term": "Rotational grazing",
        "plainMeaning": "Moving animals among paddocks so each paddock is grazed and then rested."
      }
    ],
    "guidedPractice": {
      "workedExample": "Pip's herd grazes the north paddock for a short time, then moves south. The north paddock is rested. Reed says that is rotational grazing, and the regrowth still depends on rain and the season.",
      "tryWithHints": "Your turn: the herd has not left one pasture all summer. Has that pasture had a rest? Hint: rest means a time with no grazing."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: rest",
      "url": "https://rangelandsgateway.org/taxonomy/term/24799"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "range-lesson-stocking-and-measurement",
    "station": "range",
    "topicId": "range:stocking-and-measurement",
    "title": "Forage, AUM, and stocking",
    "covers": [
      "forage-production",
      "animal-unit",
      "aum",
      "stocking-rate",
      "carrying-capacity",
      "utilization"
    ],
    "vocabulary": [
      {
        "conceptId": "animal-unit",
        "term": "Animal unit",
        "plainMeaning": "About one 1,000 pound cow, with or without a young calf, or the equivalent."
      },
      {
        "conceptId": "stocking-rate",
        "term": "Stocking rate",
        "plainMeaning": "The animals actually placed on an area for a stated time."
      },
      {
        "conceptId": "carrying-capacity",
        "term": "Carrying capacity",
        "plainMeaning": "The stocking the land can sustain and still meet the plan for the site."
      }
    ],
    "guidedPractice": {
      "workedExample": "100 acres times 1,200 pounds is 120,000 pounds. At a stated 40 percent harvest, 48,000 pounds are usable. At a stated 800 pounds per animal unit month, 60 animal unit months are available. Ten animals times 1.0 times 3 months is 30 animal unit months of demand, which is under 60. If 400 pounds of 1,000 are removed, utilization is 40 percent.",
      "tryWithHints": "Your turn: 10 acres times 1,000 pounds an acre. How many pounds in all? Hint: multiply acres by pounds per acre. Do not round in the middle."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary of terms used in range management",
      "url": "https://rangelandsgateway.org/glossary"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "range-lesson-invasives-and-succession",
    "station": "range",
    "topicId": "range:invasives-and-succession",
    "title": "Disturbance and new plants",
    "covers": [
      "succession",
      "disturbance",
      "introduced-plant",
      "restoration"
    ],
    "vocabulary": [
      {
        "conceptId": "succession",
        "term": "Succession",
        "plainMeaning": "The way a plant community changes over time after a disturbance."
      },
      {
        "conceptId": "disturbance",
        "term": "Disturbance",
        "plainMeaning": "An event that opens or damages the plant cover."
      },
      {
        "conceptId": "introduced-plant",
        "term": "Introduced plant",
        "plainMeaning": "A species that was not part of the original plants of that place."
      }
    ],
    "guidedPractice": {
      "workedExample": "A flood scrapes a bend and leaves bare soil. An introduced plant shows up there, while the unscraped prairie next to it stays thick. Pip says the bare bend was the easier start, and Reed says that is one path, not a rule for every bend.",
      "tryWithHints": "Your turn: a tiny new patch and lots of native grass around it. What fits the lesson better, early care or waiting until the grass is gone? Hint: restoration is the early help."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Glossary: introduced species",
      "url": "https://rangelandsgateway.org/taxonomy/term/24591"
    },
    "educatorVerdict": "UNVERIFIED"
  },
  {
    "id": "range-lesson-adaptive-stewardship",
    "station": "range",
    "topicId": "range:adaptive-stewardship",
    "title": "Watch, drought, and a plan",
    "covers": [
      "monitoring",
      "drought-plan",
      "riparian",
      "wildlife-cover",
      "capstone-plan"
    ],
    "vocabulary": [
      {
        "conceptId": "monitoring",
        "term": "Monitoring",
        "plainMeaning": "Looking at the same place again to see the trend."
      },
      {
        "conceptId": "drought-plan",
        "term": "Drought plan",
        "plainMeaning": "A change in animals or time on the land when a dry year grows less forage."
      },
      {
        "conceptId": "riparian",
        "term": "Riparian",
        "plainMeaning": "The land along a stream, where plants and water work together."
      }
    ],
    "guidedPractice": {
      "workedExample": "In a normal practice year the demand is 30 animal unit months and the offer is 60, and the creek bank is still covered. Pip keeps that stocking, sketches the bank to monitor it, and writes a drought note: if forage falls, reduce animals or months.",
      "tryWithHints": "Your turn: the bank sketch shows more bare soil than last time. Do you ignore it or treat it as a trend? Hint: monitoring is the repeat look."
    },
    "source": {
      "agency": "Society for Range Management",
      "title": "Riparian health: hydrologic function and soil stability",
      "url": "https://rangelandsgateway.org/topics/rangeland-ecology/riparian-areas/riparian-health"
    },
    "educatorVerdict": "UNVERIFIED"
  }
]);

export function lessonForTopic(topicId: string): Lesson | null {
  return RANGE_LESSONS.find((lesson) => lesson.topicId === topicId) ?? null;
}
