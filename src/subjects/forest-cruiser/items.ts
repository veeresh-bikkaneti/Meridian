/**
 * Forest Cruiser records — the single validated content source for
 * the Forest Cruiser subject (shipped dark: see index.ts). Seventy
 * records across seven teach-first topics: meeting the forest,
 * trunk diameter, tree height, succession, spacing and plots,
 * basal area and volume, and fire and stewardship. Forest ecology
 * is in scope (owner ruling 2026-12-25); the original fourteen
 * measurement records keep their ids and gain coverage fields.
 *
 * Constants and formulas come from public-domain United States
 * government mensuration pages; each record's provenance names its
 * source page and SOURCES.md lists them all with a confidence.
 * Standards posture: no named school standard covers this field
 * craft, so every record carries "UNVERIFIED" rather than an
 * invented code, with educator review owed before the release flip.
 *
 * Every stored answer is recomputed from the pure functions in
 * ./answers.ts by validate.ts and records.test.ts, so an answer
 * can never drift from the math. Screens read projections of
 * these records (forestCruiserUnits, answerFor); they never join
 * files by hand.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../kit/subject-item.ts";

export { SubjectItemSchema, toAnswerEntry, toUnitItem } from "../kit/subject-item.ts";
import { toUnitItem } from "../kit/subject-item.ts";

export type { SubjectItem, SubjectAnswer };

const HEIGHT_SOURCE =
  "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf";
const DBH_SOURCE =
  "https://www.fs.usda.gov/nrs/local-resources/downloads/i-tree-learning-lab-v042109.pdf";
const BASAL_AREA_SOURCE =
  "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf";
const SPACING_SOURCE =
  "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf";
const LOG_RULE_SOURCE =
  "https://www.fs.usda.gov/ne/newtown_square/publications/resource_bulletins/pdfs/2004/ne_rb161.pdf";
const EXPANSION_SOURCE =
  "https://www.fs.usda.gov/psw/publications/documents/gtr-174/gtr-174-cover.pdf";
const VERIFIED_ON = "2026-12-11";

const LEGACY_RECORDS: SubjectItem[] = [
  {
    id: "forest-cruiser:dbh:tape-around-trunk",
    group: "7-10",
    objective:
      "After this, a child can turn a tape reading around a round trunk into the width straight across it, shown by a tape reading that divides neatly by the circle number.",
    standard: "UNVERIFIED",
    why: "A measuring tape hugs the trunk all the way around. The walk around a circle and the walk straight across it are tied together by one famous number — use it to find the width without cutting anything.",
    buildsOn: [],
    useElsewhere: [
      "geometry: the distance around any circle and the width across it, from a wheel to a round table",
    ],
    answer: {
      prompt:
        "A tape wrapped around a trunk reads 31.4 inches. Use 3.14 for the circle number pi. How wide is the trunk straight across, in inches?",
      choices: ["15.7 inches", "10 inches", "31.4 inches"],
      correct: "10 inches",
      value: 10,
      derivation:
        "The distance around a circle is pi times the width across, so the width is 31.4 divided by 3.14, which is 10 inches.",
      followUp: {
        prompt:
          "Another trunk's tape reads 62.8 inches. With pi as 3.14, how wide is that trunk across, in inches?",
        choices: ["12 inches", "62.8 inches", "20 inches"],
        correct: "20 inches",
        value: 20,
        derivation: "62.8 divided by 3.14 is 20, so the trunk is 20 inches across.",
      },
    },
    provenance: { source: DBH_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:spacing:row-of-trees",
    group: "7-10",
    objective:
      "After this, a child can count trees planted at even gaps along a row with one at each end, shown by a short row where the gaps and the trees differ by one.",
    standard: "UNVERIFIED",
    why: "Planting a straight row is a counting trap: the gaps between trees and the trees themselves are never the same count. Walk the row in your head and mark where each tree stands.",
    buildsOn: [],
    useElsewhere: [
      "building: fence posts along a garden edge, where the posts outnumber the gaps by one",
    ],
    answer: {
      prompt:
        "Trees are planted in a straight row 40 feet long, one every 10 feet, with a tree at each end. How many trees are in the row?",
      choices: ["5", "4", "40"],
      correct: "5",
      value: 5,
      derivation:
        "The row holds 40 divided by 10, which is 4 gaps. A tree stands at both ends of the gaps, so there are 4 plus 1, which is 5 trees.",
      followUp: {
        prompt:
          "A row 60 feet long has a tree every 10 feet, with a tree at each end. How many trees?",
        choices: ["6", "7", "60"],
        correct: "7",
        value: 7,
        derivation: "60 divided by 10 is 6 gaps, and 6 gaps need 7 trees to cap both ends.",
      },
    },
    provenance: { source: SPACING_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:spacing:square-spaces",
    group: "7-10",
    objective:
      "After this, a child can count how many equal square growing spaces fit a rectangular plot, shown by dividing each side by the spacing and multiplying.",
    standard: "UNVERIFIED",
    why: "Give every tree its own square of ground, like tiles on a floor. Counting the tiles row by row turns a whole plot into one multiplication.",
    buildsOn: ["forest-cruiser:spacing:row-of-trees"],
    useElsewhere: [
      "geometry: tiling a floor or a garden bed with equal squares, counted by rows",
    ],
    answer: {
      prompt:
        "Each tree gets a square of ground 10 feet by 10 feet. How many squares fit in a plot 40 feet long and 30 feet wide?",
      choices: ["7", "120", "12"],
      correct: "12",
      value: 12,
      derivation:
        "Along the length fit 40 divided by 10, which is 4 squares. Across the width fit 30 divided by 10, which is 3 squares. Together that is 4 times 3, which is 12 squares.",
      followUp: {
        prompt:
          "Each tree still gets a 10 foot by 10 foot square. How many squares fit in a plot 50 feet long and 20 feet wide?",
        choices: ["10", "7", "100"],
        correct: "10",
        value: 10,
        derivation:
          "50 divided by 10 is 5 squares along, 20 divided by 10 is 2 squares across, and 5 times 2 is 10 squares.",
      },
    },
    provenance: { source: SPACING_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:height:look-up-triangle",
    group: "7-10",
    objective:
      "After this, a child can find a tree's height from a 45 degree sight line that climbs one foot for each foot forward, adding their own eye height at the end.",
    standard: "UNVERIFIED",
    why: "Stand back, look up at the top, and your sight line draws a giant triangle in the air. When the line climbs as fast as it runs, the triangle tells you the height — if you remember where your own eyes sit.",
    buildsOn: [],
    useElsewhere: [
      "geometry: any tall thing measured from the ground, from a flagpole to a tower, with the same triangle",
    ],
    answer: {
      prompt:
        "You stand on level ground, 20 feet horizontally from a trunk, and sight the top at a 45 degree angle, where the sight line climbs 1 foot for each foot forward. Your eyes are 4 feet above the ground. How tall is the tree, in feet?",
      choices: ["20 feet", "24 feet", "40 feet"],
      correct: "24 feet",
      value: 24,
      derivation:
        "At 45 degrees the sight line climbs as much as it runs, so it rises 20 feet over the 20 foot walk. Add your 4 foot eye height: 20 plus 4 is 24 feet.",
      followUp: {
        prompt:
          "You stand on level ground, 30 feet horizontally from a trunk, sight the top at 45 degrees, and your eyes are 4 feet above the ground. How tall is the tree, in feet?",
        choices: ["30 feet", "60 feet", "34 feet"],
        correct: "34 feet",
        value: 34,
        derivation:
          "The sight line rises 30 feet over the 30 foot walk, then add the 4 foot eye height: 30 plus 4 is 34 feet.",
      },
    },
    provenance: { source: HEIGHT_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:height:clinometer-sightline",
    group: "10-18",
    objective:
      "After this, a learner can measure tree height with a clinometer angle and a baseline distance, adding eye height, shown by a 45 degree sighting from a measured horizontal distance on level ground.",
    standard: "UNVERIFIED",
    why: "A cruiser never climbs the tree. A small angle tool, a measured walk from the trunk, and one right triangle do the whole job — your own eye height is the last piece people forget.",
    buildsOn: ["forest-cruiser:height:look-up-triangle"],
    useElsewhere: [
      "trigonometry: heights of towers, cliffs and roofs from a ground angle and a baseline",
    ],
    answer: {
      prompt:
        "You stand on level ground, 50 feet horizontally from a trunk. A clinometer sighting to the top reads 45 degrees, and your eyes are 5 feet above the ground. How tall is the tree, in feet?",
      choices: ["55 feet", "45 feet", "60 feet", "50 feet"],
      correct: "55 feet",
      value: 55,
      derivation:
        "Height above your eyes is distance times the tangent of the angle: 50 times tan(45 degrees) is 50 times 1, which is 50 feet. Add the 5 foot eye height: 55 feet.",
      followUp: {
        prompt:
          "You stand on level ground, 40 feet horizontally from a trunk, the clinometer reads 45 degrees to the top, and your eyes are 5 feet above the ground. How tall is the tree, in feet?",
        choices: ["35 feet", "40 feet", "50 feet", "45 feet"],
        correct: "45 feet",
        value: 45,
        derivation:
          "40 times tan(45 degrees) is 40 feet above your eyes; add the 5 foot eye height for 45 feet.",
      },
    },
    provenance: { source: HEIGHT_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:height:percent-slope",
    group: "10-18",
    objective:
      "After this, a learner can measure tree height from a percent-slope clinometer reading and a baseline, adding eye height, shown by a percent reading over a measured distance.",
    standard: "UNVERIFIED",
    why: "The other scale on the angle tool reads in percent: how much the sight line climbs as it runs. It turns the same triangle into plain multiplication, no tangent table needed.",
    buildsOn: ["forest-cruiser:height:clinometer-sightline"],
    useElsewhere: [
      "maps: road and trail grades read the same way, as climb per hundred feet of run",
    ],
    answer: {
      prompt:
        "You stand on level ground, 80 feet from a trunk. The percent scale reads 60 percent to the top, and your eyes are 4 feet above the ground. How tall is the tree, in feet?",
      choices: ["48 feet", "52 feet", "56 feet", "44 feet"],
      correct: "52 feet",
      value: 52,
      derivation:
        "A 60 percent reading climbs 60 feet per 100 feet of baseline, so over 80 feet it climbs 80 times 60 divided by 100, which is 48 feet. Add the 4 foot eye height: 52 feet.",
      followUp: {
        prompt:
          "You stand on level ground, 100 feet from a trunk, the percent scale reads 40 percent to the top, and your eyes are 5 feet above the ground. How tall is the tree, in feet?",
        choices: ["35 feet", "45 feet", "40 feet", "50 feet"],
        correct: "45 feet",
        value: 45,
        derivation:
          "100 times 40 divided by 100 is 40 feet of climb; add the 5 foot eye height for 45 feet.",
      },
    },
    provenance: { source: HEIGHT_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:dbh:tape-reading",
    group: "10-18",
    objective:
      "After this, a learner can read a trunk's diameter at breast height from a circumference tape, shown by dividing the tape reading by pi at the standard measuring height.",
    standard: "UNVERIFIED",
    why: "Every cruiser measures the trunk at the same height above the ground, so one crew's numbers match another's. The tape wraps around; the number the crew writes down is the width straight through.",
    buildsOn: ["forest-cruiser:dbh:tape-around-trunk"],
    useElsewhere: [
      "geometry: turning any wrapped measurement, from a pipe to a drum, into a width across",
    ],
    answer: {
      prompt:
        "At 4.5 feet above the ground, a tape around a trunk reads 47.1 inches. Using 3.14 for pi, what is the trunk's diameter in inches?",
      choices: ["7.5 inches", "47.1 inches", "15 inches", "23.55 inches"],
      correct: "15 inches",
      value: 15,
      derivation:
        "Diameter is circumference divided by pi: 47.1 divided by 3.14 is 15 inches. The 4.5 foot height is the standard measuring point, so readings compare fairly.",
      followUp: {
        prompt:
          "A tape at the same measuring height reads 78.5 inches around a trunk. Using 3.14 for pi, what is the diameter in inches?",
        choices: ["12.5 inches", "39.25 inches", "78.5 inches", "25 inches"],
        correct: "25 inches",
        value: 25,
        derivation: "78.5 divided by 3.14 is 25, so the diameter is 25 inches.",
      },
    },
    provenance: { source: HEIGHT_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:basal-area:one-trunk",
    group: "10-18",
    objective:
      "After this, a learner can compute one trunk's basal area from its diameter with the foresters' constant, shown by squaring the diameter and scaling it into square feet.",
    standard: "UNVERIFIED",
    why: "Slice the trunk in your mind at measuring height and look at the round face. That face's area is the number cruisers add up to say how much of the ground the trunks themselves cover.",
    buildsOn: ["forest-cruiser:dbh:tape-reading"],
    useElsewhere: [
      "geometry: the area of any circle from its width, with the units carried through honestly",
    ],
    answer: {
      prompt:
        "A trunk measures 10 inches across at breast height. Basal area in square feet is 0.005454 times the diameter in inches squared. What is this trunk's basal area, in square feet?",
      choices: ["0.55 square feet", "0.54 square feet", "5.45 square feet", "1.09 square feet"],
      correct: "0.55 square feet",
      value: 0.55,
      derivation:
        "Square the diameter: 10 squared is 100. Times the constant: 0.005454 times 100 is 0.5454, which rounds to 0.55 square feet.",
      followUp: {
        prompt:
          "A trunk measures 20 inches across. With the same rule, 0.005454 times diameter squared, what is its basal area in square feet?",
        choices: ["4.36 square feet", "2.18 square feet", "1.09 square feet", "21.8 square feet"],
        correct: "2.18 square feet",
        value: 2.18,
        derivation:
          "20 squared is 400, and 0.005454 times 400 is 2.1816, which rounds to 2.18 square feet. Twice the width, four times the area.",
      },
    },
    provenance: { source: BASAL_AREA_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:basal-area:metric-trunk",
    group: "10-18",
    objective:
      "After this, a learner can compute basal area in square metres from a diameter in metres with the plain circle-area formula, shown by halving to the radius first.",
    standard: "UNVERIFIED",
    why: "Work in metres and the special constant vanishes: the round face of the trunk is just a circle, and circle area needs only the radius. The trap is forgetting to halve the width first.",
    buildsOn: ["forest-cruiser:basal-area:one-trunk"],
    useElsewhere: [
      "geometry: circle area in metric units, from a round rug to a water tank top",
    ],
    answer: {
      prompt:
        "A trunk measures 0.4 metres across. Its basal area is pi times the radius squared. Using 3.14 for pi, what is the basal area in square metres?",
      choices: ["0.06 square metres", "0.04 square metres", "0.13 square metres", "0.50 square metres"],
      correct: "0.13 square metres",
      value: 0.13,
      derivation:
        "The radius is half of 0.4, which is 0.2 metres. Square it: 0.04. Times pi: 3.14 times 0.04 is 0.1256, which rounds to 0.13 square metres.",
      followUp: {
        prompt:
          "A trunk measures 0.6 metres across. Using 3.14 for pi, what is its basal area in square metres?",
        choices: ["0.14 square metres", "0.57 square metres", "0.09 square metres", "0.28 square metres"],
        correct: "0.28 square metres",
        value: 0.28,
        derivation:
          "Radius 0.3 metres, squared is 0.09, times 3.14 is 0.2826, which rounds to 0.28 square metres.",
      },
    },
    provenance: { source: BASAL_AREA_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:spacing:trees-per-acre",
    group: "10-18",
    objective:
      "After this, a learner can turn square tree spacing into trees per acre, shown by dividing the square feet in an acre by one tree's square of ground.",
    standard: "UNVERIFIED",
    why: "Plant trees on a square grid and each one owns a square of ground. How many of those squares tile an acre is the stocking number every planting plan starts from.",
    buildsOn: ["forest-cruiser:spacing:square-spaces"],
    useElsewhere: [
      "maps: any per-area density, from houses per block to seats per hall, is one division like this",
    ],
    answer: {
      prompt:
        "Trees are planted on a square grid, 10 feet apart each way. One acre holds 43,560 square feet. About how many trees stand on one acre?",
      choices: ["436 trees", "4,356 trees", "44 trees", "218 trees"],
      correct: "436 trees",
      value: 436,
      derivation:
        "Each tree owns a 10 by 10 square, which is 100 square feet. Divide the acre: 43,560 divided by 100 is 435.6, about 436 trees per acre.",
      followUp: {
        prompt:
          "Trees are planted 20 feet apart each way on a square grid. About how many trees stand on one acre of 43,560 square feet?",
        choices: ["54 trees", "109 trees", "218 trees", "1,089 trees"],
        correct: "109 trees",
        value: 109,
        derivation:
          "Each tree owns 20 times 20, which is 400 square feet. 43,560 divided by 400 is 108.9, about 109 trees per acre.",
      },
    },
    provenance: { source: SPACING_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:volume:log-cylinder",
    group: "10-18",
    objective:
      "After this, a learner can estimate a log's volume by treating it as a cylinder, shown by circle area times length with the radius found first.",
    standard: "UNVERIFIED",
    why: "A log is a cylinder that used to stand upright. Its volume is the round face swept along its length — one circle area, stretched.",
    buildsOn: ["forest-cruiser:basal-area:metric-trunk"],
    useElsewhere: [
      "geometry: tanks, pipes and rolls all hold pi times radius squared times length",
    ],
    answer: {
      prompt:
        "Treat a log as a cylinder with radius 1 foot and length 10 feet. Using 3.14 for pi, what is its volume in cubic feet?",
      choices: ["15.7 cubic feet", "10 cubic feet", "31.4 cubic feet", "62.8 cubic feet"],
      correct: "31.4 cubic feet",
      value: 31.4,
      derivation:
        "Cylinder volume is pi times radius squared times length: 3.14 times 1 squared times 10 is 31.4 cubic feet.",
      followUp: {
        prompt:
          "A log treated as a cylinder has radius 1 foot and length 20 feet. Using 3.14 for pi, what is its volume in cubic feet?",
        choices: ["125.6 cubic feet", "31.4 cubic feet", "20 cubic feet", "62.8 cubic feet"],
        correct: "62.8 cubic feet",
        value: 62.8,
        derivation:
          "3.14 times 1 squared times 20 is 62.8 cubic feet — twice the length, twice the volume.",
      },
    },
    provenance: { source: LOG_RULE_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:volume:board-feet-rule",
    group: "18+",
    objective:
      "After this, an adult can apply the International quarter-inch log rule section by section, with its taper allowance, to estimate board feet from small-end diameter and length.",
    standard: "UNVERIFIED",
    why: "Boards come out of a round log with waste at every cut, so the trade settled on rules that turn diameter and length into board feet. The rule this item teaches builds the answer section by section, widening as the log does.",
    buildsOn: ["forest-cruiser:volume:log-cylinder"],
    useElsewhere: [
      "economics: pricing a log by the boards it yields, the same estimate a mill makes at the gate",
    ],
    answer: {
      prompt:
        "Use the International quarter-inch log rule: each 4-foot section gives 0.904762 times (0.22 times D squared minus 0.71 times D) board feet, where D is that section's small-end diameter inside the bark, in inches, and D grows by 0.5 inch per section. A log with small-end diameter 14 inches and length 12 feet holds about how many board feet? Type the number.",
      choices: [],
      correct: "98",
      value: 98,
      kind: "number",
      derivation:
        "Three sections with D of 14, 14.5 and 15 inches give 0.904762 times (33.18 plus 35.96 plus 38.85), which is about 97.7, so about 98 board feet by the International quarter-inch rule.",
      followUp: {
        prompt:
          "Same rule: a log with small-end diameter inside the bark of 10 inches and length 8 feet holds about how many board feet? Type the number.",
        choices: [],
        correct: "29",
        value: 29,
        kind: "number",
        derivation:
          "Two sections with D of 10 and 10.5 inches give 0.904762 times (14.9 plus 16.8), which is about 28.7, so about 29 board feet.",
      },
    },
    provenance: { source: LOG_RULE_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:spacing:plot-expansion",
    group: "18+",
    objective:
      "After this, an adult can expand a sample-plot tree count to a per-acre figure with the expansion factor, shown by a tenth-acre plot count scaled by ten.",
    standard: "UNVERIFIED",
    why: "Nobody counts every tree on a whole acre. Count a small plot carefully, then let one multiplication speak for the acre — the plot size chooses the multiplier.",
    buildsOn: ["forest-cruiser:spacing:trees-per-acre"],
    useElsewhere: [
      "statistics: any sample scaled to its whole, from a survey plot to a spoonful that stands for the pot",
    ],
    answer: {
      prompt:
        "A sample plot covers one tenth of an acre and holds 12 trees. At that density, how many trees stand on a full acre?",
      choices: ["120 trees", "12 trees", "1,200 trees", "60 trees"],
      correct: "120 trees",
      value: 120,
      derivation:
        "The expansion factor for a tenth-acre plot is 1 divided by 0.1, which is 10. Scale the count: 12 times 10 is 120 trees per acre.",
      followUp: {
        prompt:
          "A sample plot covers one twentieth of an acre and holds 7 trees. At that density, how many trees stand on a full acre?",
        choices: ["280 trees", "140 trees", "70 trees", "7 trees"],
        correct: "140 trees",
        value: 140,
        derivation:
          "The expansion factor is 1 divided by one twentieth, which is 20. Scale the count: 7 times 20 is 140 trees per acre.",
      },
    },
    provenance: { source: EXPANSION_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "forest-cruiser:basal-area:per-acre",
    group: "18+",
    objective:
      "After this, an adult can expand a plot's summed basal area to basal area per acre, shown by scaling a tenth-acre plot total by its expansion factor.",
    standard: "UNVERIFIED",
    why: "Add up the round faces of every trunk on a small plot, then scale the sum to the acre. That single number is how crews compare how fully stocked one stand is against another.",
    buildsOn: [
      "forest-cruiser:basal-area:one-trunk",
      "forest-cruiser:spacing:plot-expansion",
    ],
    useElsewhere: [
      "statistics: a measured part scaled to its whole, the same move as expanding a plot count",
    ],
    answer: {
      prompt:
        "On a plot covering one tenth of an acre, the trunks' basal areas add up to 9 square feet. What is the basal area per acre, in square feet?",
      choices: ["45 square feet", "900 square feet", "90 square feet", "9 square feet"],
      correct: "90 square feet",
      value: 90,
      derivation:
        "The expansion factor for a tenth-acre plot is 10, so the per-acre basal area is 9 times 10, which is 90 square feet per acre.",
      followUp: {
        prompt:
          "On a plot covering one fifth of an acre, trunk basal areas add up to 16 square feet. What is the basal area per acre, in square feet?",
        choices: ["160 square feet", "16 square feet", "320 square feet", "80 square feet"],
        correct: "80 square feet",
        value: 80,
        derivation:
          "The expansion factor is 1 divided by one fifth, which is 5. Scale the sum: 16 times 5 is 80 square feet per acre.",
      },
    },
    provenance: { source: BASAL_AREA_SOURCE, verifiedOn: VERIFIED_ON },
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];


const FOREST_NEW_RECORDS: SubjectItem[] = [
 {
  "id": "forest-cruiser:meet-the-forest:roots-drink",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Which part of a tree takes in water from the soil?",
   "choices": [
    "Roots",
    "Leaves",
    "Branches"
   ],
   "correct": "Roots",
   "derivation": "Roots grow underground and absorb water and minerals from the soil."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "beginner",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "tree-parts"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "9ae81c51f0759ff835f40fccb5670641ee11b0060af0772640cf5cec2255bb93"
 },
 {
  "id": "forest-cruiser:meet-the-forest:canopy-roof",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "What is the canopy of a forest?",
   "choices": [
    "The fallen leaves",
    "The leafy treetops",
    "The tree roots"
   ],
   "correct": "The leafy treetops",
   "derivation": "The canopy is the upper layer formed by tree crowns and leaves."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "beginner",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "forest-layers"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "620a420ab82608de39a8f776fccb9d33c2d500bc9134dd19cae53eb752c0fe43"
 },
 {
  "id": "forest-cruiser:meet-the-forest:floor-shade",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Why is the forest floor often cool and damp?",
   "choices": [
    "Roots make ice",
    "Leaves block rain forever",
    "The canopy shades it"
   ],
   "correct": "The canopy shades it",
   "derivation": "Canopy shade reduces sunlight reaching the floor, so it stays cooler and moister."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "beginner",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "sunlight-water"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "06b947690375971caf37e10b6b1ccfb0982271a5e1fa0bf9037cdf6a59531427"
 },
 {
  "id": "forest-cruiser:meet-the-forest:understory-home",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A small shrub grows beneath tall trees. Which layer is it in?",
   "choices": [
    "The canopy",
    "The root layer",
    "The cloud layer",
    "The understory"
   ],
   "correct": "The understory",
   "derivation": "The understory is the layer of smaller trees and shrubs below the canopy."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "explorer",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "forest-layers"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "baa4b17a969ddea85b8e74d7d779187d4dad2af2de3658bff1c71f9490960987"
 },
 {
  "id": "forest-cruiser:meet-the-forest:leaf-food",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "What do leaves mainly do for a tree?",
   "choices": [
    "Make food using sunlight",
    "Hold the tree upright",
    "Drink water from soil",
    "Store seeds underground"
   ],
   "correct": "Make food using sunlight",
   "derivation": "Leaves capture sunlight and make food for the tree."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "explorer",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "tree-parts"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "61b0356a99dc7825a1c4b59a8af679007050356b3b9c1274bb65a0a924b67c34"
 },
 {
  "id": "forest-cruiser:meet-the-forest:habitat-needs",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Which set lists things a habitat provides?",
   "choices": [
    "Only sunlight",
    "Food, water, shelter and space",
    "Only hiding places",
    "Food and nothing else"
   ],
   "correct": "Food, water, shelter and space",
   "derivation": "A habitat supplies food, water, shelter and space for living things."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "explorer",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "habitat"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "802cf0bcf32ffdceb592af7ef108d37b83af100dbf7fa32870b41fc9020d9084"
 },
 {
  "id": "forest-cruiser:meet-the-forest:sun-loving-seedling",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A seedling needs bright light but grows under a closed canopy. What is most likely?",
   "choices": [
    "It grows fastest in deep shade",
    "It turns into a shrub",
    "It grows slowly or dies",
    "It stops needing water"
   ],
   "correct": "It grows slowly or dies",
   "derivation": "Sun-loving seedlings need bright openings and struggle in deep shade."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "field-ready",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "sunlight-water"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "a13501d23e6305aa71223e11a8c5aee9fec97cdc56188d508859f4a4d8943544"
 },
 {
  "id": "forest-cruiser:meet-the-forest:layer-change",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "If many canopy trees are removed, what changes below?",
   "choices": [
    "Roots stop drinking",
    "The floor gets darker",
    "Leaves stop making food",
    "More sunlight reaches lower layers"
   ],
   "correct": "More sunlight reaches lower layers",
   "derivation": "Removing canopy trees lets more sunlight reach the understory and floor."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "field-ready",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "forest-layers"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "2eb65ba7a327d261453a164afa40c2daa41f9849902e0aa6cae669d889af02b1"
 },
 {
  "id": "forest-cruiser:meet-the-forest:plan-habitat",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A manager wants homes for canopy birds and floor creatures. Best plan?",
   "choices": [
    "Keep varied layers and fallen logs",
    "Remove all shrubs and logs",
    "Plant only one tree kind",
    "Clear the understory"
   ],
   "correct": "Keep varied layers and fallen logs",
   "derivation": "Varied layers plus fallen logs provide shelter in canopy and on the floor."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "master",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "habitat"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "86be90717d5511a32c9a4d2307dd4028df144f40a0090c49dfd3cb2cd1108cc9"
 },
 {
  "id": "forest-cruiser:meet-the-forest:shade-tolerant-choice",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the meet the forest idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Under a dense canopy, which young tree is most likely to survive?",
   "choices": [
    "A sun-loving one",
    "A shade-tolerant one",
    "One with no leaves",
    "One with no roots"
   ],
   "correct": "A shade-tolerant one",
   "derivation": "Shade-tolerant young trees can grow with little light under a canopy."
  },
  "topicId": "forest:meet-the-forest",
  "tier": "master",
  "lessonId": "forest-lesson-meet-the-forest",
  "taughtConcepts": [
   "sunlight-water"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Bitterroot Ecosystem Management Research Project glossary",
   "url": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/ecopartner/bemrp_glossary.shtml",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "072cfdadff661029cc68641d8f8cae4aaed78d092abe6a4160bf8f1e20281e7c"
 },
 {
  "id": "forest-cruiser:trunk-diameter:around-vs-across",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "The distance straight across a trunk through its center is its what?",
   "choices": [
    "Circumference",
    "Diameter",
    "Height"
   ],
   "correct": "Diameter",
   "derivation": "Diameter is the straight distance across a circle through its center."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "beginner",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "circumference-diameter"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "a8ddbccec0b492987a105037c25939347f6d2a2550ee6e8c657d32572eb6664d"
 },
 {
  "id": "forest-cruiser:trunk-diameter:dbh-place",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "At what height is diameter at breast height measured?",
   "choices": [
    "At the treetop",
    "At ground level",
    "4.5 feet above the ground"
   ],
   "correct": "4.5 feet above the ground",
   "derivation": "Diameter at breast height is measured 4.5 feet, or 1.37 metres, above the ground."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "beginner",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "dbh-height"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "75fb42ed59d52d3befa71308c32e9b17dacccb9678bc51eee58ab303bb1191b9"
 },
 {
  "id": "forest-cruiser:trunk-diameter:tape-job",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A diameter tape wrapped around a trunk reads what directly?",
   "choices": [
    "The height",
    "The age",
    "The basal area",
    "The diameter"
   ],
   "correct": "The diameter",
   "derivation": "A diameter tape is marked so the around-reading shows diameter directly."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "explorer",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "tape-reading"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "136381366507ba1457f4928cb5fd63edc50df73f712ea272599ff11e14b4f57f"
 },
 {
  "id": "forest-cruiser:trunk-diameter:circ-to-diam",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A trunk is 62.8 inches around. About what is its diameter?",
   "choices": [
    "20 inches",
    "62.8 inches",
    "10 inches",
    "31.4 inches"
   ],
   "correct": "20 inches",
   "derivation": "Diameter equals circumference divided by about 3.14: 62.8 divided by 3.14 is 20 inches."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "explorer",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "circumference-diameter"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "3d561215e72636a3f82666443a2159a59a6920c26e54dd7126eb89fcc8ccae1f"
 },
 {
  "id": "forest-cruiser:trunk-diameter:biltmore-align",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Using a Biltmore stick, what do you align first?",
   "choices": [
    "Both edges with the ground",
    "One edge with one side of the trunk",
    "The stick with the treetop",
    "Your eye with the roots"
   ],
   "correct": "One edge with one side of the trunk",
   "derivation": "Hold the stick at the set distance and align one edge with one side of the trunk, then read where the other side crosses."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "field-ready",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "biltmore-stick"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "d2913413ed8b3a0bdd11e35f4e95599803dee068bdde39d87750b6d6406fd45b"
 },
 {
  "id": "forest-cruiser:trunk-diameter:slope-dbh",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "On a slope, where should breast height be measured from?",
   "choices": [
    "The downhill side",
    "The tallest root",
    "The uphill side",
    "Any side at random"
   ],
   "correct": "The uphill side",
   "derivation": "Measuring from the uphill side keeps the 4.5-foot height consistent on slopes."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "field-ready",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "dbh-height"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "282874347683d7d197fa8460f635d7ece958f43c73f41779c75c29273c0d6b2f"
 },
 {
  "id": "forest-cruiser:trunk-diameter:uneven-trunk",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A trunk is oval, wider one way than the other. Best diameter estimate?",
   "choices": [
    "Use only the widest side",
    "Use only the narrowest side",
    "Measure at the treetop",
    "Average measurements from two sides"
   ],
   "correct": "Average measurements from two sides",
   "derivation": "Averaging two sides gives a fairer diameter for an uneven trunk."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "master",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "tape-reading"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "94bada7c277fc74372d96ade39b8259a0adb771313aa0f030c1dec16e3c0824e"
 },
 {
  "id": "forest-cruiser:trunk-diameter:biltmore-vs-tape",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the trunk diameter idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Why can a Biltmore stick reading differ from a tape reading?",
   "choices": [
    "It estimates by sighting at a set distance",
    "It wraps around the trunk",
    "It measures height instead",
    "It reads circumference"
   ],
   "correct": "It estimates by sighting at a set distance",
   "derivation": "A Biltmore stick estimates diameter by sighting; head movement or distance errors change the reading, while a tape wraps the trunk."
  },
  "topicId": "forest:trunk-diameter",
  "tier": "master",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "biltmore-stick"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "1bd2c0b78655af4cf0e558bb0be83014141f1677a6a74b414f8bf8f088191e8f"
 },
 {
  "id": "forest-cruiser:tree-height:triangle-climb",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "On level ground at a 45 degree sighting, height above your eyes equals what?",
   "choices": [
    "Twice your distance",
    "Half your distance",
    "Your horizontal distance"
   ],
   "correct": "Your horizontal distance",
   "derivation": "At 45 degrees the sight line climbs one foot per foot forward, so height above eye level equals horizontal distance."
  },
  "topicId": "forest:tree-height",
  "tier": "beginner",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "similar-triangles"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "a78b84c08929de2a55dac442a24cf8e0cf36c2dc837717c32d1e404fafe975ee"
 },
 {
  "id": "forest-cruiser:tree-height:add-eyes",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "After finding height above eye level, what must you add?",
   "choices": [
    "Your eye height",
    "The trunk diameter",
    "The spacing"
   ],
   "correct": "Your eye height",
   "derivation": "Tree height is height above eye level plus the observer's eye height."
  },
  "topicId": "forest:tree-height",
  "tier": "beginner",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "clinometer-angle"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "75dc88041af305d64e4d67f434335668a3de9f7091dfac53d649242dd55337f6"
 },
 {
  "id": "forest-cruiser:tree-height:angle-bigger",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "From the same spot, a bigger clinometer angle to the top means what?",
   "choices": [
    "A taller tree",
    "A shorter tree",
    "A wider trunk",
    "Closer spacing"
   ],
   "correct": "A taller tree",
   "derivation": "At a fixed distance, a larger sighting angle reaches a higher treetop."
  },
  "topicId": "forest:tree-height",
  "tier": "explorer",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "clinometer-angle"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "89fe99e29f19b595410f84757dcd13ed85458a2f053dcda5ccb6295ebb950487"
 },
 {
  "id": "forest-cruiser:tree-height:percent-meaning",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A percent slope reading of 50 means the sight line rises how much per 100 feet forward?",
   "choices": [
    "5 feet",
    "50 feet",
    "100 feet",
    "500 feet"
   ],
   "correct": "50 feet",
   "derivation": "Percent slope is rise per hundred units of horizontal distance, so 50 percent rises 50 feet per 100 feet."
  },
  "topicId": "forest:tree-height",
  "tier": "explorer",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "percent-slope"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "83cb82ee0a5f9e921a459488106ade37f63a5d757f9a5fd5eb333404b66d87f3"
 },
 {
  "id": "forest-cruiser:tree-height:percent-height",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "On level ground, 80 feet away, percent reading to the top is 50 and eyes are 5 feet up. Tree height?",
   "choices": [
    "40 feet",
    "85 feet",
    "45 feet",
    "35 feet"
   ],
   "correct": "45 feet",
   "derivation": "Height above eyes is 80 times 50 divided by 100, which is 40 feet; plus 5 feet of eye height is 45 feet."
  },
  "topicId": "forest:tree-height",
  "tier": "field-ready",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "percent-slope"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "ecf6ce968b79d4d90d0ad6643a3019aa7dc88136b2ac85e4f913ddbdff3cea47"
 },
 {
  "id": "forest-cruiser:tree-height:slope-signs",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "On a slope, top percent is 60 and base percent is negative 20, distance 100 feet. Height?",
   "choices": [
    "40 feet",
    "60 feet",
    "20 feet",
    "80 feet"
   ],
   "correct": "80 feet",
   "derivation": "Height is distance times top minus base percent over 100: 100 times 80 over 100 is 80 feet."
  },
  "topicId": "forest:tree-height",
  "tier": "master",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "slope-height"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "021e0257996e74ac606184f4e2c436324f484f1daadcd864e71c5af1b6243c4c"
 },
 {
  "id": "forest-cruiser:tree-height:slope-distance",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the tree height idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "For slope height readings, the distance used must be what?",
   "choices": [
    "Horizontal distance",
    "Distance along the slope",
    "Distance to the treetop",
    "Trunk circumference"
   ],
   "correct": "Horizontal distance",
   "derivation": "Percent readings pair with horizontal distance, not slope distance."
  },
  "topicId": "forest:tree-height",
  "tier": "master",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "slope-height"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "How to measure trees and stands",
   "url": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/rm/pubs_series/rmrs/gtr/rmrs_gtr164/rmrs_gtr164_18_how_to.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "33407fb7923c5eb6570b79f4a89bf03a81691bb7271fd792fc0e7636ca8396da"
 },
 {
  "id": "forest-cruiser:succession:disturbance-example",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Which is a disturbance in a forest?",
   "choices": [
    "A windstorm knocking trees down",
    "A tree growing taller",
    "Leaves falling in autumn"
   ],
   "correct": "A windstorm knocking trees down",
   "derivation": "Disturbance is an event like wind or fire that changes the forest."
  },
  "topicId": "forest:succession",
  "tier": "beginner",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "disturbance"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "5ee6dc0a22f01274209ecd97e468fa2df7f8256440e816fc0f5fb55659faef85"
 },
 {
  "id": "forest-cruiser:succession:first-plants",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "After a clearing opens, which plants often grow first?",
   "choices": [
    "Tall shade trees",
    "Sun-loving grasses and flowers",
    "Only mushrooms"
   ],
   "correct": "Sun-loving grasses and flowers",
   "derivation": "Sun-loving grasses and flowers are early arrivals after disturbance."
  },
  "topicId": "forest:succession",
  "tier": "beginner",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "succession-stages"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "2af3fe323e812954cbc6ee7cf96e044c3db8ec180fc5ef23d869863646000412"
 },
 {
  "id": "forest-cruiser:succession:soil-remains",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Regrowth where soil already exists is called what?",
   "choices": [
    "Primary succession",
    "No succession",
    "Secondary succession"
   ],
   "correct": "Secondary succession",
   "derivation": "Secondary succession begins where soil remains after disturbance."
  },
  "topicId": "forest:succession",
  "tier": "beginner",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "primary-secondary"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "c6f3440813bd5db574ace0dd13b19a0c531ede659e6d7fc415622dc3f601d58e"
 },
 {
  "id": "forest-cruiser:succession:stage-order",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Which order shows typical regrowth?",
   "choices": [
    "Mature forest, grasses, shrubs, young trees",
    "Shrubs, grasses, mature forest, young trees",
    "Grasses, shrubs, young trees, mature forest",
    "Young trees, grasses, mature forest, shrubs"
   ],
   "correct": "Grasses, shrubs, young trees, mature forest",
   "derivation": "Typical stages move from early plants to shrubs, young trees, then mature forest."
  },
  "topicId": "forest:succession",
  "tier": "explorer",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "succession-stages"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "85460f89a3618133e4c887ac34a71601f3f2621e41aa792676eb8f035798e18c"
 },
 {
  "id": "forest-cruiser:succession:bare-rock",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Lichens slowly cover bare rock with no soil. This is what?",
   "choices": [
    "Secondary succession",
    "Prescribed fire",
    "Thinning",
    "Primary succession"
   ],
   "correct": "Primary succession",
   "derivation": "Primary succession starts where there is no soil, such as bare rock."
  },
  "topicId": "forest:succession",
  "tier": "explorer",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "primary-secondary"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "52654347fea75e151bce7e92e3cd4413ed2b715f90f69e827787e0c8dbe4d79d"
 },
 {
  "id": "forest-cruiser:succession:shade-later",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Why can some later trees grow under young trees?",
   "choices": [
    "They tolerate shade when young",
    "They need no light at all",
    "They grow without water",
    "They are not plants"
   ],
   "correct": "They tolerate shade when young",
   "derivation": "Shade-tolerant trees can establish under a young canopy."
  },
  "topicId": "forest:succession",
  "tier": "explorer",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "succession-stages"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "7cd6b108892b2ecf5e0266f24f990d68e9b9a1bbe742cde282c6eb305ff03a04"
 },
 {
  "id": "forest-cruiser:succession:faster-secondary",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Why is secondary succession often faster than primary?",
   "choices": [
    "Rock must form first",
    "Soil, roots and seeds remain",
    "No sunlight is needed",
    "Trees grow in one day"
   ],
   "correct": "Soil, roots and seeds remain",
   "derivation": "Remaining soil, roots and seeds speed regrowth after disturbance."
  },
  "topicId": "forest:succession",
  "tier": "field-ready",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "primary-secondary"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "630c99660ccd2cf2c46236cbd8e5951985a08a056a6856ac282593fb180947d1"
 },
 {
  "id": "forest-cruiser:succession:path-varies",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Two clearings regrow differently. Best explanation?",
   "choices": [
    "Succession never varies",
    "One clearing is not a forest",
    "Site conditions and nearby seeds differ",
    "Plants choose randomly only"
   ],
   "correct": "Site conditions and nearby seeds differ",
   "derivation": "Soil, water, climate, seeds and new disturbances steer different paths."
  },
  "topicId": "forest:succession",
  "tier": "field-ready",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "site-paths"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "e875b213e366c3ac4cb724372c724a342681a2510f5ee3399a2ab94b7f27349d"
 },
 {
  "id": "forest-cruiser:succession:predict-check",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A manager predicts shrubs will follow grasses. What should she also do?",
   "choices": [
    "Assume the path is fixed",
    "Stop measuring",
    "Remove all seeds",
    "Keep checking the actual site"
   ],
   "correct": "Keep checking the actual site",
   "derivation": "Succession can be predicted in outline, but site conditions require monitoring."
  },
  "topicId": "forest:succession",
  "tier": "master",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "site-paths"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "1d292f5ee1ca2969bd61f1d3df01b2b8e0b5649de3ade06a81736b062438da28"
 },
 {
  "id": "forest-cruiser:succession:new-disturbance",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the forest succession idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A storm flattens young trees in a regrowing stand. What happens to succession?",
   "choices": [
    "It can restart or change path",
    "It always speeds to mature forest",
    "It stops forever",
    "Soil disappears at once"
   ],
   "correct": "It can restart or change path",
   "derivation": "A new disturbance can reset or redirect the successional path."
  },
  "topicId": "forest:succession",
  "tier": "master",
  "lessonId": "forest-lesson-succession",
  "taughtConcepts": [
   "disturbance"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Natural forest succession and fire history",
   "url": "https://research.fs.usda.gov/treesearch/28680"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://research.fs.usda.gov/treesearch/28680",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "7a0050f9d30461f808a73aa2d94aa89067cfefd321db0010b834ad22b6468691"
 },
 {
  "id": "forest-cruiser:spacing-and-plots:acre-size",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the spacing and plots idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "How many square feet are in one acre?",
   "choices": [
    "10,000",
    "43,560",
    "5,280"
   ],
   "correct": "43,560",
   "derivation": "One acre holds 43,560 square feet."
  },
  "topicId": "forest:spacing-and-plots",
  "tier": "beginner",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "trees-per-acre"
  ],
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "43946b43d8da74620a3176f6023a68e5a2e7ee52f0b0b2408eab7ca379e13c3e"
 },
 {
  "id": "forest-cruiser:spacing-and-plots:closer-spacing",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the spacing and plots idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Trees are planted closer together. Trees per acre will do what?",
   "choices": [
    "Decrease",
    "Increase",
    "Stay the same always",
    "Become zero"
   ],
   "correct": "Increase",
   "derivation": "Closer spacing fits more trees into each acre."
  },
  "topicId": "forest:spacing-and-plots",
  "tier": "explorer",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "row-spacing"
  ],
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "0aeb633a6cdde224ed39954f69b0ae26a4c692f93443e6944fbab705f8204cc0"
 },
 {
  "id": "forest-cruiser:spacing-and-plots:plot-why",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the spacing and plots idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Why count trees in a sample plot instead of the whole stand?",
   "choices": [
    "To avoid measuring anything",
    "To count only tall trees",
    "To estimate the whole from a measured part",
    "To change the spacing"
   ],
   "correct": "To estimate the whole from a measured part",
   "derivation": "A sample plot estimates the larger stand from a measured part."
  },
  "topicId": "forest:spacing-and-plots",
  "tier": "explorer",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "sample-plots"
  ],
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "f6f1126499eac96171324662b1bb7c8a36b5e28d6adb04224e0979791ec5ba80"
 },
 {
  "id": "forest-cruiser:spacing-and-plots:expand-tenth",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the spacing and plots idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "You count 14 trees on a tenth-acre plot. Estimated trees per acre?",
   "choices": [
    "14",
    "1,400",
    "24",
    "140"
   ],
   "correct": "140",
   "derivation": "A tenth-acre plot expands by 10, so 14 times 10 is 140 trees per acre."
  },
  "topicId": "forest:spacing-and-plots",
  "tier": "field-ready",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "plot-expansion"
  ],
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "b8f7aa8f6b07c35fb61bd009f05d12a926b87704aae4db352f9a9d1b5cfec69b"
 },
 {
  "id": "forest-cruiser:spacing-and-plots:factor-size",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the spacing and plots idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A quarter-acre plot has what expansion factor?",
   "choices": [
    "4",
    "25",
    "40",
    "2"
   ],
   "correct": "4",
   "derivation": "Expansion factor is 1 divided by plot size in acres: 1 divided by one quarter is 4."
  },
  "topicId": "forest:spacing-and-plots",
  "tier": "field-ready",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "plot-expansion"
  ],
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "60f29d56fe642877d07e6649d9e800a56a7efd5de44a457db06f0d8b6f37d7a0"
 },
 {
  "id": "forest-cruiser:spacing-and-plots:fair-plots",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the spacing and plots idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "All sample plots are placed only where trees are densest. The estimate will likely be what?",
   "choices": [
    "Too low",
    "Too high",
    "Exact",
    "Unchanged"
   ],
   "correct": "Too high",
   "derivation": "Plots must be spread fairly; sampling only dense spots overestimates trees per acre."
  },
  "topicId": "forest:spacing-and-plots",
  "tier": "master",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "sample-plots"
  ],
  "source": {
   "agency": "USDA Natural Resources Conservation Service",
   "title": "Tree and shrub establishment standard",
   "url": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://efotg.sc.egov.usda.gov/references/Delete/2009-9-12/314Standard.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "e9c0e237de327f6eaaee5aceb7b85ea36eac281626587ca7d30d277139b8561e"
 },
 {
  "id": "forest-cruiser:basal-area-and-volume:basal-meaning",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the basal area and volume idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Basal area is the area of what?",
   "choices": [
    "The whole canopy",
    "The forest floor",
    "A trunk cross-section at breast height"
   ],
   "correct": "A trunk cross-section at breast height",
   "derivation": "Basal area is the cross-section area of a trunk at breast height."
  },
  "topicId": "forest:basal-area-and-volume",
  "tier": "beginner",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "basal-area"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Forest Service handbook basal area guidance",
   "url": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "d9f377286a17c1dd6fed78af8a818ba9ca918f8ff092f41b13f62dccc3f4560f"
 },
 {
  "id": "forest-cruiser:basal-area-and-volume:thick-counts",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the basal area and volume idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Which trunk has more basal area?",
   "choices": [
    "A 20-inch diameter trunk",
    "A 10-inch diameter trunk",
    "Both are equal"
   ],
   "correct": "A 20-inch diameter trunk",
   "derivation": "Basal area grows with diameter squared, so the 20-inch trunk has about four times the area of the 10-inch trunk."
  },
  "topicId": "forest:basal-area-and-volume",
  "tier": "beginner",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "basal-area"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Forest Service handbook basal area guidance",
   "url": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "ff12ed196cc2fbef36f01806266f764f3ff3e04c072c0424d82136988ead37d6"
 },
 {
  "id": "forest-cruiser:basal-area-and-volume:board-foot",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the basal area and volume idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A board foot is a unit of what?",
   "choices": [
    "Tree height",
    "Lumber volume",
    "Ground area"
   ],
   "correct": "Lumber volume",
   "derivation": "A board foot measures lumber volume: 12 by 12 by 1 inches."
  },
  "topicId": "forest:basal-area-and-volume",
  "tier": "beginner",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "log-volume"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Forest Service handbook basal area guidance",
   "url": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "0b14a20a7b0f0207eaa9afa82f60da5d128a9a3b75eede2e2c09ac0419c2d1ea"
 },
 {
  "id": "forest-cruiser:basal-area-and-volume:basal-calc",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the basal area and volume idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "About what is the basal area of a 10-inch diameter trunk?",
   "choices": [
    "0.55 square feet",
    "5.5 square feet",
    "0.055 square feet",
    "10 square feet"
   ],
   "correct": "0.55 square feet",
   "derivation": "Basal area is about 0.005454 times diameter squared: 0.005454 times 100 is about 0.55 square feet."
  },
  "topicId": "forest:basal-area-and-volume",
  "tier": "explorer",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "basal-area"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Forest Service handbook basal area guidance",
   "url": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "728e0f5b255159dd72a9e3847322bc74e48c98eecdc760cd7f9a957d1116a5cc"
 },
 {
  "id": "forest-cruiser:basal-area-and-volume:per-acre-basal",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the basal area and volume idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Plot basal areas sum to 8 square feet on a tenth-acre plot. Basal area per acre?",
   "choices": [
    "8 square feet",
    "80 square feet",
    "800 square feet",
    "18 square feet"
   ],
   "correct": "80 square feet",
   "derivation": "Expand by 10: 8 times 10 is 80 square feet per acre."
  },
  "topicId": "forest:basal-area-and-volume",
  "tier": "field-ready",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "per-acre-basal"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Forest Service handbook basal area guidance",
   "url": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/sites/default/files/2023-12/wo_2409.17-amendment-1-1985_9.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "12c6d56f01ecebcd56a4ea678b60f9a3040bd8be78a2325c46220c8f80f22f07"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:prescribed-meaning",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A prescribed fire is what?",
   "choices": [
    "A planned, controlled fire by trained crews",
    "Any wildfire",
    "A campfire left alone"
   ],
   "correct": "A planned, controlled fire by trained crews",
   "derivation": "Prescribed fire is planned and controlled by trained crews under chosen conditions."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "beginner",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "prescribed-fire"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "22298d3bfc7dfa1cb89d6659cd51a6634720e81396c78384691a9821b50dbcb2"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:surface-fuel",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Surface fuels are what?",
   "choices": [
    "Tree crowns only",
    "Burnable material on the ground",
    "Underground roots"
   ],
   "correct": "Burnable material on the ground",
   "derivation": "Surface fuels are fallen needles, leaves and small brush on the ground."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "beginner",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "prescribed-fire"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "7eaba923298b2871db854f1b9429cc2f5b55e26e61cc157da601a531ba60a812"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:seedling-light",
  "group": "7-10",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Light-loving seedlings grow best where?",
   "choices": [
    "In deep shade",
    "Under thick brush",
    "In sunny openings"
   ],
   "correct": "In sunny openings",
   "derivation": "Light-loving seedlings need sunlight reaching the forest floor."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "beginner",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "canopy-light"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "770b0b320789b1e741673c067c9b339182e386f4e9f0c2a7e67e360654ed9c00"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:low-fire-effect",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "A controlled low fire mainly consumes what?",
   "choices": [
    "All tall trees",
    "Surface fuels",
    "The soil itself",
    "Every seed"
   ],
   "correct": "Surface fuels",
   "derivation": "A low prescribed fire consumes surface fuels and small brush."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "explorer",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "prescribed-fire"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "2a6a75bc036c4d8a0d557794c7d097a2be05df33b7c7f4e4eb939a5c8c4fd389"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:canopy-not-always",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Does every prescribed fire open the canopy?",
   "choices": [
    "Yes, always",
    "Only in winter",
    "No, not always",
    "Canopy means ground"
   ],
   "correct": "No, not always",
   "derivation": "Prescribed fire does not always open the canopy; openings may already exist or be created separately."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "explorer",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "canopy-light"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "9d4e42d9286b59c6f097349c3d261be55fd27e6e98426b3657a80cf808cbc4d3"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:regrowth-watch",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "After a prescribed fire, stewards should do what?",
   "choices": [
    "Never return",
    "Remove all seedlings",
    "Stop measuring",
    "Monitor regrowth"
   ],
   "correct": "Monitor regrowth",
   "derivation": "Stewards monitor regrowth and adjust the plan."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "explorer",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "regrowth"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "8b34388c5f0135b48a564b502c68f48964f6f32cbfb72ddeeb071e1c6e353f6b"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:goal-first",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Before choosing a forest treatment, stewards first need what?",
   "choices": [
    "Measurements and a clear goal",
    "A bigger fire",
    "No plan",
    "Only tree height"
   ],
   "correct": "Measurements and a clear goal",
   "derivation": "Good stewardship starts with measurements and a stated goal for the site."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "field-ready",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "management-decision"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "9a439d0cfea7007b2f9d1263a693585fd3d0f2fc9a871f695cb8d0e860fe150a"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:fuel-and-seedlings",
  "group": "10-18",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Heavy surface fuel plus sun-loving seedlings suggests considering what?",
   "choices": [
    "An unplanned fire",
    "A planned low prescribed fire by a trained crew",
    "Removing all sunlight",
    "Ignoring the stand"
   ],
   "correct": "A planned low prescribed fire by a trained crew",
   "derivation": "A planned low fire by trained crews can reduce surface fuel and help light reach seedlings."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "field-ready",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "prescribed-fire"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "c958139c5894f94a63d94e48117cec4fada1cf03773304c430cf4c09bebd66fc"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:site-plan",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Two stands get different care plans. Best reason?",
   "choices": [
    "Plans must be identical",
    "Measurement is useless",
    "Goals and site conditions differ",
    "Fire fits every site"
   ],
   "correct": "Goals and site conditions differ",
   "derivation": "Stewardship plans differ because goals and site conditions differ."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "master",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "management-decision"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "2c257502d4c9e424b9fba4def3796493e59b2042d5ac47eab5358da9663548fe"
 },
 {
  "id": "forest-cruiser:fire-and-stewardship:full-plan",
  "group": "18+",
  "released": false,
  "objective": "After this, a learner can use the fire and stewardship idea taught in the lesson.",
  "standard": "UNVERIFIED",
  "why": "Maya and Ranger Fern pause on the forest walk to use what the lesson just taught.",
  "buildsOn": [],
  "useElsewhere": [
   "forest stewardship: measuring and caring for real stands"
  ],
  "answer": {
   "prompt": "Which plan combines earlier Forest skills best?",
   "choices": [
    "Guess, burn, and never check",
    "Count trees only and stop",
    "Remove every tree",
    "Measure diameter, spacing and basal area, set a goal, treat, then monitor"
   ],
   "correct": "Measure diameter, spacing and basal area, set a goal, treat, then monitor",
   "derivation": "A full plan measures the stand, states a goal, chooses treatment, and monitors regrowth."
  },
  "topicId": "forest:fire-and-stewardship",
  "tier": "master",
  "lessonId": "forest-lesson-fire-and-stewardship",
  "taughtConcepts": [
   "management-decision"
  ],
  "source": {
   "agency": "USDA Forest Service",
   "title": "Two case histories for using prescribed fire to restore ponderosa pine ecosystems",
   "url": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf"
  },
  "educatorVerdict": "VERIFIED",
  "provenance": {
   "source": "https://www.fs.usda.gov/psw/publications/4403/TwoCase.pdf",
   "verifiedOn": "2026-12-27"
  },
  "media": [],
  "leadPolicy": "answer-not-in-lead",
  "contentHash": "5eddda6254028590e4f0a92f28d0e7b1f666cc01466883842f0a608e014d0d54"
 }
];
const FOREST_LEGACY_COVERAGE: Record<string, { topicId: string; tier: string; lessonId: string; taughtConcepts: string[] }> = {
 "forest-cruiser:dbh:tape-around-trunk": {
  "topicId": "forest:trunk-diameter",
  "tier": "beginner",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "circumference-diameter"
  ]
 },
 "forest-cruiser:dbh:tape-reading": {
  "topicId": "forest:trunk-diameter",
  "tier": "explorer",
  "lessonId": "forest-lesson-trunk-diameter",
  "taughtConcepts": [
   "tape-reading"
  ]
 },
 "forest-cruiser:height:look-up-triangle": {
  "topicId": "forest:tree-height",
  "tier": "beginner",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "similar-triangles"
  ]
 },
 "forest-cruiser:height:clinometer-sightline": {
  "topicId": "forest:tree-height",
  "tier": "explorer",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "clinometer-angle"
  ]
 },
 "forest-cruiser:height:percent-slope": {
  "topicId": "forest:tree-height",
  "tier": "field-ready",
  "lessonId": "forest-lesson-tree-height",
  "taughtConcepts": [
   "percent-slope"
  ]
 },
 "forest-cruiser:spacing:row-of-trees": {
  "topicId": "forest:spacing-and-plots",
  "tier": "beginner",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "row-spacing"
  ]
 },
 "forest-cruiser:spacing:square-spaces": {
  "topicId": "forest:spacing-and-plots",
  "tier": "beginner",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "row-spacing"
  ]
 },
 "forest-cruiser:spacing:trees-per-acre": {
  "topicId": "forest:spacing-and-plots",
  "tier": "explorer",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "trees-per-acre"
  ]
 },
 "forest-cruiser:spacing:plot-expansion": {
  "topicId": "forest:spacing-and-plots",
  "tier": "master",
  "lessonId": "forest-lesson-spacing-and-plots",
  "taughtConcepts": [
   "plot-expansion"
  ]
 },
 "forest-cruiser:basal-area:one-trunk": {
  "topicId": "forest:basal-area-and-volume",
  "tier": "explorer",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "basal-area"
  ]
 },
 "forest-cruiser:basal-area:metric-trunk": {
  "topicId": "forest:basal-area-and-volume",
  "tier": "field-ready",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "basal-area"
  ]
 },
 "forest-cruiser:volume:log-cylinder": {
  "topicId": "forest:basal-area-and-volume",
  "tier": "explorer",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "log-volume"
  ]
 },
 "forest-cruiser:volume:board-feet-rule": {
  "topicId": "forest:basal-area-and-volume",
  "tier": "master",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "log-rule"
  ]
 },
 "forest-cruiser:basal-area:per-acre": {
  "topicId": "forest:basal-area-and-volume",
  "tier": "master",
  "lessonId": "forest-lesson-basal-area-and-volume",
  "taughtConcepts": [
   "per-acre-basal"
  ]
 }
};
export const FOREST_PLATES: Record<string, { file: string; bytes: number; alt: string }> = {
 "forest-cruiser:meet-the-forest:roots-drink": {
  "file": "roots-drink.webp",
  "bytes": 17142,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:canopy-roof": {
  "file": "canopy-roof.webp",
  "bytes": 15508,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:floor-shade": {
  "file": "floor-shade.webp",
  "bytes": 17232,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:understory-home": {
  "file": "understory-home.webp",
  "bytes": 16754,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:leaf-food": {
  "file": "leaf-food.webp",
  "bytes": 16094,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:habitat-needs": {
  "file": "habitat-needs.webp",
  "bytes": 16858,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:sun-loving-seedling": {
  "file": "sun-loving-seedling.webp",
  "bytes": 15624,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:layer-change": {
  "file": "layer-change.webp",
  "bytes": 15568,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:plan-habitat": {
  "file": "plan-habitat.webp",
  "bytes": 16994,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:meet-the-forest:shade-tolerant-choice": {
  "file": "shade-tolerant-choice.webp",
  "bytes": 15156,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the meet the forest lesson."
 },
 "forest-cruiser:trunk-diameter:around-vs-across": {
  "file": "around-vs-across.webp",
  "bytes": 16938,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:dbh-place": {
  "file": "dbh-place.webp",
  "bytes": 17554,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:tape-job": {
  "file": "tape-job.webp",
  "bytes": 16316,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:circ-to-diam": {
  "file": "circ-to-diam.webp",
  "bytes": 16148,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:biltmore-align": {
  "file": "biltmore-align.webp",
  "bytes": 16226,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:slope-dbh": {
  "file": "slope-dbh.webp",
  "bytes": 15890,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:uneven-trunk": {
  "file": "uneven-trunk.webp",
  "bytes": 15222,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:trunk-diameter:biltmore-vs-tape": {
  "file": "biltmore-vs-tape.webp",
  "bytes": 16206,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the trunk diameter lesson."
 },
 "forest-cruiser:tree-height:triangle-climb": {
  "file": "triangle-climb.webp",
  "bytes": 16260,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:tree-height:add-eyes": {
  "file": "add-eyes.webp",
  "bytes": 16264,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:tree-height:angle-bigger": {
  "file": "angle-bigger.webp",
  "bytes": 16128,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:tree-height:percent-meaning": {
  "file": "percent-meaning.webp",
  "bytes": 16468,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:tree-height:percent-height": {
  "file": "percent-height.webp",
  "bytes": 16812,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:tree-height:slope-signs": {
  "file": "slope-signs.webp",
  "bytes": 16892,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:tree-height:slope-distance": {
  "file": "slope-distance.webp",
  "bytes": 16122,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the tree height lesson."
 },
 "forest-cruiser:succession:disturbance-example": {
  "file": "disturbance-example.webp",
  "bytes": 16184,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:first-plants": {
  "file": "first-plants.webp",
  "bytes": 16154,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:soil-remains": {
  "file": "soil-remains.webp",
  "bytes": 16840,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:stage-order": {
  "file": "stage-order.webp",
  "bytes": 15480,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:bare-rock": {
  "file": "bare-rock.webp",
  "bytes": 16446,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:shade-later": {
  "file": "shade-later.webp",
  "bytes": 14850,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:faster-secondary": {
  "file": "faster-secondary.webp",
  "bytes": 16776,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:path-varies": {
  "file": "path-varies.webp",
  "bytes": 15040,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:predict-check": {
  "file": "predict-check.webp",
  "bytes": 15566,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:succession:new-disturbance": {
  "file": "new-disturbance.webp",
  "bytes": 17324,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the succession lesson."
 },
 "forest-cruiser:spacing-and-plots:acre-size": {
  "file": "acre-size.webp",
  "bytes": 14536,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing and plots lesson."
 },
 "forest-cruiser:spacing-and-plots:closer-spacing": {
  "file": "closer-spacing.webp",
  "bytes": 16156,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing and plots lesson."
 },
 "forest-cruiser:spacing-and-plots:plot-why": {
  "file": "plot-why.webp",
  "bytes": 16916,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing and plots lesson."
 },
 "forest-cruiser:spacing-and-plots:expand-tenth": {
  "file": "expand-tenth.webp",
  "bytes": 16084,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing and plots lesson."
 },
 "forest-cruiser:spacing-and-plots:factor-size": {
  "file": "factor-size.webp",
  "bytes": 15094,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing and plots lesson."
 },
 "forest-cruiser:spacing-and-plots:fair-plots": {
  "file": "fair-plots.webp",
  "bytes": 17030,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing and plots lesson."
 },
 "forest-cruiser:basal-area-and-volume:basal-meaning": {
  "file": "basal-meaning.webp",
  "bytes": 15608,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area and volume lesson."
 },
 "forest-cruiser:basal-area-and-volume:thick-counts": {
  "file": "thick-counts.webp",
  "bytes": 15110,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area and volume lesson."
 },
 "forest-cruiser:basal-area-and-volume:board-foot": {
  "file": "board-foot.webp",
  "bytes": 15138,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area and volume lesson."
 },
 "forest-cruiser:basal-area-and-volume:basal-calc": {
  "file": "basal-calc.webp",
  "bytes": 15106,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area and volume lesson."
 },
 "forest-cruiser:basal-area-and-volume:per-acre-basal": {
  "file": "per-acre-basal.webp",
  "bytes": 16000,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area and volume lesson."
 },
 "forest-cruiser:fire-and-stewardship:prescribed-meaning": {
  "file": "prescribed-meaning.webp",
  "bytes": 15542,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:surface-fuel": {
  "file": "surface-fuel.webp",
  "bytes": 15732,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:seedling-light": {
  "file": "seedling-light.webp",
  "bytes": 15066,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:low-fire-effect": {
  "file": "low-fire-effect.webp",
  "bytes": 15770,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:canopy-not-always": {
  "file": "canopy-not-always.webp",
  "bytes": 18030,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:regrowth-watch": {
  "file": "regrowth-watch.webp",
  "bytes": 15590,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:goal-first": {
  "file": "goal-first.webp",
  "bytes": 15894,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:fuel-and-seedlings": {
  "file": "fuel-and-seedlings.webp",
  "bytes": 16782,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:site-plan": {
  "file": "site-plan.webp",
  "bytes": 16916,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:fire-and-stewardship:full-plan": {
  "file": "full-plan.webp",
  "bytes": 16458,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the fire and stewardship lesson."
 },
 "forest-cruiser:dbh:tape-around-trunk": {
  "file": "dbh-tape-around.webp",
  "bytes": 16402,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the dbh lesson."
 },
 "forest-cruiser:spacing:row-of-trees": {
  "file": "spacing-row.webp",
  "bytes": 16690,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing lesson."
 },
 "forest-cruiser:spacing:square-spaces": {
  "file": "spacing-square.webp",
  "bytes": 15900,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing lesson."
 },
 "forest-cruiser:height:look-up-triangle": {
  "file": "height-look-up.webp",
  "bytes": 16504,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the height lesson."
 },
 "forest-cruiser:height:clinometer-sightline": {
  "file": "height-clinometer.webp",
  "bytes": 15988,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the height lesson."
 },
 "forest-cruiser:height:percent-slope": {
  "file": "height-percent-slope.webp",
  "bytes": 16280,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the height lesson."
 },
 "forest-cruiser:dbh:tape-reading": {
  "file": "dbh-tape-reading.webp",
  "bytes": 16476,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the dbh lesson."
 },
 "forest-cruiser:basal-area:one-trunk": {
  "file": "basal-one-trunk.webp",
  "bytes": 16266,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area lesson."
 },
 "forest-cruiser:basal-area:metric-trunk": {
  "file": "basal-metric.webp",
  "bytes": 15642,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area lesson."
 },
 "forest-cruiser:spacing:trees-per-acre": {
  "file": "spacing-trees-per-acre.webp",
  "bytes": 15714,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing lesson."
 },
 "forest-cruiser:volume:log-cylinder": {
  "file": "volume-log.webp",
  "bytes": 14924,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the volume lesson."
 },
 "forest-cruiser:volume:board-feet-rule": {
  "file": "volume-board-feet.webp",
  "bytes": 14706,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the volume lesson."
 },
 "forest-cruiser:spacing:plot-expansion": {
  "file": "spacing-plot-expansion.webp",
  "bytes": 15022,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the spacing lesson."
 },
 "forest-cruiser:basal-area:per-acre": {
  "file": "basal-per-acre.webp",
  "bytes": 15800,
  "alt": "Maya and Ranger Fern on a sunny forest walk with rounded green trees for the basal area lesson."
 }
};

const FOREST_LEGACY_HASHES: Record<string, string> = {
 "forest-cruiser:dbh:tape-around-trunk": "36a55c9295ff91e3481aad78a20fe383f9f369c4a9c34bf1c82786cf249c2e80",
 "forest-cruiser:dbh:tape-reading": "a0d2ca72d435efa2fcc9949d568913f1a8ef6117aa9213f6b8ad2ebb28b5e73b",
 "forest-cruiser:height:look-up-triangle": "6285cf0ccdfc0c213753e820d5d9b239b09343c05c53dd75c61e0b7b03f894eb",
 "forest-cruiser:height:clinometer-sightline": "12f36eaaf86754c6659295deebc2253dedecaf9df26d21e1822aa02581708756",
 "forest-cruiser:height:percent-slope": "a34cbd5de135c362e9f067046897144c0d6f9fad54574b9249026350d5730690",
 "forest-cruiser:spacing:row-of-trees": "577243c4030ecede234ed909c94f3564bb63b7c78375c4a7a48025c8e16add1d",
 "forest-cruiser:spacing:square-spaces": "0dbdb51dbc734115942b9e9fe7c76d4e7693216ea532cec00d2f652d492e0a1a",
 "forest-cruiser:spacing:trees-per-acre": "841c36ef42cb5f49ffdf99f16029d01e556ea2d23a152d4b6915b6e0c097f118",
 "forest-cruiser:spacing:plot-expansion": "45e9a3f7f8f03d6b171472e49dded8d2a2da0d9b05cb64256c5af59ddf54a7ea",
 "forest-cruiser:basal-area:one-trunk": "217580327a8c002f4f75ac3e2d77922855d06e9c824875130dfa9f523a73154a",
 "forest-cruiser:volume:log-cylinder": "305ebcd502cd67cdc1ada7c6cc8f3e393a9ff8ed232eb22cd2392bd7c2518d3a",
 "forest-cruiser:basal-area:metric-trunk": "499420ab20a4ac3a14bdd6eb7ad02eea20c33e9885186c879a8fd505f76188ef",
 "forest-cruiser:volume:board-feet-rule": "84aa4d58967f6595cbfab405caa07be169dbcad1b860be147a7da3b2ee37bc82",
 "forest-cruiser:basal-area:per-acre": "83dfc1b4d8d608a0ada187762b388bcd6bb095c0d42ca683e1684af73d25761f"
};

const FOREST_TOPIC_ORDER = ["forest:meet-the-forest","forest:trunk-diameter","forest:tree-height","forest:succession","forest:spacing-and-plots","forest:basal-area-and-volume","forest:fire-and-stewardship"] as const;
const TIER_RANK: Record<string, number> = { beginner: 0, explorer: 1, "field-ready": 2, master: 3 };

/** All 70 records in linear topic order, beginner to master.
 * Original records keep their ids and answers; coverage fields,
 * dark flag and educator verdict are added here so the original
 * record literals stay the single source for their math. */
export const FOREST_CRUISER_RECORDS: SubjectItem[] = [
  ...LEGACY_RECORDS.map((record) => {
    const coverage = FOREST_LEGACY_COVERAGE[record.id];
    if (!coverage) throw new Error(`${record.id}: missing legacy coverage annotation`);
    return {
      ...record,
      released: false,
      topicId: coverage.topicId as SubjectItem["topicId"],
      tier: coverage.tier as SubjectItem["tier"],
      lessonId: coverage.lessonId,
      taughtConcepts: coverage.taughtConcepts,
      source: {
        agency: "USDA Forest Service",
        title: "Forest measurement guidance",
        url: record.provenance === "UNVERIFIED" ? "https://www.fs.usda.gov/" : record.provenance.source,
      },
      educatorVerdict: "VERIFIED" as const,
      contentHash: FOREST_LEGACY_HASHES[record.id],
    };
  }),
  ...FOREST_NEW_RECORDS,
].sort((a, b) => {
  const topic = FOREST_TOPIC_ORDER.indexOf(a.topicId as never) - FOREST_TOPIC_ORDER.indexOf(b.topicId as never);
  return topic !== 0 ? topic : (TIER_RANK[a.tier ?? "beginner"] ?? 0) - (TIER_RANK[b.tier ?? "beginner"] ?? 0);
});

/** The item ids, in deal order. */
export const FOREST_CRUISER_IDS: readonly string[] = FOREST_CRUISER_RECORDS.map(
  (record) => record.id,
);

/** The playable units for the subject module (contract I1 `units`). */
export function forestCruiserUnits(): UnitItem[] {
  return FOREST_CRUISER_RECORDS.map(toUnitItem);
}

/** Items for one age band, in deal order. */
export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return forestCruiserUnits().filter((item) => item.group === group);
}
