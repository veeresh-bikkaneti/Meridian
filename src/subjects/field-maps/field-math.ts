/**
 * Field Maps arithmetic. Pure functions: no React, no I/O, no DOM.
 *
 * Length, area, and temperature factors are the exact NIST definitions
 * (see SOURCES.md). Rounding happens only in roundField / formatAnswer,
 * never inside a conversion. Callers check player and record inputs
 * here, at the boundary, and trust the numbers after that.
 */

export const USGS_QUAD_SCALE = 24_000;
export const INCHES_PER_FOOT = 12;
export const CHAIN_FEET = 66;

/** 1 international foot = 0.3048 m exactly (3048 / 10_000). */
const FOOT_TO_METERS_NUMERATOR = 3048;
const FOOT_TO_METERS_DENOMINATOR = 10_000;

/** 1 international mile = 1.609344 km exactly. */
const MILE_TO_KM_NUMERATOR = 1_609_344;
const MILE_TO_KM_DENOMINATOR = 1_000_000;

/** 1 acre = 0.40468564224 hectare exactly. */
const ACRE_TO_HECTARES_NUMERATOR = 40_468_564_224;
const ACRE_TO_HECTARES_DENOMINATOR = 100_000_000_000;

/** Dial the azimuth stage asks for, and the tolerance around it. */
export const DIAL_TARGET_AZIMUTH = 120;
export const AZIMUTH_TOLERANCE_DEG = 2;
export const DIAL_STEP_DEG = 5;

function requireFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number`);
  }
}

function requireNonNegative(name: string, value: number): void {
  requireFinite(name, value);
  if (value < 0) {
    throw new Error(`${name} must be a non-negative number`);
  }
}

/** Ground distance in inches: map inches times the representative-fraction denominator. */
export function groundDistance(mapDistanceInches: number, scaleDenominator: number): number {
  requireNonNegative("mapDistanceInches", mapDistanceInches);
  requireFinite("scaleDenominator", scaleDenominator);
  if (scaleDenominator <= 0) {
    throw new Error("scaleDenominator must be a positive number");
  }
  return mapDistanceInches * scaleDenominator;
}

export function inchesToFeet(inches: number): number {
  requireNonNegative("inches", inches);
  return inches / INCHES_PER_FOOT;
}

/** Azimuth on the compass circle, wrapped into [0, 360). */
export function normalizeAzimuth(deg: number): number {
  requireFinite("azimuth", deg);
  return ((deg % 360) + 360) % 360;
}

/** Back-azimuth: halfway around the circle. 270 → 90, 0 → 180, 180 → 0. */
export function backAzimuth(az: number): number {
  requireFinite("azimuth", az);
  if (az < 0 || az > 360) {
    throw new Error("azimuth must be between 0 and 360");
  }
  return (az + 180) % 360;
}

/** Shortest arc between two azimuths is within `tolerance` degrees. */
export function azimuthsMatch(
  needle: number,
  target: number,
  tolerance: number = AZIMUTH_TOLERANCE_DEG,
): boolean {
  requireFinite("needle", needle);
  requireFinite("target", target);
  requireNonNegative("tolerance", tolerance);
  const delta = Math.abs(normalizeAzimuth(needle) - normalizeAzimuth(target));
  return Math.min(delta, 360 - delta) <= tolerance;
}

export function elevationGain(fromFt: number, toFt: number): number {
  requireFinite("fromFt", fromFt);
  requireFinite("toFt", toFt);
  return toFt - fromFt;
}

export function contourSteps(gainFt: number, intervalFt: number): number {
  requireFinite("gainFt", gainFt);
  requireFinite("intervalFt", intervalFt);
  if (intervalFt <= 0) {
    throw new Error("intervalFt must be a positive number");
  }
  return gainFt / intervalFt;
}

/** Percent slope: (rise / run) × 100. Run is horizontal distance, not the slope distance. */
export function slopePercent(riseFt: number, runFt: number): number {
  requireFinite("riseFt", riseFt);
  requireFinite("runFt", runFt);
  if (runFt <= 0) {
    throw new Error("runFt must be a positive number");
  }
  return (riseFt / runFt) * 100;
}

export function pacesToDistance(paceCount: number, paceLengthFt: number): number {
  requireNonNegative("paceCount", paceCount);
  requireNonNegative("paceLengthFt", paceLengthFt);
  return paceCount * paceLengthFt;
}

export function chainsToFeet(chains: number): number {
  requireNonNegative("chains", chains);
  return chains * CHAIN_FEET;
}

export function feetToMeters(feet: number): number {
  requireNonNegative("feet", feet);
  return (feet * FOOT_TO_METERS_NUMERATOR) / FOOT_TO_METERS_DENOMINATOR;
}

export function metersToFeet(meters: number): number {
  requireNonNegative("meters", meters);
  return (meters * FOOT_TO_METERS_DENOMINATOR) / FOOT_TO_METERS_NUMERATOR;
}

export function milesToKm(miles: number): number {
  requireNonNegative("miles", miles);
  return (miles * MILE_TO_KM_NUMERATOR) / MILE_TO_KM_DENOMINATOR;
}

export function acresToHectares(acres: number): number {
  requireNonNegative("acres", acres);
  return (acres * ACRE_TO_HECTARES_NUMERATOR) / ACRE_TO_HECTARES_DENOMINATOR;
}

/**
 * NIST: °C = (°F − 32) / 1.8. 1.8 = 9/5, so this multiplies by 5/9,
 * which is the same definition and stays exact on the water points.
 */
export function fahrenheitToCelsius(fahrenheit: number): number {
  requireFinite("fahrenheit", fahrenheit);
  return ((fahrenheit - 32) * 5) / 9;
}

/** Inverse of fahrenheitToCelsius: °F = °C × 1.8 + 32. */
export function celsiusToFahrenheit(celsius: number): number {
  requireFinite("celsius", celsius);
  return (celsius * 9) / 5 + 32;
}

/**
 * Half away from zero, to `places` decimal places.
 * The only rounding rule. Conversions do not call it.
 */
export function roundField(value: number, places: number): number {
  requireFinite("value", value);
  if (!Number.isInteger(places) || places < 0) {
    throw new Error("places must be a non-negative integer");
  }
  const factor = 10 ** places;
  const shifted = value * factor;
  const sign = shifted < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(shifted))) / factor;
}

/** Grouped decimal for a value that roundField already rounded. */
export function formatAnswer(rounded: number, places: number, suffix: string): string {
  requireFinite("rounded", rounded);
  const sign = rounded < 0 ? "-" : "";
  const [whole, frac = ""] = Math.abs(rounded).toFixed(places).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const body = places === 0 ? `${sign}${grouped}` : `${sign}${grouped}.${frac}`;
  return suffix.length > 0 ? `${body} ${suffix}` : body;
}
