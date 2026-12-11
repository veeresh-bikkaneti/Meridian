/**
 * Soil texture classifier — the single source of truth for the
 * USDA texture class of a sand / silt / clay mix.
 *
 * The twelve classes and their boundaries are the USDA
 * definitions in the Soil Survey Manual (2017), chapter 3,
 * Figure 3-7 (the textural triangle):
 * https://www.nrcs.usda.gov/sites/default/files/2022-09/Soil-Survey-Manual.pdf
 * The rules below are that figure's regions as an ordered
 * decision list: each rule is tried in order and the first
 * match wins, which settles every shared edge exactly the way
 * the triangle draws it (clay of exactly 20% with high sand
 * is sandy clay loam; sand of exactly 20% with 27-40% clay
 * is silty clay loam).
 *
 * Parts are percents of the fine-earth fraction (particles
 * smaller than 2 mm): sand 2.0-0.05 mm, silt 0.05-0.002 mm,
 * clay smaller than 0.002 mm. The three parts must sum to
 * 100; anything else is rejected here, at the boundary, and
 * nowhere deeper. The drag stage and the clue scenes call
 * this function. Item answers type the class name once
 * instead — the layer rule keeps the content file from
 * importing the classifier — and the records test pins
 * each typed name to this function's output for the mix
 * stated in the item's prompt.
 *
 * The triangle geometry helpers map a mix to a point in the
 * texture triangle (clay at the top, sand at the bottom
 * left, silt at the bottom right) and back. The drag stage
 * and the clue scene share them, so a pin position and a
 * mix always mean the same class.
 */

/** One of the twelve USDA texture classes, as the triangle names it. */
export type TextureClass =
  | "Sand"
  | "Loamy sand"
  | "Sandy loam"
  | "Loam"
  | "Silt loam"
  | "Silt"
  | "Sandy clay loam"
  | "Clay loam"
  | "Silty clay loam"
  | "Sandy clay"
  | "Silty clay"
  | "Clay";

/** The twelve classes, in the triangle's own order. */
export const TEXTURE_CLASSES: readonly TextureClass[] = [
  "Sand",
  "Loamy sand",
  "Sandy loam",
  "Loam",
  "Silt loam",
  "Silt",
  "Sandy clay loam",
  "Clay loam",
  "Silty clay loam",
  "Sandy clay",
  "Silty clay",
  "Clay",
];

/** A soil mix as three percents. */
export type SoilMix = {
  sand: number;
  silt: number;
  clay: number;
};

const WHOLE_PERCENT = 100;
const TOLERANCE = 1e-9;

/**
 * The USDA texture class for a mix. Throws a RangeError when
 * the parts do not sum to 100 or a part is negative — the
 * caller owns its numbers, and a bad mix is a bug, not a
 * class.
 */
export function classifyTexture(sandPct: number, siltPct: number, clayPct: number): TextureClass {
  for (const part of [sandPct, siltPct, clayPct]) {
    if (!Number.isFinite(part) || part < 0) {
      throw new RangeError(`texture parts must be finite and not negative: ${sandPct}, ${siltPct}, ${clayPct}`);
    }
  }
  if (Math.abs(sandPct + siltPct + clayPct - WHOLE_PERCENT) > TOLERANCE) {
    throw new RangeError(
      `texture parts must sum to 100: ${sandPct} + ${siltPct} + ${clayPct}`,
    );
  }
  const sand = sandPct;
  const silt = siltPct;
  const clay = clayPct;
  // Ordered decision list: the first matching rule wins.
  if (silt + 1.5 * clay < 15) return "Sand";
  if (silt + 2 * clay < 30) return "Loamy sand";
  if (
    (clay >= 7 && clay < 20 && sand > 52) ||
    (clay < 7 && silt < 50)
  ) {
    return "Sandy loam";
  }
  if (clay >= 7 && clay < 27 && silt >= 28 && silt < 50 && sand <= 52) return "Loam";
  if (
    (silt >= 50 && clay >= 12 && clay < 27) ||
    (silt >= 50 && silt < 80 && clay < 12)
  ) {
    return "Silt loam";
  }
  if (silt >= 80 && clay < 12) return "Silt";
  if (clay >= 20 && clay < 35 && silt < 28 && sand > 45) return "Sandy clay loam";
  if (clay >= 27 && clay < 40 && sand > 20 && sand <= 45) return "Clay loam";
  if (clay >= 27 && clay < 40 && sand <= 20) return "Silty clay loam";
  if (clay >= 35 && sand > 45) return "Sandy clay";
  if (clay >= 40 && silt >= 40) return "Silty clay";
  return "Clay";
}

/** A point in the triangle drawing. */
export type TrianglePoint = {
  x: number;
  y: number;
};

/** The triangle's three corners: clay at the top, sand at the
 * bottom left, silt at the bottom right. */
export type TriangleVertices = {
  top: TrianglePoint;
  bottomLeft: TrianglePoint;
  bottomRight: TrianglePoint;
};

/** Where a mix sits in the triangle: each part pulls the
 * point toward its own corner. */
export function mixToPoint(mix: SoilMix, vertices: TriangleVertices): TrianglePoint {
  const sand = mix.sand / WHOLE_PERCENT;
  const silt = mix.silt / WHOLE_PERCENT;
  const clay = mix.clay / WHOLE_PERCENT;
  return {
    x: sand * vertices.bottomLeft.x + silt * vertices.bottomRight.x + clay * vertices.top.x,
    y: sand * vertices.bottomLeft.y + silt * vertices.bottomRight.y + clay * vertices.top.y,
  };
}

/**
 * The mix a triangle point stands for, or null when the
 * point sits outside the triangle. The parts come back as
 * the same fractions the classifier takes, so a pin drop
 * and a written mix always agree.
 */
export function pointToMix(point: TrianglePoint, vertices: TriangleVertices): SoilMix | null {
  const { top, bottomLeft, bottomRight } = vertices;
  // Barycentric weights against the silt corner: the point is
  // clay * top + sand * bottomLeft + silt * bottomRight, the
  // three weights summing to one.
  const clayX = top.x - bottomRight.x;
  const clayY = top.y - bottomRight.y;
  const sandX = bottomLeft.x - bottomRight.x;
  const sandY = bottomLeft.y - bottomRight.y;
  const pointX = point.x - bottomRight.x;
  const pointY = point.y - bottomRight.y;
  const denom = sandX * clayY - clayX * sandY;
  if (denom === 0) return null;
  const sand = (pointX * clayY - clayX * pointY) / denom;
  const clay = (sandX * pointY - pointX * sandY) / denom;
  const silt = 1 - sand - clay;
  if (clay < -TOLERANCE || silt < -TOLERANCE || sand < -TOLERANCE) return null;
  if (clay > 1 + TOLERANCE || silt > 1 + TOLERANCE || sand > 1 + TOLERANCE) return null;
  const clamp = (part: number): number => Math.min(1, Math.max(0, part)) * WHOLE_PERCENT;
  const mix = { sand: clamp(sand), silt: clamp(silt), clay: clamp(clay) };
  const total = mix.sand + mix.silt + mix.clay;
  const fix = WHOLE_PERCENT - total;
  // The clamp can only shave a hair off an edge point; put
  // the hair back on the largest part so the parts still
  // sum to exactly 100.
  if (mix.sand >= mix.silt && mix.sand >= mix.clay) mix.sand += fix;
  else if (mix.silt >= mix.clay) mix.silt += fix;
  else mix.clay += fix;
  return mix;
}
