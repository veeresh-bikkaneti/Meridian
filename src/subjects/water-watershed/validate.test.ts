/**
 * Water & Watershed validator test — imports and runs the
 * validator over the live records, so CI `npm test` runs it
 * (the validator is not wired into package.json prebuild in
 * this PR; see Open in the PR comment). Also proves the
 * validator goes red when a stored answer disagrees with
 * its own computation, and when a lead leaks its answer.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateWaterWatershedRecords } from "./validate.ts";
import { WATER_WATERSHED_RECORDS, waterWatershedUnits } from "./items.ts";
import { WATER_WATERSHED_ANSWERS } from "./answers.ts";

describe("validateWaterWatershedRecords", () => {
  it("accepts all fourteen live records", () => {
    validateWaterWatershedRecords(WATER_WATERSHED_RECORDS);
  });

  it("rejects a detective record whose stored answer disagrees with traceSource", () => {
    const id = "water-watershed:detective:field";
    const unit = waterWatershedUnits().find((u) => u.id === id);
    assert.ok(unit);
    const wrong = {
      ...unit,
      answer: { ...WATER_WATERSHED_ANSWERS[id], correct: "The wood" },
      provenance: "UNVERIFIED" as const,
      media: [] as never[],
      leadPolicy: "answer-not-in-lead" as const,
    };
    assert.throws(
      () => validateWaterWatershedRecords([wrong]),
      (error: unknown) =>
        error instanceof Error &&
        error.message.includes(id) &&
        error.message.includes("disagrees with the computed answer"),
    );
  });

  it("rejects a stream-order record whose stored answer disagrees with strahlerOrder", () => {
    const id = "water-watershed:stream-order:unequal";
    const unit = waterWatershedUnits().find((u) => u.id === id);
    assert.ok(unit);
    const wrong = {
      ...unit,
      answer: { ...WATER_WATERSHED_ANSWERS[id], correct: "Order 4" },
      provenance: "UNVERIFIED" as const,
      media: [] as never[],
      leadPolicy: "answer-not-in-lead" as const,
    };
    assert.throws(
      () => validateWaterWatershedRecords([wrong]),
      (error: unknown) =>
        error instanceof Error &&
        error.message.includes(id) &&
        error.message.includes("disagrees with the computed answer"),
    );
  });

  it("rejects a record whose lead contains its correct answer", () => {
    const id = "water-watershed:stewardship:buffer";
    const unit = waterWatershedUnits().find((u) => u.id === id);
    assert.ok(unit);
    const leaked = {
      ...unit,
      why: `${unit.why} Sediment settles here.`,
      answer: WATER_WATERSHED_ANSWERS[id],
      provenance: "UNVERIFIED" as const,
      media: [] as never[],
      leadPolicy: "answer-not-in-lead" as const,
    };
    assert.throws(
      () => validateWaterWatershedRecords([leaked]),
      (error: unknown) =>
        error instanceof Error &&
        error.message.includes(id) &&
        error.message.toLowerCase().includes("lead contains the answer"),
    );
  });

  it("rejects a record with no answer and two records sharing an id", () => {
    const unit = waterWatershedUnits()[0];
    const answer = WATER_WATERSHED_ANSWERS[unit.id];
    const good = {
      ...unit,
      answer,
      provenance: "UNVERIFIED" as const,
      media: [] as never[],
      leadPolicy: "answer-not-in-lead" as const,
    };
    const { answer: _removed, ...noAnswer } = good;
    assert.throws(
      () => validateWaterWatershedRecords([noAnswer as typeof good]),
      (error: unknown) =>
        error instanceof Error && error.message.includes(unit.id),
    );
    assert.throws(
      () => validateWaterWatershedRecords([good, { ...good }]),
      (error: unknown) =>
        error instanceof Error &&
        error.message.includes(unit.id) &&
        error.message.includes("duplicate id"),
    );
  });
});
