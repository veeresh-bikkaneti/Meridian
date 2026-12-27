/**
 * Sabotage: each broken record makes validation fail, then the
 * real set is unchanged.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { problemsFor, rangeProblems } from "./validate.ts";
import { RANGE_LESSONS } from "./lessons.ts";
import { RANGE_PLATES } from "./plates.ts";
import { RANGE_RECORDS } from "./items.ts";
import type { SubjectItem } from "./items.ts";

const plates = new Map(RANGE_PLATES.map((plate) => [plate.id, { alt: plate.alt, bytes: plate.bytes }]));

function withFirst(edit: (record: SubjectItem) => SubjectItem): string[] {
  const records = RANGE_RECORDS.map((record, index) => (index === 0 ? edit({ ...record, answer: { ...record.answer, choices: [...record.answer.choices] } }) : record));
  return problemsFor(records, RANGE_LESSONS, plates);
}

it("the real station validates", () => {
  assert.deepEqual(rangeProblems(), []);
});

it("duplicate id fails", () => {
  const records = RANGE_RECORDS.map((record, index) => (index === 1 ? { ...record, id: RANGE_RECORDS[0]!.id } : record));
  assert.ok(problemsFor(records, RANGE_LESSONS, plates).some((line) => line.includes("duplicate")));
});

it("missing lesson fails", () => {
  assert.ok(withFirst((record) => ({ ...record, lessonId: "range-lesson-missing" })).some((line) => line.includes("orphan")));
});

it("untaught concept fails", () => {
  assert.ok(withFirst((record) => ({ ...record, taughtConcepts: ["never-taught"] })).some((line) => line.includes("untaught")));
});

it("missing released fails the live gate", () => {
  const records = RANGE_RECORDS.map((record, index) => {
    if (index !== 0) return record;
    const copy = { ...record };
    delete copy.released;
    return copy;
  });
  assert.ok(problemsFor(records, RANGE_LESSONS, plates).some((line) => line.includes("live puzzle")));
});

it("an unknown personal-data field fails", () => {
  const records = RANGE_RECORDS.map((record, index) => (index === 0 ? { ...record, childName: "nope" } : record));
  assert.ok(problemsFor(records as SubjectItem[], RANGE_LESSONS, plates).some((line) => line.includes("unknown field")));
});

it("missing alt text fails", () => {
  const bare = new Map(plates);
  bare.set(RANGE_RECORDS[0]!.id, { alt: "short", bytes: 12000 });
  assert.ok(problemsFor(RANGE_RECORDS, RANGE_LESSONS, bare).some((line) => line.includes("alt")));
});

it("leaked audit text fails", () => {
  assert.ok(withFirst((record) => ({ ...record, why: "See [High 3/3] https://example.com" })).some((line) => line.includes("audit")));
});
