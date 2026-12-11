/**
 * Field Maps records — the single validated content source.
 *
 * Ships dark with the subject module (`released: false` on index.ts).
 * Screens read fieldMapsUnits(). answers.ts projects the stored answers.
 * Numeric answers are the rounded output of field-math.ts; validate.ts
 * checks that equality. Provenance is "UNVERIFIED" on every row: the
 * schema's other form is a verifiedOn date, and no educator date exists.
 * Public-domain sources and confidence live in SOURCES.md.
 *
 * Contours, streams, and distance only. No life-science content.
 */
import type { AgeGroup, UnitItem } from "../kit/types.ts";
import type { SubjectItem, SubjectAnswer } from "../math/items.ts";

export { SubjectItemSchema } from "../math/items.ts";
export type { SubjectItem, SubjectAnswer };

export const FIELD_MAPS_RECORDS: SubjectItem[] = [
  {
    id: "field-maps:contour:steep-or-gentle",
    group: "7-10",
    objective:
      "After this, a child can tell a steep slope from gentler ground by how close the contour lines sit, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "One hillside is drawn with lines packed tight. The other hillside is drawn with lines spread wide.",
    buildsOn: [],
    useElsewhere: ["geography: reading a hill on a paper map before you walk it"],
    answer: {
      prompt:
        "On a topographic map, lines of equal elevation packed close together show which kind of ground?",
      choices: ["A steep slope", "A gentle slope", "Level ground"],
      correct: "A steep slope",
      derivation:
        "Lines of equal elevation that sit close together mark a steep slope. Lines spread far apart mark gentler, more level ground.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:contour:interval-steps",
    group: "7-10",
    objective:
      "After this, a child can read the height of one contour step from two neighboring labels, and can name an index contour as every fifth line.",
    standard: "UNVERIFIED",
    why: "Labeled heights on neighboring lines tell you the size of one step.",
    buildsOn: ["field-maps:contour:steep-or-gentle"],
    useElsewhere: ["math: the difference between two labeled heights"],
    answer: {
      prompt:
        "Neighboring contour labels read 100 feet and 120 feet. How many feet is one step between them?",
      choices: ["20 feet", "100 feet", "120 feet"],
      correct: "20 feet",
      value: 20,
      derivation:
        "The step from 100 feet to 120 feet is 20 feet. That difference is the contour interval: every neighboring pair uses it.",
      followUp: {
        prompt: "An index contour is the thick labeled line. Which lines are the index contours?",
        choices: ["Every fifth contour line", "Every second contour line", "Every tenth contour line"],
        correct: "Every fifth contour line",
        derivation:
          "On a US Topo map, an index contour is every fifth line. It is drawn thicker and labeled with its elevation.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:compass:four-directions",
    group: "7-10",
    objective:
      "After this, a child can name the four cardinal directions on a compass, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "A compass rose names four even directions before it names the ones that sit between them.",
    buildsOn: [],
    useElsewhere: ["geography: which way a trail leaves camp"],
    answer: {
      prompt: "Which list names the four cardinal directions?",
      choices: ["North, east, south, west", "North, northeast, east, southeast", "Up, down, left, right"],
      correct: "North, east, south, west",
      derivation:
        "The four cardinal directions are north, east, south, and west. The in-between directions, such as northeast, sit halfway between those four.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:convert:feet-meters",
    group: "7-10",
    objective:
      "After this, a child can turn 100 feet into meters and back, using the exact foot, shown by a first-try tap.",
    standard: {
      code: "6.RP.A.3d",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "A trail post can name a length in feet while a friend names meters. Both can mean the same path.",
    buildsOn: [],
    useElsewhere: ["math: switching units by a fixed factor"],
    answer: {
      prompt: "How many meters is 100 feet?",
      choices: ["30.48 meters", "100 meters", "3.48 meters"],
      correct: "30.48 meters",
      value: 30.48,
      derivation: "One foot is 0.3048 meters exactly, so 100 feet is 30.48 meters.",
      followUp: {
        prompt: "How many feet is 30.48 meters?",
        choices: ["100 feet", "30 feet", "304 feet"],
        correct: "100 feet",
        value: 100,
        derivation: "30.48 meters is the same length as 100 feet. Dividing by 0.3048 meters per foot brings the feet back.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:scale:quad-inches",
    group: "10-18",
    objective:
      "After this, a learner can turn inches on a 1:24,000 map into feet on the ground, shown by 3 inches.",
    standard: {
      code: "7.G.A.1",
      source: "https://www.thecorestandards.org/Math/Content/7/G/",
    },
    why: "The map shrinks the land by the same amount in every direction. The scale is that amount.",
    buildsOn: ["field-maps:convert:feet-meters"],
    useElsewhere: ["geography: the real length of a trail drawn on a quad"],
    answer: {
      prompt: "On a USGS topographic map at 1:24,000, how many feet on the ground is 3 inches on the map?",
      choices: ["6,000 feet", "2,000 feet", "24,000 feet"],
      correct: "6,000 feet",
      value: 6000,
      derivation:
        "A scale of 1:24,000 means 1 inch on the map is 24,000 inches on the ground, which is 2,000 feet. Three inches is 6,000 feet.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:compass:azimuth-dial",
    group: "10-18",
    objective:
      "After this, a learner can set a compass needle to an azimuth measured clockwise from north, shown by turning the dial to the landmark.",
    standard: "UNVERIFIED",
    why: "A landmark's heading is a turn measured clockwise from north. Set the needle before you walk.",
    buildsOn: ["field-maps:compass:four-directions"],
    useElsewhere: ["geography: walking a heading toward a landmark you can name"],
    answer: {
      prompt:
        "A landmark sits at azimuth 120 degrees, measured clockwise from north. Which azimuth is the landmark?",
      choices: ["120", "300", "60"],
      correct: "120",
      value: 120,
      derivation:
        "An azimuth is degrees clockwise from north. North is 0, east is 90, and this landmark is 120.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:compass:back-azimuth",
    group: "10-18",
    objective:
      "After this, a learner can compute a back-azimuth by adding a half turn, shown by the return heading from 270 degrees.",
    standard: "UNVERIFIED",
    why: "The way back is a half turn around the circle from the way you came.",
    buildsOn: ["field-maps:compass:azimuth-dial"],
    useElsewhere: ["math: adding a half turn on a 360-degree circle"],
    answer: {
      prompt: "You walked on an azimuth of 270 degrees. What is the back-azimuth?",
      choices: ["90", "180", "270"],
      correct: "90",
      value: 90,
      derivation:
        "The back-azimuth is a half turn from the way you came: (270 + 180) mod 360 is 90.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:contour:elevation-gain",
    group: "10-18",
    objective:
      "After this, a learner can find the elevation gained between two contours and the number of interval steps in that climb.",
    standard: "UNVERIFIED",
    why: "Uphill, the labeled lines tell you the height you have climbed.",
    buildsOn: ["field-maps:contour:interval-steps"],
    useElsewhere: ["physics: the rise in a slope, read off the map"],
    answer: {
      prompt: "You start on the 860-foot contour and stop on the 1,100-foot contour. How many feet did you gain?",
      choices: ["240 feet", "40 feet", "860 feet"],
      correct: "240 feet",
      value: 240,
      derivation: "The climb is 1,100 feet minus 860 feet, which is 240 feet.",
      followUp: {
        prompt: "The contour interval on that map is 40 feet. How many contour steps is the climb?",
        choices: ["6", "40", "240"],
        correct: "6",
        value: 6,
        derivation: "240 feet of gain divided by a 40-foot interval is 6 steps.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:contour:valley-v",
    group: "10-18",
    objective:
      "After this, a learner can tell which way a contour V points where the lines cross a stream, shown by a first-try tap.",
    standard: "UNVERIFIED",
    why: "A stream bends the height lines where it crosses them.",
    buildsOn: ["field-maps:contour:steep-or-gentle"],
    useElsewhere: ["geography: which way a stream runs between the height lines"],
    answer: {
      prompt: "Contour lines bend into a V where they cross a stream. Which way does the V point?",
      choices: ["Upstream", "Downstream", "Straight across the slope"],
      correct: "Upstream",
      derivation:
        "Where contours meet a stream they turn upstream, cross, and come back, so the V points upstream.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:pace:known-course",
    group: "10-18",
    objective:
      "After this, a learner can turn a pace count into feet once one pace has been measured on a known course.",
    standard: "UNVERIFIED",
    why: "Your own stride can measure a path once you know the length of one stride.",
    buildsOn: [],
    useElsewhere: ["math: a count times the length of one step you already measured"],
    answer: {
      prompt: "On level ground, one of your paces is 2.5 feet. You count 40 paces. How many feet did you walk?",
      choices: ["100 feet", "42.5 feet", "80 feet"],
      correct: "100 feet",
      value: 100,
      derivation:
        "A pace length comes from counting paces on a course whose length you already know. Here 40 paces times 2.5 feet is 100 feet.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:convert:acres-and-celsius",
    group: "10-18",
    objective:
      "After this, a learner can turn one acre into hectares (to four decimals) and a Fahrenheit field reading into Celsius.",
    standard: {
      code: "6.RP.A.3d",
      source: "https://www.thecorestandards.org/Math/Content/6/RP/",
    },
    why: "A field's area and a thermometer can both switch measuring systems. The switch is fixed arithmetic.",
    buildsOn: ["field-maps:convert:feet-meters"],
    useElsewhere: ["math: exact factors, with rounding only at the end"],
    answer: {
      prompt: "How many hectares is 1 acre? Round to four decimal places.",
      choices: ["0.4047 hectares", "4.047 hectares", "1 hectare"],
      correct: "0.4047 hectares",
      value: 0.4047,
      derivation:
        "One acre is 0.40468564224 hectare exactly. Rounded half away from zero to four decimal places, that is 0.4047 hectares.",
      followUp: {
        prompt: "A stream thermometer reads 68 degrees Fahrenheit. What is that in degrees Celsius?",
        choices: ["20", "68", "32"],
        correct: "20",
        value: 20,
        derivation: "Celsius is (Fahrenheit minus 32) divided by 1.8. (68 − 32) / 1.8 is 20.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:contour:slope-percent",
    group: "18+",
    objective:
      "After this, an adult can compute percent slope from the contour rise and the horizontal run between two lines.",
    standard: "UNVERIFIED",
    why: "Slope percent compares the climb with the flat distance under it.",
    buildsOn: ["field-maps:contour:elevation-gain"],
    useElsewhere: ["physics: rise over run, written as a percent"],
    answer: {
      prompt:
        "Two neighboring contours differ by 40 feet of elevation. The horizontal distance between them on the ground is 200 feet. What is the slope percent?",
      choices: ["20", "40", "5"],
      correct: "20",
      value: 20,
      derivation:
        "Percent slope is the rise divided by the horizontal run, times 100. 40 / 200 × 100 is 20. The run is the flat distance, not the distance along the slope.",
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:scale:ground-meters",
    group: "18+",
    objective:
      "After this, an adult can turn a map length on a 1:24,000 quad into meters, and a road distance in miles into kilometers.",
    standard: {
      code: "7.G.A.1",
      source: "https://www.thecorestandards.org/Math/Content/7/G/",
    },
    why: "A map length can change units twice: first onto the ground, then into the other system.",
    buildsOn: ["field-maps:scale:quad-inches", "field-maps:convert:feet-meters"],
    useElsewhere: ["geography: reporting a mapped trail in meters"],
    answer: {
      prompt: "A trail is 2 inches long on a 1:24,000 map. How many meters is that on the ground?",
      choices: ["1,219.2 meters", "4,000 meters", "2,000 meters"],
      correct: "1,219.2 meters",
      value: 1219.2,
      derivation:
        "Two inches at 1:24,000 is 4,000 feet on the ground. Times 0.3048 meters per foot, that is 1,219.2 meters.",
      followUp: {
        prompt: "The same walk is signed as 2 miles by the road. How many kilometers is 2 miles?",
        choices: ["3.2187 kilometers", "2 kilometers", "1.6093 kilometers"],
        correct: "3.2187 kilometers",
        value: 3.2187,
        derivation:
          "One mile is 1.609344 kilometers exactly, so 2 miles is 3.218688 kilometers. Rounded to four decimal places, that is 3.2187 kilometers.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
  {
    id: "field-maps:pace:chains",
    group: "18+",
    objective:
      "After this, an adult can turn a count of surveyor's chains into feet, including the 80 chains in a mile.",
    standard: "UNVERIFIED",
    why: "Surveyors still count land in chains. A chain is one fixed length, so a count of them is a distance.",
    buildsOn: ["field-maps:pace:known-course"],
    useElsewhere: ["math: a land unit that converts to feet by a fixed factor"],
    answer: {
      prompt: "How many feet are in 4 chains?",
      choices: ["264 feet", "66 feet", "80 feet"],
      correct: "264 feet",
      value: 264,
      derivation: "One surveyor's chain is 66 feet, so 4 chains are 264 feet.",
      followUp: {
        prompt: "How many feet are in 80 chains?",
        choices: ["5,280 feet", "80 feet", "660 feet"],
        correct: "5,280 feet",
        value: 5280,
        derivation:
          "80 chains times 66 feet is 5,280 feet. That count of chains is also one mile, and one mile is 5,280 feet.",
      },
    },
    provenance: "UNVERIFIED",
    media: [],
    leadPolicy: "answer-not-in-lead",
  },
];

export function toUnitItem(record: SubjectItem): UnitItem {
  return {
    id: record.id,
    group: record.group,
    objective: record.objective,
    standard:
      record.standard === "UNVERIFIED"
        ? "UNVERIFIED"
        : { code: record.standard.code, source: record.standard.source },
    why: record.why,
    buildsOn: [...record.buildsOn],
    useElsewhere: [...record.useElsewhere],
  };
}

export function toAnswerEntry(record: SubjectItem): SubjectAnswer {
  return projectAnswer(record.answer);
}

function projectAnswer(answer: SubjectAnswer): SubjectAnswer {
  const out: SubjectAnswer = {
    prompt: answer.prompt,
    choices: [...answer.choices],
    correct: answer.correct,
    derivation: answer.derivation,
  };
  if (answer.value !== undefined) out.value = answer.value;
  if (answer.kind !== undefined) out.kind = answer.kind;
  if (answer.followUp !== undefined) out.followUp = projectAnswer(answer.followUp);
  return out;
}

export function fieldMapsUnits(): UnitItem[] {
  return FIELD_MAPS_RECORDS.map(toUnitItem);
}

export function itemsForGroup(group: AgeGroup): UnitItem[] {
  return fieldMapsUnits().filter((item) => item.group === group);
}
