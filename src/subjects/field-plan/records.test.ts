import { it } from "node:test";
import assert from "node:assert/strict";
import { validateFieldPlanRecords } from "./validate.ts";
import { FIELD_PLAN_RECORDS, itemsForGroup } from "./items.ts";
import subjectModule from "./index.ts";
it("field-plan records validate, dark, band counts 7/13/8 of 28", () => {
  validateFieldPlanRecords(FIELD_PLAN_RECORDS);
  assert.equal(subjectModule.released, false);
  assert.equal(subjectModule.title, "Field Plan (oral practice substitute)");
  assert.equal(FIELD_PLAN_RECORDS.length, 28);
  assert.equal(itemsForGroup("7-10").length, 7);
  assert.equal(itemsForGroup("10-18").length, 13);
  assert.equal(itemsForGroup("18+").length, 8);
  for (const r of FIELD_PLAN_RECORDS) assert.equal(r.provenance, "UNVERIFIED");
});
