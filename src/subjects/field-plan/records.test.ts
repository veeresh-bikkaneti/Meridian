import { it } from "node:test";
import assert from "node:assert/strict";
import { validateFieldPlanRecords } from "./validate.ts";
import { FIELD_PLAN_RECORDS, itemsForGroup } from "./items.ts";
import subjectModule from "./index.ts";
it("field-plan records validate, dark, band counts 2/4/2", () => {
  validateFieldPlanRecords(FIELD_PLAN_RECORDS);
  assert.equal(subjectModule.released, false);
  assert.equal(subjectModule.title, "Field Plan (oral practice substitute)");
  assert.equal(itemsForGroup("7-10").length, 2);
  assert.equal(itemsForGroup("10-18").length, 4);
  assert.equal(itemsForGroup("18+").length, 2);
  for (const r of FIELD_PLAN_RECORDS) assert.equal(r.provenance, "UNVERIFIED");
});
