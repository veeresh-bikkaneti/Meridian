import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WATER_WATERSHED_RECORDS } from "./items.ts";
import { WATER_COVERAGE, WATER_LESSONS } from "./lessons.ts";
import { validateWaterCoverage } from "./validate.ts";

describe("water teach-first coverage", () => {
  it("70 records, 7 lessons, all covered", () => {
    assert.equal(WATER_WATERSHED_RECORDS.length, 70);
    assert.equal(WATER_LESSONS.length, 7);
    validateWaterCoverage(WATER_WATERSHED_RECORDS);
    const tiers = Object.values(WATER_COVERAGE).reduce<Record<string, number>>((a, r) => ((a[r.tier] = (a[r.tier] ?? 0) + 1), a), {});
    assert.ok(tiers.beginner >= 20 && tiers.master >= 7);
  });
  it("sabotage: untaught concept bites", () => {
    const id = WATER_WATERSHED_RECORDS[20].id;
    const bad = { ...WATER_COVERAGE, [id]: { ...WATER_COVERAGE[id], taughtConcepts: ["quantum tunnelling"] } };
    assert.throws(() => validateWaterCoverage(WATER_WATERSHED_RECORDS, bad), /untaught concept/);
  });
  it("sabotage: missing lesson row bites", () => {
    const { [WATER_WATERSHED_RECORDS[0].id]: _drop, ...bad } = WATER_COVERAGE;
    assert.throws(() => validateWaterCoverage(WATER_WATERSHED_RECORDS, bad), /no lessonId/);
  });
});
