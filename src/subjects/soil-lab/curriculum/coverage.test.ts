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

  it("band rebalance: majority 10-18, contest-age weighted", () => {
    const bands = new Map<string, number>();
    for (const r of SOIL_LAB_RECORDS) bands.set(r.group, (bands.get(r.group) ?? 0) + 1);
    assert.ok((bands.get("10-18") ?? 0) > 35, `bands ${[...bands]}`);
    assert.equal([...bands.values()].reduce((a, b) => a + b, 0), 70);
  });
});
