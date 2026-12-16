/**
 * Named cases for every field-math function, including the back-azimuth
 * wraps and the exact NIST pairs.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import {
  acresToHectares,
  azimuthsMatch,
  AZIMUTH_TOLERANCE_DEG,
  backAzimuth,
  celsiusToFahrenheit,
  chainsToFeet,
  CHAIN_FEET,
  contourSteps,
  elevationGain,
  fahrenheitToCelsius,
  feetToMeters,
  formatAnswer,
  groundDistance,
  inchesToFeet,
  INCHES_PER_FOOT,
  metersToFeet,
  milesToKm,
  normalizeAzimuth,
  pacesToDistance,
  roundField,
  slopePercent,
  USGS_QUAD_SCALE,
} from "./field-math.ts";

const ONE_INCH = 1;
const THREE_INCHES = 3;
const QUAD_FEET_PER_INCH = 2_000;
const FREEZING_F = 32;
const BOILING_F = 212;
const FREEZING_C = 0;
const BOILING_C = 100;
const ONE_HUNDRED_FEET = 100;
const ONE_HUNDRED_FEET_METERS = 30.48;
const ONE_ACRE = 1;
const ONE_ACRE_HECTARES_4DP = 0.4047;
const ONE_CHAIN = 1;

it("groundDistance multiplies map inches by the scale denominator", () => {
  assert.equal(groundDistance(THREE_INCHES, USGS_QUAD_SCALE), THREE_INCHES * USGS_QUAD_SCALE);
});

it("rejects a negative map distance at the boundary", () => {
  assert.throws(() => groundDistance(-ONE_INCH, USGS_QUAD_SCALE), /mapDistanceInches/);
});

it("inchesToFeet uses 12 inches in a foot", () => {
  assert.equal(inchesToFeet(INCHES_PER_FOOT), 1);
});

it("a 1:24,000 quad puts 2,000 feet in one map inch", () => {
  assert.equal(inchesToFeet(groundDistance(ONE_INCH, USGS_QUAD_SCALE)), QUAD_FEET_PER_INCH);
  assert.equal(inchesToFeet(groundDistance(THREE_INCHES, USGS_QUAD_SCALE)), 6_000);
});

it("backAzimuth wraps halfway around the circle", () => {
  assert.equal(backAzimuth(0), 180);
  assert.equal(backAzimuth(90), 270);
  assert.equal(backAzimuth(180), 0);
  assert.equal(backAzimuth(270), 90);
  assert.equal(backAzimuth(359), 179);
  assert.equal(backAzimuth(360), 180);
});

it("backAzimuth rejects an azimuth outside 0 to 360", () => {
  assert.throws(() => backAzimuth(-1), /azimuth/);
  assert.throws(() => backAzimuth(361), /azimuth/);
});

it("normalizeAzimuth wraps a negative step back onto the dial", () => {
  assert.equal(normalizeAzimuth(-5), 355);
  assert.equal(normalizeAzimuth(360), 0);
});

it("azimuthsMatch uses the named tolerance, including across north", () => {
  assert.equal(azimuthsMatch(120, 120, AZIMUTH_TOLERANCE_DEG), true);
  assert.equal(azimuthsMatch(122, 120, AZIMUTH_TOLERANCE_DEG), true);
  assert.equal(azimuthsMatch(123, 120, AZIMUTH_TOLERANCE_DEG), false);
  assert.equal(azimuthsMatch(359, 0, AZIMUTH_TOLERANCE_DEG), true);
});

it("elevationGain is the difference of the two contour labels", () => {
  assert.equal(elevationGain(100, 120), 20);
  assert.equal(elevationGain(860, 1100), 240);
});

it("contourSteps divides the gain by the interval", () => {
  assert.equal(contourSteps(240, 40), 6);
  assert.throws(() => contourSteps(240, 0), /intervalFt/);
});

it("slopePercent is rise over run times 100", () => {
  assert.equal(slopePercent(40, 200), 20);
  assert.equal(slopePercent(1000, 2000), 50);
  assert.throws(() => slopePercent(40, 0), /runFt/);
});

it("pacesToDistance multiplies the count by the measured pace", () => {
  assert.equal(pacesToDistance(40, 2.5), 100);
  assert.throws(() => pacesToDistance(-1, 2.5), /paceCount/);
});

it("chainsToFeet uses 66 feet in a chain", () => {
  assert.equal(chainsToFeet(ONE_CHAIN), CHAIN_FEET);
  assert.equal(CHAIN_FEET, 66);
  assert.equal(chainsToFeet(4), 264);
  assert.equal(chainsToFeet(80), 5_280);
});

it("feet and meters use the exact 0.3048 factor", () => {
  assert.equal(feetToMeters(ONE_HUNDRED_FEET), ONE_HUNDRED_FEET_METERS);
  assert.equal(metersToFeet(ONE_HUNDRED_FEET_METERS), ONE_HUNDRED_FEET);
});

it("milesToKm uses the exact 1.609344 factor", () => {
  assert.equal(milesToKm(1), 1.609344);
  assert.equal(milesToKm(2), 3.218688);
});

it("one acre rounds to 0.4047 hectares at four decimal places", () => {
  assert.equal(roundField(acresToHectares(ONE_ACRE), 4), ONE_ACRE_HECTARES_4DP);
});

it("Fahrenheit and Celsius meet at the water points", () => {
  assert.equal(fahrenheitToCelsius(FREEZING_F), FREEZING_C);
  assert.equal(fahrenheitToCelsius(BOILING_F), BOILING_C);
  assert.equal(celsiusToFahrenheit(FREEZING_C), FREEZING_F);
  assert.equal(celsiusToFahrenheit(BOILING_C), BOILING_F);
  assert.equal(fahrenheitToCelsius(68), 20);
});

it("roundField is half away from zero and formatAnswer groups thousands", () => {
  assert.equal(roundField(1.25, 1), 1.3);
  assert.equal(roundField(-1.25, 1), -1.3);
  assert.equal(formatAnswer(6000, 0, "feet"), "6,000 feet");
  assert.equal(formatAnswer(3.2187, 4, "kilometers"), "3.2187 kilometers");
});
