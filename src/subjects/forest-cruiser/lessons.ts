/** Forest teach-first lessons on schema v1. Film field absent:
 * no true-motion film exists yet (see EDUCATOR-PACKET.md Open list);
 * scripts and storyboards live in prose.ts. Dark: station released false. */
import type { Lesson } from "../kit/lesson-schema.ts";
export const FOREST_LESSONS: Lesson[] = [
 {
  "id": "forest-lesson-meet-the-forest",
  "station": "forest",
  "topicId": "forest:meet-the-forest",
  "title": "Meet the Forest",
  "covers": [
   "tree-parts",
   "forest-layers",
   "sunlight-water",
   "habitat"
  ],
  "vocabulary": [
   {
    "conceptId": "forest-layers",
    "term": "canopy",
    "plainMeaning": "the leafy treetops that catch sunlight"
   },
   {
    "conceptId": "habitat",
    "term": "habitat",
    "plainMeaning": "the place where a living thing finds food, water and shelter"
   },
   {
    "conceptId": "tree-parts",
    "term": "roots",
    "plainMeaning": "the underground parts that take in water"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: a bird nesting in the treetops uses the canopy layer for shelter.",
   "tryWithHints": "Try it: where would a mushroom most likely grow \u2014 bright treetops or the damp forest floor? Hint: think about shade and moisture."
  },
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED"
 },
 {
  "id": "forest-lesson-trunk-diameter",
  "station": "forest",
  "topicId": "forest:trunk-diameter",
  "title": "Trunk Diameter",
  "covers": [
   "circumference-diameter",
   "dbh-height",
   "biltmore-stick",
   "tape-reading"
  ],
  "vocabulary": [
   {
    "conceptId": "circumference-diameter",
    "term": "diameter",
    "plainMeaning": "the straight distance across a circle through its center"
   },
   {
    "conceptId": "dbh-height",
    "term": "diameter at breast height",
    "plainMeaning": "trunk width measured 4.5 feet above the ground"
   },
   {
    "conceptId": "biltmore-stick",
    "term": "Biltmore stick",
    "plainMeaning": "a marked stick that estimates diameter by sighting"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: a tape around a trunk reads 31.4 inches around, so the diameter is 31.4 divided by 3.14, which is 10 inches.",
   "tryWithHints": "Try it: a trunk measures 62.8 inches around. About how wide is it across? Hint: divide by 3.14."
  },
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED"
 },
 {
  "id": "forest-lesson-tree-height",
  "station": "forest",
  "topicId": "forest:tree-height",
  "title": "Tree Height",
  "covers": [
   "similar-triangles",
   "clinometer-angle",
   "percent-slope",
   "slope-height"
  ],
  "vocabulary": [
   {
    "conceptId": "clinometer-angle",
    "term": "clinometer",
    "plainMeaning": "a tool that measures the angle to the treetop"
   },
   {
    "conceptId": "percent-slope",
    "term": "percent slope",
    "plainMeaning": "rise compared with horizontal distance, as a percent"
   },
   {
    "conceptId": "similar-triangles",
    "term": "similar triangles",
    "plainMeaning": "triangles with the same angles and proportional sides"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: on level ground, 50 feet away, a 45 degree sighting and 5-foot eye height give 50 plus 5, which is 55 feet.",
   "tryWithHints": "Try it: on level ground you stand 40 feet away, sight 45 degrees, eyes at 5 feet. How tall? Hint: distance plus eye height."
  },
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED"
 },
 {
  "id": "forest-lesson-succession",
  "station": "forest",
  "topicId": "forest:succession",
  "title": "Forest Succession",
  "covers": [
   "disturbance",
   "succession-stages",
   "primary-secondary",
   "site-paths"
  ],
  "vocabulary": [
   {
    "conceptId": "disturbance",
    "term": "disturbance",
    "plainMeaning": "an event like fire or wind that changes a forest"
   },
   {
    "conceptId": "succession-stages",
    "term": "succession",
    "plainMeaning": "the gradual change of plants in a place over time"
   },
   {
    "conceptId": "primary-secondary",
    "term": "secondary succession",
    "plainMeaning": "regrowth where soil already exists"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: after a windstorm knocks trees down but soil remains, regrowth is secondary succession.",
   "tryWithHints": "Try it: bare rock with no soil is slowly covered by lichens. Primary or secondary? Hint: is there soil?"
  },
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED"
 },
 {
  "id": "forest-lesson-spacing-and-plots",
  "station": "forest",
  "topicId": "forest:spacing-and-plots",
  "title": "Spacing and Plots",
  "covers": [
   "row-spacing",
   "sample-plots",
   "trees-per-acre",
   "plot-expansion"
  ],
  "vocabulary": [
   {
    "conceptId": "sample-plots",
    "term": "sample plot",
    "plainMeaning": "a small measured area used to estimate a larger area"
   },
   {
    "conceptId": "trees-per-acre",
    "term": "trees per acre",
    "plainMeaning": "how many trees grow in one acre"
   },
   {
    "conceptId": "plot-expansion",
    "term": "expansion factor",
    "plainMeaning": "the number a plot count is multiplied by to estimate per acre"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: 12 trees counted on a tenth-acre plot expand to about 120 trees per acre.",
   "tryWithHints": "Try it: 9 trees on a tenth-acre plot estimate how many per acre? Hint: multiply by 10."
  },
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED"
 },
 {
  "id": "forest-lesson-basal-area-and-volume",
  "station": "forest",
  "topicId": "forest:basal-area-and-volume",
  "title": "Basal Area and Volume",
  "covers": [
   "basal-area",
   "per-acre-basal",
   "log-volume",
   "log-rule"
  ],
  "vocabulary": [
   {
    "conceptId": "basal-area",
    "term": "basal area",
    "plainMeaning": "the cross-section area of a trunk at breast height"
   },
   {
    "conceptId": "log-volume",
    "term": "board foot",
    "plainMeaning": "a unit of lumber volume, 12 by 12 by 1 inches"
   },
   {
    "conceptId": "log-rule",
    "term": "log rule",
    "plainMeaning": "a formula estimating board feet in a log"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: a 10-inch diameter trunk has basal area about 0.005454 times 100, about 0.55 square feet.",
   "tryWithHints": "Try it: about how much basal area does a 20-inch trunk have? Hint: 0.005454 times 400."
  },
  "source": {
   "agency": "USDA Forest Service",
   "title": "Forest Service handbook basal area guidance",
   "url": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf"
  },
  "educatorVerdict": "VERIFIED"
 },
 {
  "id": "forest-lesson-fire-and-stewardship",
  "station": "forest",
  "topicId": "forest:fire-and-stewardship",
  "title": "Fire and Stewardship",
  "covers": [
   "prescribed-fire",
   "canopy-light",
   "regrowth",
   "management-decision"
  ],
  "vocabulary": [
   {
    "conceptId": "prescribed-fire",
    "term": "prescribed fire",
    "plainMeaning": "a planned, controlled fire set by trained crews"
   },
   {
    "conceptId": "canopy-light",
    "term": "canopy opening",
    "plainMeaning": "a gap where sunlight reaches the forest floor"
   },
   {
    "conceptId": "management-decision",
    "term": "stewardship",
    "plainMeaning": "caring for a forest for the future"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: a stand with heavy surface fuel and sun-loving seedlings may benefit from a planned low prescribed fire by a trained crew.",
   "tryWithHints": "Try it: who should set a prescribed fire? Hint: think training, plan and weather checks."
  },
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED"
 }
];
export const FOREST_TOPIC_ORDER = [
 "forest:meet-the-forest",
 "forest:trunk-diameter",
 "forest:tree-height",
 "forest:succession",
 "forest:spacing-and-plots",
 "forest:basal-area-and-volume",
 "forest:fire-and-stewardship"
] as const;
