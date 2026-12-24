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
  it("every lesson teaches, cites sources and practises distinctly", () => {
    for (const lesson of WATER_LESSONS) {
      assert.ok(lesson.teach.length >= 3, `${lesson.id} needs ordered teaching sections`);
      assert.ok(lesson.teach.every((t) => t.length >= 80), `${lesson.id} teaching text too thin`);
      assert.ok(lesson.sources.length >= 2, `${lesson.id} needs source links`);
      assert.ok(lesson.sources.every((u) => u.startsWith("https://")), lesson.id);
    }
    assert.equal(new Set(WATER_LESSONS.map((l) => l.practice)).size, WATER_LESSONS.length);
  });
  it("sabotage: empty teaching text or sources bite", () => {
    const noTeach = WATER_LESSONS.map((l, i) => (i === 0 ? { ...l, teach: [] } : l));
    assert.throws(() => validateWaterCoverage(WATER_WATERSHED_RECORDS, WATER_COVERAGE, noTeach), /teaching text/);
    const noSources = WATER_LESSONS.map((l, i) => (i === 0 ? { ...l, sources: [] } : l));
    assert.throws(() => validateWaterCoverage(WATER_WATERSHED_RECORDS, WATER_COVERAGE, noSources), /teaching text/);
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
