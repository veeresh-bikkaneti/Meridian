/**
 * Forest Cruiser answers + pure cruiser math.
 *
 * The records live in ./items.ts; this module projects them into
 * the answer lookup and holds the pure measurement functions the
 * records' answers are checked against (validate.ts and
 * records.test.ts recompute every stored answer from these
 * functions, so a stored answer can never drift from the math).
 * The functions sit here, in the content layer, because items.ts
 * and answers.ts are content-layer files: a separate math file
 * under this folder would be feature layer and content importing
 * it would be an upward import.
 *
 * Constants are public-domain United States government figures;
 * SOURCES.md lists the source page and confidence for each one.
 * A trunk here is only a shape to measure: a circle, a cylinder,
 * and the upright side of a right triangle.
 */
import { FOREST_CRUISER_RECORDS, toAnswerEntry } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";

export type ForestCruiserAnswerEntry = AnswerEntry;

export const FOREST_CRUISER_ANSWERS: Record<string, ForestCruiserAnswerEntry> =
  Object.fromEntries(
    FOREST_CRUISER_RECORDS.map((record) => [record.id, toAnswerEntry(record)]),
  );

export function answerFor(itemId: string): ForestCruiserAnswerEntry | null {
  return FOREST_CRUISER_ANSWERS[itemId] ?? null;
}

// --- Constants (one home each; see SOURCES.md) ----------------------

/** Basal area in square feet per squared inch of diameter:
 * pi / (4 * 144), the circle-area factor with inches turned to feet. */
export const BASAL_AREA_FACTOR = 0.005454;
/** Square feet in one acre. */
export const SQFT_PER_ACRE = 43560;
/** International quarter-inch log rule multiplier for a four-foot
 * section, as printed in the United States Forest Service bulletin
 * (0.904762). The corroborating page prints 0.905 and 97.7309 board
 * feet for the 14-inch, 12-foot example; this factor gives about
 * 97.7. Both round to 98, the stored answer. */
const LOG_RULE_FACTOR = 0.904762;
/** Diameter growth allowed per four-foot log section, inches. */
const TAPER_IN_PER_SECTION = 0.5;
/** Length of one log-rule section, feet. */
const LOG_SECTION_FT = 4;

// --- Rounding ---------------------------------------------------------

/** The one rounding helper every stored answer uses. */
export function roundTo(value: number, places: number): number {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
}

// --- Edge validation ----------------------------------------------------

function positive(name: string, value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number, got ${value}`);
  }
  return value;
}

function nonNegative(name: string, value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must not be negative, got ${value}`);
  }
  return value;
}

// --- Height -----------------------------------------------------------

/** Tree height in feet: the sight line climbs tan(angle) feet per
 * foot of baseline, then the observer's eye height is added. */
export function heightFromAngle(
  distanceFt: number,
  angleDeg: number,
  eyeHeightFt: number,
): number {
  positive("distance", distanceFt);
  if (!Number.isFinite(angleDeg) || angleDeg <= 0 || angleDeg >= 90) {
    throw new RangeError(`angle must be between 0 and 90 degrees, got ${angleDeg}`);
  }
  nonNegative("eye height", eyeHeightFt);
  return distanceFt * Math.tan((angleDeg * Math.PI) / 180) + eyeHeightFt;
}

/** Tree height in feet from a percent-slope sighting on level
 * ground: a reading of p percent climbs p feet per hundred feet of
 * baseline, then the observer's eye height is added. Adding eye
 * height holds only while the ground is level, so the base reading
 * is zero. On a slope, use a top reading and a base reading instead
 * (SOURCES.md). */
export function heightFromPercent(
  distanceFt: number,
  slopePercent: number,
  eyeHeightFt: number,
): number {
  positive("distance", distanceFt);
  positive("slope percent", slopePercent);
  nonNegative("eye height", eyeHeightFt);
  return (distanceFt * slopePercent) / 100 + eyeHeightFt;
}

// --- Diameter and basal area -------------------------------------------

/** Diameter from a tape wrapped around the trunk: circumference / pi.
 * The tape reads at the standard measuring height (SOURCES.md). */
export function dbhFromCircumference(circumference: number): number {
  positive("circumference", circumference);
  return circumference / Math.PI;
}

/** Basal area of one trunk in square feet, diameter in inches. */
export function basalAreaSqFt(dbhInches: number): number {
  positive("diameter", dbhInches);
  return BASAL_AREA_FACTOR * dbhInches * dbhInches;
}

/** Basal area of one trunk in square metres, diameter in metres:
 * the plain circle area pi * (d / 2)^2. */
export function basalAreaSqM(diameterM: number): number {
  positive("diameter", diameterM);
  const radius = diameterM / 2;
  return Math.PI * radius * radius;
}

/** Basal area per acre from a sample plot: the plot total scaled
 * by the plot expansion factor. */
export function basalAreaPerAcre(plotBasalAreaSqFt: number, plotAcres: number): number {
  positive("plot basal area", plotBasalAreaSqFt);
  return plotBasalAreaSqFt * plotExpansionFactor(plotAcres);
}

// --- Volume -------------------------------------------------------------

/** Volume of a log treated as a cylinder: pi * r^2 * L, in cubic
 * units matching the radius and length units given. */
export function cylinderVolume(radius: number, length: number): number {
  positive("radius", radius);
  positive("length", length);
  return Math.PI * radius * radius * length;
}

/** Board feet by the International quarter-inch log rule: the
 * printed four-foot-section formula, summed over the log's
 * sections with the standard taper allowance. Diameter is the
 * small-end diameter inside the bark, in inches; length
 * must be a whole number of four-foot sections. */
export function boardFeet(smallEndDiameterInches: number, lengthFt: number): number {
  positive("diameter", smallEndDiameterInches);
  positive("length", lengthFt);
  const sections = lengthFt / LOG_SECTION_FT;
  if (!Number.isInteger(sections)) {
    throw new RangeError(
      `length must be a whole number of ${LOG_SECTION_FT}-foot sections, got ${lengthFt}`,
    );
  }
  let total = 0;
  for (let section = 0; section < sections; section += 1) {
    const d = smallEndDiameterInches + section * TAPER_IN_PER_SECTION;
    total += LOG_RULE_FACTOR * (0.22 * d * d - 0.71 * d);
  }
  return total;
}

// --- Spacing and stocking -------------------------------------------------

/** Trees per acre on a square spacing, spacing in feet:
 * 43,560 / spacing^2. */
export function treesPerAcre(spacingFt: number): number {
  positive("spacing", spacingFt);
  return SQFT_PER_ACRE / (spacingFt * spacingFt);
}

/** Per-acre expansion factor for a sample plot: 1 / plot acres.
 * A tenth-acre plot expands by ten. */
export function plotExpansionFactor(plotAcres: number): number {
  positive("plot size", plotAcres);
  return 1 / plotAcres;
}

/** Trees in a row with one at each end: length / spacing + 1. */
export function treesInRow(lengthFt: number, spacingFt: number): number {
  positive("length", lengthFt);
  positive("spacing", spacingFt);
  const gaps = lengthFt / spacingFt;
  if (!Number.isInteger(gaps)) {
    throw new RangeError(`length ${lengthFt} is not a whole number of ${spacingFt}-foot gaps`);
  }
  return gaps + 1;
}

/** Square growing spaces that fit a rectangular plot: the plot
 * sides divided by the spacing, multiplied. */
export function squaresInPlot(
  plotLengthFt: number,
  plotWidthFt: number,
  spacingFt: number,
): number {
  positive("plot length", plotLengthFt);
  positive("plot width", plotWidthFt);
  positive("spacing", spacingFt);
  const along = plotLengthFt / spacingFt;
  const across = plotWidthFt / spacingFt;
  if (!Number.isInteger(along) || !Number.isInteger(across)) {
    throw new RangeError("plot sides must be whole numbers of spacings");
  }
  return along * across;
}
