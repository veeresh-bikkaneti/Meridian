import { it } from "node:test";
import assert from "node:assert/strict";
import { CURRENT_ISSUE_RECORDS, itemsForGroup } from "../items.ts";
import { CURRENT_ISSUE_LESSONS, CURRENT_ISSUE_TOPICS } from "./topics.ts";
import subjectModule from "../index.ts";

import { coverageProblems } from "../../kit/coverage-validator.ts";
it("coverage passes; sabotage untaught concept is caught", () => {
  assert.deepEqual(coverageProblems(CURRENT_ISSUE_RECORDS, CURRENT_ISSUE_LESSONS), []);
  const bad = CURRENT_ISSUE_RECORDS.map((r, i) => i === 0 ? { ...r, taughtConcepts: ["never-taught"] } : r);
  assert.ok(coverageProblems(bad, CURRENT_ISSUE_LESSONS).some((p) => p.includes("untaught")));
  const live = CURRENT_ISSUE_RECORDS.map((r, i) => i === 0 ? { ...r, released: true } : r);
  assert.ok(coverageProblems(live, CURRENT_ISSUE_LESSONS).length > 0);
});

it("28 records, 7 topics x 4 tiers, dark, all bands playable", () => {
  assert.equal(CURRENT_ISSUE_RECORDS.length, 28);
  assert.equal(CURRENT_ISSUE_LESSONS.length, 7);
  assert.equal(CURRENT_ISSUE_TOPICS.length, 7);
  assert.equal(subjectModule.released, false);
  for (const r of CURRENT_ISSUE_RECORDS) {
    assert.equal(r.released, false);
    assert.equal(r.provenance, "UNVERIFIED");
  }
  for (const band of ["7-10", "10-18", "18+"] as const) {
    assert.ok(itemsForGroup(band).length >= 4, band);
  }
  const ids = new Set(CURRENT_ISSUE_RECORDS.map((r) => r.id));
  assert.equal(ids.size, 28);
  for (const r of CURRENT_ISSUE_RECORDS) for (const b of r.buildsOn) assert.ok(ids.has(b));
});
it("learner text carries no URLs or verification tags", () => {
  const text = CURRENT_ISSUE_RECORDS.map((r) => [r.why, r.answer.prompt, ...r.answer.choices, r.answer.derivation].join(" ")).join(" ") + JSON.stringify(CURRENT_ISSUE_TOPICS);
  assert.ok(!text.includes("https://"));
  assert.ok(!text.includes("[High") && !text.includes("[Inferred]"));
});
