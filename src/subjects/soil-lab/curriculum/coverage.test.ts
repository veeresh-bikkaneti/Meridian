/**
 * Teach-first coverage gate + sabotage negative controls:
 * an injected untaught-concept question MUST make the validator
 * bite (negative-first test design).
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SOIL_LESSONS } from "./topics.ts";
import { SOIL_QUIZ_MAP } from "./quiz-map.ts";
import { validateSoilCoverage } from "./coverage.ts";
import { SOIL_LAB_RECORDS } from "../items.ts";

describe("soil teach-first coverage", () => {
  it("accepts the shipped 70: 7 topics x 10, every question taught first", () => {
    validateSoilCoverage(SOIL_LESSONS, SOIL_QUIZ_MAP);
    assert.equal(SOIL_QUIZ_MAP.length, 70);
    assert.equal(SOIL_LESSONS.length, 7);
  });

  it("quiz map and records agree exactly (no orphan either way)", () => {
    const mapped = new Set(SOIL_QUIZ_MAP.map((e) => e.itemId));
    const records = new Set(SOIL_LAB_RECORDS.map((r) => r.id));
    assert.deepEqual([...mapped].sort(), [...records].sort());
  });

  it("SABOTAGE: untaught-concept question fails the gate", () => {
    const sabotaged = SOIL_QUIZ_MAP.map((e, i) =>
      i === 0 ? { ...e, taughtConcepts: ["never-taught-concept"] } : e,
    );
    assert.throws(() => validateSoilCoverage(SOIL_LESSONS, sabotaged), /untaught concept/);
  });

  it("SABOTAGE: question with no lesson fails the gate", () => {
    const sabotaged = SOIL_QUIZ_MAP.map((e, i) =>
      i === 0 ? { ...e, topicId: "no-such-topic" } : e,
    );
    assert.throws(() => validateSoilCoverage(SOIL_LESSONS, sabotaged), /no lesson/);
  });

  it("SABOTAGE: dropping a puzzle breaks the 10-per-topic count", () => {
    assert.throws(
      () => validateSoilCoverage(SOIL_LESSONS, SOIL_QUIZ_MAP.slice(1)),
      /expected 10|expected 70/,
    );
  });

  it("answer positions are balanced across the 56 new records", () => {
    const positions = new Map<number, number>();
    for (const record of SOIL_LAB_RECORDS) {
      const idx = record.answer.choices.indexOf(record.answer.correct);
      if (idx >= 0) positions.set(idx, (positions.get(idx) ?? 0) + 1);
    }
    const counts = [...positions.values()];
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 12, `positions ${counts}`);
  });

  it("SABOTAGE: vocabulary term absent from lesson text fails the gate", () => {
    const sabotaged = SOIL_LESSONS.map((l, i) =>
      i === 0 ? { ...l, vocabulary: [{ term: "never-taught-term", plain: "x" }] } : l,
    );
    assert.throws(() => validateSoilCoverage(sabotaged, SOIL_QUIZ_MAP), /vocabulary term/);
  });

  it("answer-length cue: correct is not reliably the longest choice (56 new)", () => {
    // Guard thresholds: chance for 4 choices is 25% only-longest;
    // fail above 35% share, and fail any single item whose correct
    // choice is >= 1.3x the longest distractor (wide-margin cue).
    const topics = /soil-lab:(formation-horizons|texture-feel|structure-color-drainage|ph-nutrients-fertility|erosion-conservation|land-capability-use|survey-maps-site):/;
    const fresh = SOIL_LAB_RECORDS.filter((r) => topics.test(r.id));
    assert.equal(fresh.length, 56);
    let onlyLongest = 0;
    for (const record of fresh) {
      const lens = record.answer.choices.map((c) => c.length);
      const ci = record.answer.choices.indexOf(record.answer.correct);
      const longestOther = Math.max(...lens.filter((_, i) => i !== ci));
      if (lens[ci]! > longestOther) onlyLongest += 1;
      assert.ok(
        lens[ci]! < 1.3 * longestOther,
        `${record.id}: correct ${lens[ci]} vs longest distractor ${longestOther}`,
      );
    }
    assert.ok(onlyLongest / fresh.length <= 0.35, `only-longest ${onlyLongest}/56`);
  });

  it("band rebalance: majority 10-18, contest-age weighted", () => {
    const bands = new Map<string, number>();
    for (const r of SOIL_LAB_RECORDS) bands.set(r.group, (bands.get(r.group) ?? 0) + 1);
    assert.ok((bands.get("10-18") ?? 0) > 35, `bands ${[...bands]}`);
    assert.equal([...bands.values()].reduce((a, b) => a + b, 0), 70);
  });
});
