/**
 * Numeric item answers, computed from field-math. The records store
 * the same rounded value and the same display string; validate.ts
 * and the records test both read this module so the number is not
 * typed a second time.
 */
import {
  acresToHectares,
  backAzimuth,
  chainsToFeet,
  contourSteps,
  DIAL_TARGET_AZIMUTH,
  elevationGain,
  fahrenheitToCelsius,
  feetToMeters,
  formatAnswer,
  groundDistance,
  inchesToFeet,
  metersToFeet,
  milesToKm,
  pacesToDistance,
  roundField,
  slopePercent,
  USGS_QUAD_SCALE,
} from "./field-math.ts";

/** Record id of the azimuth-dial item; the one spelling consumers use. */
export const AZIMUTH_DIAL_ID = "field-maps:compass:azimuth-dial";

export type FieldAnswer = { rounded: number; correct: string };

type Spec = { raw: number; places: number; suffix: string };

const FEET_METERS_PLACES = 2;
const HECTARE_PLACES = 4;
const GROUND_METER_PLACES = 1;
const KILOMETER_PLACES = 4;

const ONE_HUNDRED_FEET = 100;
const HUNDRED_FOOT_CONTOUR = 100;
const NEXT_CONTOUR = 120;
const CLIMB_FROM_FT = 860;
const CLIMB_TO_FT = 1100;
const CLIMB_INTERVAL_FT = 40;
const MAP_INCHES_SHORT = 3;
const MAP_INCHES_LONG = 2;
const WALKED_AZIMUTH = 270;
const PACE_COUNT = 40;
const PACE_LENGTH_FT = 2.5;
const ONE_ACRE = 1;
const FIELD_FAHRENHEIT = 68;
const SLOPE_RISE_FT = 40;
const SLOPE_RUN_FT = 200;
const ROAD_MILES = 2;
const CHAIN_COUNT = 4;
const CHAINS_IN_A_MILE = 80;

/** 100 feet, already rounded the way the follow-up prompt shows it. */
const HUNDRED_FEET_METERS = roundField(feetToMeters(ONE_HUNDRED_FEET), FEET_METERS_PLACES);

function pack(spec: Spec): FieldAnswer {
  const rounded = roundField(spec.raw, spec.places);
  return { rounded, correct: formatAnswer(rounded, spec.places, spec.suffix) };
}

/**
 * Numbers the child reads in a computed prompt. Same constants as the
 * answer specs (or, for the meters follow-up, the rounded result those
 * constants already produced). The azimuth item's target is the answer
 * the dial shows, so its prompt list is empty on purpose.
 */
const GIVENS: Record<string, { prompt: number[]; followUp: number[] }> = {
  "field-maps:contour:interval-steps": {
    prompt: [HUNDRED_FOOT_CONTOUR, NEXT_CONTOUR],
    followUp: [],
  },
  "field-maps:convert:feet-meters": {
    prompt: [ONE_HUNDRED_FEET],
    followUp: [HUNDRED_FEET_METERS],
  },
  "field-maps:scale:quad-inches": {
    prompt: [MAP_INCHES_SHORT, USGS_QUAD_SCALE],
    followUp: [],
  },
  [AZIMUTH_DIAL_ID]: {
    prompt: [],
    followUp: [],
  },
  "field-maps:compass:back-azimuth": {
    prompt: [WALKED_AZIMUTH],
    followUp: [],
  },
  "field-maps:contour:elevation-gain": {
    prompt: [CLIMB_FROM_FT, CLIMB_TO_FT],
    followUp: [CLIMB_INTERVAL_FT],
  },
  "field-maps:pace:known-course": {
    prompt: [PACE_COUNT, PACE_LENGTH_FT],
    followUp: [],
  },
  "field-maps:convert:acres-and-celsius": {
    prompt: [ONE_ACRE],
    followUp: [FIELD_FAHRENHEIT],
  },
  "field-maps:contour:slope-percent": {
    prompt: [SLOPE_RISE_FT, SLOPE_RUN_FT],
    followUp: [],
  },
  "field-maps:scale:ground-meters": {
    prompt: [MAP_INCHES_LONG, USGS_QUAD_SCALE],
    followUp: [ROAD_MILES],
  },
  "field-maps:pace:chains": {
    prompt: [CHAIN_COUNT],
    followUp: [CHAINS_IN_A_MILE],
  },
};

const MAIN: Record<string, Spec> = {
  "field-maps:contour:interval-steps": {
    raw: elevationGain(HUNDRED_FOOT_CONTOUR, NEXT_CONTOUR),
    places: 0,
    suffix: "feet",
  },
  "field-maps:convert:feet-meters": {
    raw: feetToMeters(ONE_HUNDRED_FEET),
    places: FEET_METERS_PLACES,
    suffix: "meters",
  },
  "field-maps:scale:quad-inches": {
    raw: inchesToFeet(groundDistance(MAP_INCHES_SHORT, USGS_QUAD_SCALE)),
    places: 0,
    suffix: "feet",
  },
  [AZIMUTH_DIAL_ID]: {
    raw: DIAL_TARGET_AZIMUTH,
    places: 0,
    suffix: "",
  },
  "field-maps:compass:back-azimuth": {
    raw: backAzimuth(WALKED_AZIMUTH),
    places: 0,
    suffix: "",
  },
  "field-maps:contour:elevation-gain": {
    raw: elevationGain(CLIMB_FROM_FT, CLIMB_TO_FT),
    places: 0,
    suffix: "feet",
  },
  "field-maps:pace:known-course": {
    raw: pacesToDistance(PACE_COUNT, PACE_LENGTH_FT),
    places: 0,
    suffix: "feet",
  },
  "field-maps:convert:acres-and-celsius": {
    raw: acresToHectares(ONE_ACRE),
    places: HECTARE_PLACES,
    suffix: "hectares",
  },
  "field-maps:contour:slope-percent": {
    raw: slopePercent(SLOPE_RISE_FT, SLOPE_RUN_FT),
    places: 0,
    suffix: "",
  },
  "field-maps:scale:ground-meters": {
    raw: feetToMeters(inchesToFeet(groundDistance(MAP_INCHES_LONG, USGS_QUAD_SCALE))),
    places: GROUND_METER_PLACES,
    suffix: "meters",
  },
  "field-maps:pace:chains": {
    raw: chainsToFeet(CHAIN_COUNT),
    places: 0,
    suffix: "feet",
  },
};

const FOLLOW: Record<string, Spec> = {
  "field-maps:convert:feet-meters": {
    raw: metersToFeet(HUNDRED_FEET_METERS),
    places: 0,
    suffix: "feet",
  },
  "field-maps:contour:elevation-gain": {
    raw: contourSteps(elevationGain(CLIMB_FROM_FT, CLIMB_TO_FT), CLIMB_INTERVAL_FT),
    places: 0,
    suffix: "",
  },
  "field-maps:convert:acres-and-celsius": {
    raw: fahrenheitToCelsius(FIELD_FAHRENHEIT),
    places: 0,
    suffix: "",
  },
  "field-maps:scale:ground-meters": {
    raw: milesToKm(ROAD_MILES),
    places: KILOMETER_PLACES,
    suffix: "kilometers",
  },
  "field-maps:pace:chains": {
    raw: chainsToFeet(CHAINS_IN_A_MILE),
    places: 0,
    suffix: "feet",
  },
};

export function computedMain(id: string): FieldAnswer | null {
  const spec = MAIN[id];
  return spec === undefined ? null : pack(spec);
}

export function computedFollowUp(id: string): FieldAnswer | null {
  const spec = FOLLOW[id];
  return spec === undefined ? null : pack(spec);
}

/** Givens a computed prompt must show. Null when the item is not computed. */
export function promptGivens(id: string): { prompt: number[]; followUp: number[] } | null {
  if (MAIN[id] === undefined) return null;
  const row = GIVENS[id];
  if (!row) {
    throw new Error(`${id}: computed item has no prompt givens`);
  }
  return row;
}
