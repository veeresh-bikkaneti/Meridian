/**
 * Forest Cruiser pure math — one known-answer case per function,
 * checked against hand-worked values and the worked examples on
 * the cited government pages (SOURCES.md), plus the edge
 * rejections. Plain Node test runner, relative imports only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  BASAL_AREA_FACTOR,
  DBH_HEIGHT_FT,
  DBH_HEIGHT_M,
  SQFT_PER_ACRE,
  basalAreaPerAcre,
  basalAreaSqFt,
  basalAreaSqM,
  boardFeet,
  cylinderVolume,
  dbhFromCircumference,
  heightFromAngle,
  heightFromPercent,
  plotExpansionFactor,
  roundTo,
  squaresInPlot,
  treesInRow,
  treesPerAcre,
} from "./answers.ts";

it("the named constants hold their sourced values", () => {
  assert.equal(DBH_HEIGHT_FT, 4.5);
  assert.equal(DBH_HEIGHT_M, 1.37);
  assert.equal(BASAL_AREA_FACTOR, 0.005454);
  assert.equal(SQFT_PER_ACRE, 43560);
  // The basal-area constant is pi / (4 * 144): circle area with
  // square inches turned into square feet.
  assert.equal(roundTo(Math.PI / (4 * 144), 6), BASAL_AREA_FACTOR);
});

it("height: a 45 degree sighting climbs as far as it runs", () => {
  assert.equal(roundTo(heightFromAngle(50, 45, 5), 6), 55);
  assert.equal(roundTo(heightFromAngle(20, 45, 0), 6), 20);
  // tan(30 degrees) is about 0.5774: 100 feet of baseline climbs
  // about 57.7 feet before the eye height is added.
  assert.equal(roundTo(heightFromAngle(100, 30, 5), 1), 62.7);
});

it("height: a percent reading climbs per hundred feet of run", () => {
  assert.equal(heightFromPercent(80, 60, 4), 52);
  assert.equal(heightFromPercent(100, 40, 5), 45);
  // Percent and angle agree where they should: 100 percent is
  // the 45 degree sighting.
  assert.equal(heightFromPercent(50, 100, 5), 55);
});

it("diameter: circumference divided by pi, the tape's own rule", () => {
  assert.equal(roundTo(dbhFromCircumference(Math.PI * 10), 9), 10);
  // The learning-lab worked example: 46.5 inches around is about
  // 14.8 inches across.
  assert.equal(roundTo(dbhFromCircumference(46.5), 1), 14.8);
});

it("basal area: the foresters' constant and the metric circle", () => {
  assert.equal(roundTo(basalAreaSqFt(10), 4), 0.5454);
  // A 14 inch trunk carries about one square foot of basal area.
  assert.equal(roundTo(basalAreaSqFt(14), 2), 1.07);
  assert.equal(roundTo(basalAreaSqM(0.4), 4), 0.1257);
  assert.equal(basalAreaPerAcre(9, 0.1), 90);
});

it("volume: cylinder geometry and the log rule's known answer", () => {
  assert.equal(roundTo(cylinderVolume(1, 10), 1), 31.4);
  assert.equal(roundTo(cylinderVolume(2, 5), 1), 62.8);
  // The Forest Service worked example: a 14 inch log, 12 feet
  // long, holds 97.7309 board feet by this rule; the section
  // sum lands within coefficient rounding of it.
  assert.ok(Math.abs(boardFeet(14, 12) - 97.7309) < 0.1, `${boardFeet(14, 12)}`);
  assert.equal(roundTo(boardFeet(14, 12), 0), 98);
  assert.equal(roundTo(boardFeet(10, 8), 0), 29);
});

it("spacing: per-acre density, expansion, rows and squares", () => {
  assert.equal(roundTo(treesPerAcre(10), 1), 435.6);
  assert.equal(roundTo(treesPerAcre(20), 1), 108.9);
  assert.equal(plotExpansionFactor(0.1), 10);
  assert.equal(plotExpansionFactor(0.05), 20);
  assert.equal(treesInRow(40, 10), 5);
  assert.equal(squaresInPlot(40, 30, 10), 12);
});

it("edges reject nonsense at the boundary", () => {
  assert.throws(() => heightFromAngle(0, 45, 5), RangeError);
  assert.throws(() => heightFromAngle(50, 0, 5), RangeError);
  assert.throws(() => heightFromAngle(50, 90, 5), RangeError);
  assert.throws(() => heightFromAngle(50, 45, -1), RangeError);
  assert.throws(() => heightFromPercent(80, 0, 4), RangeError);
  assert.throws(() => dbhFromCircumference(-3), RangeError);
  assert.throws(() => basalAreaSqFt(0), RangeError);
  assert.throws(() => basalAreaSqM(Number.NaN), RangeError);
  assert.throws(() => cylinderVolume(0, 10), RangeError);
  assert.throws(() => boardFeet(14, 10), RangeError);
  assert.throws(() => boardFeet(0, 12), RangeError);
  assert.throws(() => treesPerAcre(0), RangeError);
  assert.throws(() => plotExpansionFactor(0), RangeError);
  assert.throws(() => treesInRow(45, 10), RangeError);
  assert.throws(() => squaresInPlot(45, 30, 10), RangeError);
});
