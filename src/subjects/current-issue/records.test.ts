import { it } from "node:test";
import assert from "node:assert/strict";
import { validateCurrentIssueRecords } from "./validate.ts";
import { CURRENT_ISSUE_RECORDS, itemsForGroup } from "./items.ts";
import subjectModule from "./index.ts";
it("current-issue records validate, dark, band counts 8/12/8 of 28", () => {
  validateCurrentIssueRecords(CURRENT_ISSUE_RECORDS);
  assert.equal(subjectModule.released, false);
  assert.equal(CURRENT_ISSUE_RECORDS.length, 28);
  assert.equal(itemsForGroup("7-10").length, 8);
  assert.equal(itemsForGroup("10-18").length, 12);
  assert.equal(itemsForGroup("18+").length, 8);
  for (const r of CURRENT_ISSUE_RECORDS) assert.equal(r.provenance, "UNVERIFIED");
});
