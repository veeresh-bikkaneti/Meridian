/**
 * Texture classifier tests — one interior point per USDA
 * class, the published boundary decisions, the sum-to-100
 * rejection, and the triangle geometry round trip. The
 * classifier is the only place a class is decided: the
 * item answers and the drag stage both call it, so these
 * points pin the triangle itself.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  classifyTexture,
  mixToPoint,
  pointToMix,
  TEXTURE_CLASSES,
  type SoilMix,
  type TriangleVertices,
} from "./texture.ts";

/** One interior point per class: (sand, silt, clay), each
 * well inside its region, from the triangle's own regions. */
const INTERIORS: ReadonlyArray<readonly [number, number, number, string]> = [
  [95, 3, 2, "Sand"],
  [85, 10, 5, "Loamy sand"],
  [60, 25, 15, "Sandy loam"],
  [40, 40, 20, "Loam"],
  [30, 60, 10, "Silt loam"],
  [5, 90, 5, "Silt"],
  [50, 20, 30, "Sandy clay loam"],
  [30, 35, 35, "Clay loam"],
  [10, 55, 35, "Silty clay loam"],
  [50, 10, 40, "Sandy clay"],
  [10, 50, 40, "Silty clay"],
  [20, 30, 50, "Clay"],
];

/** The triangle frame the clue scene draws in. */
const SCENE_TRIANGLE: TriangleVertices = {
  top: { x: 160, y: 18 },
  bottomLeft: { x: 36, y: 168 },
  bottomRight: { x: 284, y: 168 },
};

const WHOLE = 100;
const ROUND_TOLERANCE = 1e-6;

describe("classifyTexture", () => {
  it("names all twelve classes", () => {
    assert.equal(TEXTURE_CLASSES.length, 12);
    assert.equal(new Set(TEXTURE_CLASSES).size, 12);
  });

  it("classifies one interior point per class", () => {
    for (const [sand, silt, clay, expected] of INTERIORS) {
      assert.equal(classifyTexture(sand, silt, clay), expected, `${sand}/${silt}/${clay}`);
    }
  });

  it("classifies the published worked mix as sandy clay loam", () => {
    // 50% sand, 20% silt, 30% clay: the triangle's own
    // worked example for sandy clay loam.
    assert.equal(classifyTexture(50, 20, 30), "Sandy clay loam");
  });

  it("decides the clay-20 boundary as sandy clay loam", () => {
    // Clay of exactly 20% with high sand sits in sandy
    // clay loam, not sandy loam: the 20% edge belongs to
    // the clay-loam side of the line.
    assert.equal(classifyTexture(70, 10, 20), "Sandy clay loam");
  });

  it("decides the sand-20 boundary as silty clay loam", () => {
    // Sand of exactly 20% with 27-40% clay sits in silty
    // clay loam, not clay loam: the 20% edge belongs to
    // the silty side of the line.
    assert.equal(classifyTexture(20, 45, 35), "Silty clay loam");
  });

  it("rejects parts that do not sum to 100", () => {
    assert.throws(() => classifyTexture(50, 20, 29), RangeError);
    assert.throws(() => classifyTexture(50, 20, 31), RangeError);
    assert.throws(() => classifyTexture(0, 0, 0), RangeError);
  });

  it("rejects a negative part", () => {
    assert.throws(() => classifyTexture(110, -5, -5), RangeError);
  });

  it("names a class for every whole-percent mix on the triangle", () => {
    // Totality: no hole in the decision list. Every
    // (sand, clay) pair with silt filling to 100 decides.
    for (let sand = 0; sand <= WHOLE; sand++) {
      for (let clay = 0; clay <= WHOLE - sand; clay++) {
        const silt = WHOLE - sand - clay;
        const named = classifyTexture(sand, silt, clay);
        assert.ok(
          (TEXTURE_CLASSES as readonly string[]).includes(named),
          `${sand}/${silt}/${clay} named ${named}`,
        );
      }
    }
  });
});

describe("triangle geometry", () => {
  it("puts each corner's mix on its own corner", () => {
    const corners: ReadonlyArray<readonly [SoilMix, { x: number; y: number }]> = [
      [{ sand: 0, silt: 0, clay: 100 }, SCENE_TRIANGLE.top],
      [{ sand: 100, silt: 0, clay: 0 }, SCENE_TRIANGLE.bottomLeft],
      [{ sand: 0, silt: 100, clay: 0 }, SCENE_TRIANGLE.bottomRight],
    ];
    for (const [mix, corner] of corners) {
      const point = mixToPoint(mix, SCENE_TRIANGLE);
      assert.ok(Math.abs(point.x - corner.x) < ROUND_TOLERANCE);
      assert.ok(Math.abs(point.y - corner.y) < ROUND_TOLERANCE);
      const back = pointToMix(point, SCENE_TRIANGLE);
      assert.ok(back, "corner point is inside the triangle");
      assert.ok(Math.abs(back.sand - mix.sand) < ROUND_TOLERANCE);
      assert.ok(Math.abs(back.silt - mix.silt) < ROUND_TOLERANCE);
      assert.ok(Math.abs(back.clay - mix.clay) < ROUND_TOLERANCE);
    }
  });

  it("round-trips every class interior through the triangle", () => {
    for (const [sand, silt, clay, expected] of INTERIORS) {
      const mix = { sand, silt, clay };
      const back = pointToMix(mixToPoint(mix, SCENE_TRIANGLE), SCENE_TRIANGLE);
      assert.ok(back, `${expected} interior stays inside`);
      assert.ok(Math.abs(back.sand - sand) < ROUND_TOLERANCE);
      assert.ok(Math.abs(back.silt - silt) < ROUND_TOLERANCE);
      assert.ok(Math.abs(back.clay - clay) < ROUND_TOLERANCE);
      assert.equal(classifyTexture(back.sand, back.silt, back.clay), expected);
    }
  });

  it("returns null for a point outside the triangle", () => {
    assert.equal(pointToMix({ x: 160, y: 4 }, SCENE_TRIANGLE), null);
    assert.equal(pointToMix({ x: 8, y: 180 }, SCENE_TRIANGLE), null);
    assert.equal(pointToMix({ x: 312, y: 180 }, SCENE_TRIANGLE), null);
  });
});
