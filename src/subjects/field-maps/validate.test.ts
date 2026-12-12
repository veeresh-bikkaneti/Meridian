/**
 * validate() accepts the shipped records and rejects a lead that
 * contains the answer. The script guard means importing this module
 * does not run the CLI path.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { validate } from "./validate.ts";
import { FIELD_MAPS_RECORDS } from "./items.ts";

const STEEP_ID = "field-maps:contour:steep-or-gentle";

it("validate() accepts the shipped records", () => {
  assert.doesNotThrow(() => validate());
});

it("validate() rejects a prompt that drops a computed given", () => {
  const pace = FIELD_MAPS_RECORDS.find((record) => record.id === "field-maps:pace:known-course");
  assert.ok(pace);
  const drifted = {
    ...pace,
    answer: {
      ...pace.answer,
      prompt: pace.answer.prompt.replace("40", "50"),
    },
  };
  assert.throws(
    () => validate([drifted]),
    (error: unknown) =>
      error instanceof Error && error.message.includes("missing the given 40"),
  );
});

it("validate() rejects a numeric answer that has no field-math spec", () => {
  const pace = FIELD_MAPS_RECORDS.find((record) => record.id === "field-maps:pace:known-course");
  assert.ok(pace);
  const orphan = { ...pace, id: "field-maps:pace:unspecified" };
  assert.throws(
    () => validate([orphan]),
    (error: unknown) =>
      error instanceof Error && error.message.includes("no field-math spec"),
  );
});
it("validate() rejects a lead that contains the correct answer", () => {
  const good = FIELD_MAPS_RECORDS.find((record) => record.id === STEEP_ID);
  assert.ok(good);
  const leaked = { ...good, why: `${good.why} ${good.answer.correct}.` };
  assert.throws(
    () => validate([leaked]),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(STEEP_ID) &&
      error.message.toLowerCase().includes("lead"),
  );
});
