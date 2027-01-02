import { it } from "node:test";
import assert from "node:assert/strict";
import { FIELD_PLAN_RECORDS, itemsForGroup } from "../items.ts";
import { FIELD_PLAN_LESSONS, FIELD_PLAN_TOPICS } from "./topics.ts";
import subjectModule from "../index.ts";

import { fieldPlanCoverageProblems } from "../validate.ts";
it("local coverage passes", () => {
  assert.deepEqual(fieldPlanCoverageProblems(), []);
});

it("28 records, 7 topics x 4 tiers, dark, all bands playable", () => {
  assert.equal(FIELD_PLAN_RECORDS.length, 28);
  assert.equal(FIELD_PLAN_LESSONS.length, 7);
  assert.equal(FIELD_PLAN_TOPICS.length, 7);
  assert.equal(subjectModule.released, false);
  for (const r of FIELD_PLAN_RECORDS) {
    assert.equal(r.released, false);
    assert.equal(r.provenance, "UNVERIFIED");
  }
  for (const band of ["7-10", "10-18", "18+"] as const) {
    assert.ok(itemsForGroup(band).length >= 4, band);
  }
  const ids = new Set(FIELD_PLAN_RECORDS.map((r) => r.id));
  assert.equal(ids.size, 28);
  for (const r of FIELD_PLAN_RECORDS) for (const b of r.buildsOn) assert.ok(ids.has(b));
});
it("learner text carries no URLs or verification tags", () => {
  const text = FIELD_PLAN_RECORDS.map((r) => [r.why, r.answer.prompt, ...r.answer.choices, r.answer.derivation].join(" ")).join(" ") + JSON.stringify(FIELD_PLAN_TOPICS);
  assert.ok(!text.includes("https://"));
  assert.ok(!text.includes("[High") && !text.includes("[Inferred]"));
});
