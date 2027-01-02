/** Original 14 Forest records + coverage + hashes. Split from items.ts (size). */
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
import type { SubjectItem } from "../../kit/subject-item.ts";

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


export const LEGACY_RECORDS: SubjectItem[] = [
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



export const FOREST_LEGACY_COVERAGE: Record<string, { topicId: string; tier: string; lessonId: string; taughtConcepts: string[] }> = {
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

export const FOREST_LEGACY_HASHES: Record<string, string> = {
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

