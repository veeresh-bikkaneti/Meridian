/**
 * Water lessons — schema v1 records plus teaching prose (separate
 * structure, lesson schema is strict). Teach-first: checklist,
 * vocabulary and guided practice before any quiz. Content stays
 * UNVERIFIED and dark; educator sign-off is waived for beta only
 * (packet), never marked human-verified. Film slots are honest
 * unavailable states until true-motion films land (film/SCRIPTS.md).
 */
import type { Lesson } from "../kit/lesson-schema.ts";
import { WATER_WATERSHED_RECORDS } from "./items.ts";

export type Tier = "beginner" | "explorer" | "field-ready" | "master";
export interface WaterLesson extends Lesson {
  topic: number;
  teach: string[];
  sources: string[];
  practice: string;
  filmSlug: string;
  released: false;
  vocabulary: { conceptId: string; term: string; plainMeaning: string; meaning: string }[];
}
export const WATER_LESSONS: WaterLesson[] = [
 {
  "id": "water-lesson-1",
  "station": "water",
  "topicId": "water:watersheds",
  "title": "Watersheds & hydrologic cycle",
  "covers": [
   "watershed",
   "outlet",
   "drainage-area",
   "evapotranspiration",
   "water-cycle-fluxes",
   "condensation",
   "phase-change",
   "nested-watersheds",
   "scale",
   "water-budget",
   "storage",
   "mass-balance",
   "antecedent-moisture",
   "saturation",
   "runoff",
   "infiltration",
   "sand-hills",
   "soil-texture",
   "outlet-dependence",
   "comparability",
   "methods"
  ],
  "vocabulary": [
   {
    "conceptId": "watershed",
    "term": "watershed",
    "plainMeaning": "land draining to one outlet",
    "meaning": "land draining to one outlet"
   },
   {
    "conceptId": "evapotranspiration",
    "term": "evapotranspiration",
    "plainMeaning": "evaporation plus plant water loss",
    "meaning": "evaporation plus plant water loss"
   },
   {
    "conceptId": "infiltration",
    "term": "infiltration",
    "plainMeaning": "water soaking into soil",
    "meaning": "water soaking into soil"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Trace a raindrop from a ridge to an outlet on a map, then balance a simple water budget with hints; feedback explains each step. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Trace a raindrop from a ridge to an outlet on a map, then balance a simple water budget with hints; feedback explains each step. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "USGS",
   "title": "watersheds and drainage basins",
   "url": "https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 1,
  "teach": [
   "Beginner: a watershed is all the land that drains to one chosen outlet, such as a creek gauge. Move the outlet and the watershed changes, so small watersheds nest inside larger ones, like a tributary valley inside the Platte River basin.",
   "Explorer: rain leaves land by evapotranspiration (evaporation plus plant transpiration), by streamflow, or into storage. A water budget balances those fluxes: what comes in must leave or be stored. Condensation is vapour turning back to liquid droplets.",
   "Field and master: soil that is already saturated sheds rain like a wet sponge, while dry sandy soil, as in the Sand Hills, soaks rain in. Comparing watershed areas only makes sense when the outlet is the same; note any outlet change before comparing reports."
  ],
  "sources": [
   "https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins",
   "https://www.usgs.gov/water-science-school/water-cycle"
  ],
  "practice": "Trace a raindrop from a ridge to an outlet on a map, then balance a simple water budget with hints; feedback explains each step. Revisitable mid-quiz without losing progress.",
  "filmSlug": "watershed-drop-journey",
  "released": false
 },
 {
  "id": "water-lesson-2",
  "station": "water",
  "topicId": "water:streams-wetlands",
  "title": "Streams, wetlands, groundwater",
  "covers": [
   "wetland-functions",
   "flood-storage",
   "base-flow",
   "groundwater-discharge",
   "water-table",
   "unconfined-aquifer",
   "saturated-zone",
   "confined-aquifer",
   "artesian-pressure",
   "rainwater-basin",
   "playa-like-wetlands",
   "migration-stopover",
   "riffle-pool",
   "habitat-diversity",
   "refugia",
   "embeddedness",
   "sedimentation",
   "substrate",
   "wetland-delineation",
   "hydric-soil",
   "hydrophytes",
   "stream-order"
  ],
  "vocabulary": [
   {
    "conceptId": "base-flow",
    "term": "base flow",
    "plainMeaning": "groundwater feeding a stream between rains",
    "meaning": "groundwater feeding a stream between rains"
   },
   {
    "conceptId": "hydric-soil",
    "term": "hydric soil",
    "plainMeaning": "soil formed under wet conditions",
    "meaning": "soil formed under wet conditions"
   },
   {
    "conceptId": "embeddedness",
    "term": "embeddedness",
    "plainMeaning": "stones buried by fine sediment",
    "meaning": "stones buried by fine sediment"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Sort field photos into wetland, riffle, pool and well scenes, then explain what each does for floodwater and base flow; feedback explains why. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Sort field photos into wetland, riffle, pool and well scenes, then explain what each does for floodwater and base flow; feedback explains why. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "EPA",
   "title": "why are wetlands important",
   "url": "https://www.epa.gov/wetlands/why-are-wetlands-important"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 2,
  "teach": [
   "Beginner: wetlands act as natural sponges, storing floodwater and releasing it slowly. Streams keep flowing between rains because groundwater discharges into them as base flow.",
   "Explorer: the water table is the top of the saturated zone in an unconfined aquifer. An aquifer squeezed between impermeable layers is confined, and its water rises in a well under pressure. Nebraska's Rainwater Basin holds shallow wetlands where migrating birds rest and feed.",
   "Field and master: riffles are shallow, fast and oxygenated over coarse beds; pools are deeper, slower refuges, and the sequence supports diverse life. Cobbles buried in silt (embeddedness) lose shelter space. A wetland site is recognised by wetland hydrology, hydric soils and hydrophytic vegetation together. Stream order counts how streams join: a headwater with no tributaries is order 1; when two streams of the same order join, the stream below is the next order; when different orders join, the stream keeps the higher order. So two order-1 streams make order 2, but an order-1 joining an order-2 stays order 2."
  ],
  "sources": [
   "https://www.epa.gov/wetlands/why-are-wetlands-important",
   "https://www.fws.gov/locations/rainwater-basin-wetland-management-district/about-us",
   "https://md.water.usgs.gov/groundwater/definitions.html"
  ],
  "practice": "Sort field photos into wetland, riffle, pool and well scenes, then explain what each does for floodwater and base flow; feedback explains why. Revisitable mid-quiz without losing progress.",
  "filmSlug": "streams-wetlands-groundwater",
  "released": false
 },
 {
  "id": "water-lesson-3",
  "station": "water",
  "topicId": "water:quality",
  "title": "Water quality & chemistry",
  "covers": [
   "do-solubility",
   "temperature",
   "ph",
   "alkaline",
   "aquatic-life-range",
   "nitrate-mcl",
   "drinking-water",
   "methemoglobinemia",
   "percent-saturation",
   "do",
   "temperature-correction",
   "turbidity",
   "background",
   "ntu",
   "diel-cycle",
   "photosynthesis",
   "respiration",
   "limiting-nutrient",
   "phosphorus",
   "eutrophication",
   "threshold-context",
   "dawn-minimum",
   "enrichment",
   "dissolved-oxygen",
   "hypoxia",
   "mcl"
  ],
  "vocabulary": [
   {
    "conceptId": "dissolved-oxygen",
    "term": "dissolved oxygen",
    "plainMeaning": "oxygen gas dissolved in water",
    "meaning": "oxygen gas dissolved in water"
   },
   {
    "conceptId": "mcl",
    "term": "MCL",
    "plainMeaning": "legal drinking-water limit",
    "meaning": "legal drinking-water limit"
   },
   {
    "conceptId": "eutrophication",
    "term": "eutrophication",
    "plainMeaning": "nutrient enrichment fuelling excess growth",
    "meaning": "nutrient enrichment fuelling excess growth"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Read probe cards for oxygen, pH and turbidity at dawn and afternoon, then judge each against its benchmark; feedback explains why. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Read probe cards for oxygen, pH and turbidity at dawn and afternoon, then judge each against its benchmark; feedback explains why. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "USGS",
   "title": "dissolved oxygen and water",
   "url": "https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 3,
  "teach": [
   "Beginner: cold water holds more dissolved oxygen than warm water. Nebraska water-quality standards keep pH between 6.5 and 9.0 for aquatic life, unless natural conditions push it outside that range, so a reading on the basic side can still be inside the range. Drinking-water limits, such as the nitrate MCL, protect people at the tap.",
   "Explorer: percent saturation compares a reading with what water at that temperature can hold, so warm water can read supersaturated. Turbidity is judged against background levels upstream, not one universal number.",
   "Field and master: photosynthesis raises oxygen and pH by day while respiration and decay pull them down at night, so dawn is the daily oxygen minimum. Phosphorus most often limits algal growth in freshwater lakes, and enrichment risks eutrophication. A drinking-water MCL is the wrong benchmark for stream ecology. Water with dissolved oxygen below about 2 mg/L is called hypoxic — too little oxygen for most aquatic life. The pH scale runs 0 to 14 with 7 neutral; below 7 is acidic and above 7 is alkaline, and each step is ten times the one before."
  ],
  "sources": [
   "https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water",
   "https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations",
   "https://www.epa.gov/caddis/nutrients"
  ],
  "practice": "Read probe cards for oxygen, pH and turbidity at dawn and afternoon, then judge each against its benchmark; feedback explains why. Revisitable mid-quiz without losing progress.",
  "filmSlug": "do-ph-probe",
  "released": false
 },
 {
  "id": "water-lesson-4",
  "station": "water",
  "topicId": "water:macroinvertebrates",
  "title": "Macroinvertebrates & bioindicators",
  "covers": [
   "mayfly-id",
   "ephemeroptera",
   "stonefly-id",
   "plecoptera",
   "sensitive-taxa",
   "tolerance-groups",
   "bioassessment",
   "ept-index",
   "nutrient-response",
   "trichoptera",
   "tolerance-nuance",
   "functional-habit",
   "caddisfly-id",
   "diversity",
   "tolerant-dominance",
   "indicator-taxa",
   "hilsenhoff",
   "weighted-mean",
   "tolerance-value",
   "ept",
   "hilsenhoff-value"
  ],
  "vocabulary": [
   {
    "conceptId": "ephemeroptera",
    "term": "Ephemeroptera",
    "plainMeaning": "mayfly order",
    "meaning": "mayfly order"
   },
   {
    "conceptId": "ept",
    "term": "EPT",
    "plainMeaning": "mayfly, stonefly and caddisfly groups",
    "meaning": "mayfly, stonefly and caddisfly groups"
   },
   {
    "conceptId": "hilsenhoff-value",
    "term": "Hilsenhoff value",
    "plainMeaning": "weighted pollution-tolerance score",
    "meaning": "weighted pollution-tolerance score"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Key out tray specimens by tails, gills and cases, then score a sample by its tolerance groups; feedback explains each ID. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Key out tray specimens by tails, gills and cases, then score a sample by its tolerance groups; feedback explains each ID. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "EPA",
   "title": "vms40",
   "url": "https://archive.epa.gov/water/archive/web/html/vms40.html"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 4,
  "teach": [
   "Beginner: mayfly nymphs carry plate or feathery gills and three hair-like tails; stonefly nymphs have two tails, long antennae and strong claws. Caddisfly larvae have three pairs of legs, rear hooks and no tails.",
   "Explorer: biosurveys sort animals into tolerance groups, from sensitive Group I to tolerant Group III. EPT richness counts the mayfly, stonefly and caddisfly orders (Ephemeroptera, Plecoptera, Trichoptera) and falls as enrichment rises.",
   "Field and master: habit matters inside a group: net-spinning caddisflies are somewhat tolerant while non-net-spinning forms are sensitive. Diversity plus sensitive taxa beat raw abundance, and a Hilsenhoff score is the abundance-weighted mean of tolerance values."
  ],
  "sources": [
   "https://archive.epa.gov/water/archive/web/html/vms40.html",
   "https://www.epa.gov/n-steps-online/n-steps-online-overview"
  ],
  "practice": "Key out tray specimens by tails, gills and cases, then score a sample by its tolerance groups; feedback explains each ID. Revisitable mid-quiz without losing progress.",
  "filmSlug": "kick-net-sampling",
  "released": false
 },
 {
  "id": "water-lesson-5",
  "station": "water",
  "topicId": "water:fish",
  "title": "Fish & aquatic habitat",
  "covers": [
   "largemouth-bass",
   "vegetated-habitat",
   "ambush-predator",
   "channel-catfish",
   "spawning",
   "parental-care",
   "bluegill",
   "pond-habitat",
   "pallid-sturgeon",
   "endangered",
   "large-river",
   "rainbow-trout",
   "coldwater-fish",
   "pool-refugia",
   "refugia",
   "low-flow",
   "lithophilic-spawning",
   "lithophilic",
   "connectivity",
   "migration-barrier",
   "larval-drift",
   "habitat-complexity",
   "cover",
   "recovery"
  ],
  "vocabulary": [
   {
    "conceptId": "lithophilic",
    "term": "lithophilic",
    "plainMeaning": "spawning on gravel or rock",
    "meaning": "spawning on gravel or rock"
   },
   {
    "conceptId": "refugia",
    "term": "refugia",
    "plainMeaning": "shelter places during stress",
    "meaning": "shelter places during stress"
   },
   {
    "conceptId": "connectivity",
    "term": "connectivity",
    "plainMeaning": "open paths for movement",
    "meaning": "open paths for movement"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Match each fish to its habitat card (weedy backwater, guarded nest, quiet pond, great river, cold raceway), then explain the match; feedback explains why. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Match each fish to its habitat card (weedy backwater, guarded nest, quiet pond, great river, cold raceway), then explain the match; feedback explains why. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "USFWS",
   "title": "largemouth bass",
   "url": "https://fws.gov/sites/default/files/documents/largemouth-bass.pdf"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 5,
  "teach": [
   "Beginner: largemouth bass ambush prey from vegetated backwaters, bluegill use quiet ponds with weed beds, and channel catfish spawn in bottom cavities where the male guards the eggs.",
   "Explorer: pallid sturgeon are pale, bottom-oriented fish of large rivers and are federally endangered; rainbow trout need cold, well-oxygenated water and fail in warm ponds.",
   "Field and master: deep pools are flow and depth refugia during low flow, while gravel riffles serve lithophilic spawners. Dams block spawning migrations and strand drifting larvae, and uniform channelised reaches with embedded substrate and no cover lower diversity and recovery potential."
  ],
  "sources": [
   "https://fws.gov/sites/default/files/documents/largemouth-bass.pdf",
   "https://www.fws.gov/sites/default/files/documents/channel-catfish.pdf",
   "https://www.fws.gov/media/bluegill-8",
   "https://www.fws.gov/sites/default/files/documents/Fish-Need-to-Move-Pallid-sturgeon.pdf"
  ],
  "practice": "Match each fish to its habitat card (weedy backwater, guarded nest, quiet pond, great river, cold raceway), then explain the match; feedback explains why. Revisitable mid-quiz without losing progress.",
  "filmSlug": "fish-aquatic-habitat",
  "released": false
 },
 {
  "id": "water-lesson-6",
  "station": "water",
  "topicId": "water:pollution-ogallala",
  "title": "Pollution, runoff, Ogallala",
  "covers": [
   "point-vs-nonpoint",
   "cwa-definitions",
   "eutrophication",
   "nutrient-pollution",
   "ogallala",
   "high-plains-aquifer",
   "recharge-rate",
   "dune-sand",
   "spatial-variability",
   "cover-crops",
   "bmp",
   "nutrient-loss",
   "particulate-phosphorus",
   "sediment-attached-pollutants",
   "groundwater-depletion",
   "saturated-thickness",
   "irrigation",
   "nutrient-management",
   "4r",
   "nonpoint-source",
   "runoff",
   "conductivity",
   "turbidity",
   "riparian-buffer",
   "recharge"
  ],
  "vocabulary": [
   {
    "conceptId": "nonpoint-source",
    "term": "nonpoint source",
    "plainMeaning": "diffuse pollution from land runoff",
    "meaning": "diffuse pollution from land runoff"
   },
   {
    "conceptId": "recharge",
    "term": "recharge",
    "plainMeaning": "water refilling an aquifer",
    "meaning": "water refilling an aquifer"
   },
   {
    "conceptId": "saturated-thickness",
    "term": "saturated thickness",
    "plainMeaning": "water-filled aquifer thickness",
    "meaning": "water-filled aquifer thickness"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Follow a storm off a field and mark where cover crops, buffers and nutrient timing each cut the load; feedback explains why. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Follow a storm off a field and mark where cover crops, buffers and nutrient timing each cut the load; feedback explains why. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "USGS",
   "title": "nawqa high plains regional groundwater study",
   "url": "https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 6,
  "teach": [
   "Beginner: pollution from one pipe is a point source; pollution washing off land is nonpoint. Excess nitrogen and phosphorus risk eutrophication: algal growth, then oxygen depletion as algae decay.",
   "Explorer: Nebraska's Ogallala is part of the High Plains aquifer, mostly sand and gravel under parts of eight states. Recharge from precipitation varies hugely, fastest in dune sand. Cover crops reduce erosion and nutrient loss under seasonal cover.",
   "Field and master: most inorganic phosphorus rides attached to soil particles, so erosion control cuts phosphorus loading too. Heavy pumping has dropped water levels by well over a hundred feet in places, shrinking saturated thickness. The 4R framework manages fertiliser rate, source, placement and timing. Conductivity measures how well water carries an electric current, which rises with dissolved salts such as road salt. A riparian buffer — rough, vegetated ground beside a creek — slows runoff so sediment settles before reaching the water."
  ],
  "sources": [
   "https://www.usgs.gov/centers/colorado-water-science-center/science/nawqa-high-plains-regional-groundwater-study",
   "https://www.nrcs.usda.gov/sites/default/files/2022-10/WaterQualityPractices.pdf",
   "https://www.epa.gov/caddis/nutrients"
  ],
  "practice": "Follow a storm off a field and mark where cover crops, buffers and nutrient timing each cut the load; feedback explains why. Revisitable mid-quiz without losing progress.",
  "filmSlug": "ogallala-groundwater",
  "released": false
 },
 {
  "id": "water-lesson-7",
  "station": "water",
  "topicId": "water:monitoring-policy",
  "title": "Monitoring, policy, stewardship",
  "covers": [
   "303-d",
   "impaired-waters",
   "designated-uses",
   "npdes",
   "point-source-permit",
   "taxonomic-resolution",
   "biosurvey-methods",
   "tmdl",
   "load-allocation",
   "integrated-report",
   "305-b",
   "sampling-design",
   "composite-sample",
   "kick-net",
   "beneficial-uses",
   "nebraska",
   "bioindicators",
   "temporal-integration",
   "snapshot-vs-chronic",
   "stormwater",
   "detention",
   "designated-use"
  ],
  "vocabulary": [
   {
    "conceptId": "impaired-waters",
    "term": "impaired waters",
    "plainMeaning": "waters not meeting standards",
    "meaning": "waters not meeting standards"
   },
   {
    "conceptId": "tmdl",
    "term": "TMDL",
    "plainMeaning": "maximum pollutant load budget",
    "meaning": "maximum pollutant load budget"
   },
   {
    "conceptId": "designated-use",
    "term": "designated use",
    "plainMeaning": "protected use such as aquatic life",
    "meaning": "protected use such as aquatic life"
   }
  ],
  "guidedPractice": {
   "workedExample": "Worked example: Walk a creek through listing, permitting and budgeting decisions, then design a composite biosurvey sample; feedback explains each step. Revisitable mid-quiz without losing progress.",
   "tryWithHints": "Now you try, with hints if you want them: Walk a creek through listing, permitting and budgeting decisions, then design a composite biosurvey sample; feedback explains each step. Revisitable mid-quiz without losing progress."
  },
  "source": {
   "agency": "Nebraska DWEE",
   "title": "impaired waters and total maximum daily loads tmdls",
   "url": "https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls"
  },
  "educatorVerdict": "UNVERIFIED",
  "topic": 7,
  "teach": [
   "Beginner: a stream that does not meet standards for its designated uses goes on the Clean Water Act impaired-waters list. Discharging from a point source generally requires a permit with limits, monitoring and reporting.",
   "Explorer: volunteer biosurveys identify animals to order level in the field; laboratory work with microscopes goes to family. Nebraska's biennial Integrated Report combines the impaired list with the statewide water-quality report.",
   "Field and master: a TMDL calculates the maximum pollutant load a waterbody can receive and still meet goals, split into allocations. Designated uses include recreation, agricultural supply and healthy aquatic life. Macroinvertebrates integrate stress over time, so a tolerant-dominated community warns even when one midday chemistry sample looks fine. Stormwater detention basins hold rain runoff for a while and release it slowly, so a storm does not send one fast pulse downstream."
  ],
  "sources": [
   "https://dwee.nebraska.gov/aid/water-quality-planning/impaired-waters-and-total-maximum-daily-loads-tmdls",
   "https://www.epa.gov/npdes/npdes-permit-basics",
   "https://archive.epa.gov/water/archive/web/html/vms40.html"
  ],
  "practice": "Walk a creek through listing, permitting and budgeting decisions, then design a composite biosurvey sample; feedback explains each step. Revisitable mid-quiz without losing progress.",
  "filmSlug": "monitoring-policy-stewardship",
  "released": false
 }
];

/** Schema-v1 lesson records (strict LessonSchema shape only). */
export const WATER_LESSON_RECORDS: Lesson[] = WATER_LESSONS.map((l) => ({
  id: l.id, station: l.station, topicId: l.topicId, title: l.title,
  covers: l.covers,
  vocabulary: l.vocabulary.map((v) => ({ conceptId: v.conceptId, term: v.term, plainMeaning: v.plainMeaning })),
  guidedPractice: l.guidedPractice, source: l.source, educatorVerdict: l.educatorVerdict,
}));

/** Film slot per lesson: script exists, motion film owed — never a slideshow stand-in. */
export const WATER_FILM_SLOTS = WATER_LESSONS.map((l) => ({
  lessonId: l.id, slug: l.filmSlug, status: "unavailable" as const,
  fallback: "illustrated-lesson" as const,
}));


/** Derived view only — records are the one source of truth. */
export interface CoverageRow { topicId: string; topic: number; tier: Tier; lessonId: string; taughtConcepts: string[] }
export const WATER_COVERAGE: Record<string, CoverageRow> = Object.fromEntries(
  WATER_WATERSHED_RECORDS.map((r) => [r.id, {
    topicId: r.topicId ?? "", topic: WATER_LESSONS.find((l) => l.id === r.lessonId)?.topic ?? 0,
    tier: (r.tier ?? "beginner") as Tier, lessonId: r.lessonId ?? "",
    taughtConcepts: r.taughtConcepts ?? [],
  }]),
);
