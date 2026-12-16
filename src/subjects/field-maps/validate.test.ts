/**
 * validate() accepts the shipped records and rejects each broken
 * rule in turn: duplicate id, missing answer, leaked lead, unknown
 * media, stored year, and stored answers that drift from field-math.
 * The script guard means importing this module does not run the CLI.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { validate } from "./validate.ts";
import { FIELD_MAPS_RECORDS } from "./items.ts";

const STEEP_ID = "field-maps:contour:steep-or-gentle";
const PACE_ID = "field-maps:pace:known-course";
const CLIMB_ID = "field-maps:contour:elevation-gain";

function record(id: string) {
  const found = FIELD_MAPS_RECORDS.find((entry) => entry.id === id);
  assert.ok(found, id);
  return found;
}

function rejects(records: readonly unknown[], needle: string) {
  assert.throws(
    () => validate(records),
    (error: unknown) =>
      error instanceof Error && error.message.includes(needle),
  );
}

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

it("validate() rejects two records sharing an id", () => {
  const good = record(STEEP_ID);
  rejects([good, { ...good }], "duplicate id");
});

it("validate() rejects a record with no answer", () => {
  const { answer: _removed, ...noAnswer } = record(STEEP_ID);
  rejects([noAnswer], "missing answer");
});

it("validate() rejects an unknown still id", () => {
  const good = record(STEEP_ID);
  rejects(
    [{ ...good, media: [{ kind: "still", id: "no-such-still", revealsAnswer: false }] }],
    'unknown still media id "no-such-still"',
  );
});

it("validate() rejects an unknown clip id", () => {
  const good = record(STEEP_ID);
  rejects(
    [{ ...good, media: [{ kind: "clip", id: "no-such-clip", revealsAnswer: false }] }],
    'unknown clip media id "no-such-clip"',
  );
});

it("validate() rejects a stored year in a child-read string", () => {
  const good = record(STEEP_ID);
  const dated = {
    ...good,
    answer: { ...good.answer, prompt: `${good.answer.prompt} (surveyed 2026)` },
  };
  rejects([dated], "stored year 2026");
});

it("validate() rejects a wrong stored value with the right string", () => {
  const pace = record(PACE_ID);
  const drifted = { ...pace, answer: { ...pace.answer, value: 101 } };
  rejects([drifted], "stored answer does not match field-math");
});

it("validate() rejects a wrong graded string with the right value", () => {
  const pace = record(PACE_ID);
  const drifted = {
    ...pace,
    answer: {
      ...pace.answer,
      choices: [...pace.answer.choices, "101 feet"],
      correct: "101 feet",
    },
  };
  rejects([drifted], "stored answer does not match field-math");
});

it("validate() rejects a wrong follow-up answer", () => {
  const climb = record(CLIMB_ID);
  assert.ok(climb.answer.followUp);
  const drifted = {
    ...climb,
    answer: {
      ...climb.answer,
      followUp: {
        ...climb.answer.followUp,
        choices: [...climb.answer.followUp.choices, "7"],
        correct: "7",
        value: 7,
      },
    },
  };
  rejects([drifted], "stored follow-up does not match field-math");
});

it("validate() rejects a dial prompt that states the target azimuth", () => {
  const dial = record("field-maps:compass:azimuth-dial");
  const stated = {
    ...dial,
    answer: {
      ...dial.answer,
      prompt: "Set the needle to 120, measured clockwise from north.",
    },
  };
  rejects([stated], "prompt states the azimuth the dial asks for");
});
