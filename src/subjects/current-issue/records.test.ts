import { it } from "node:test";
import assert from "node:assert/strict";
import { validateCurrentIssueRecords } from "./validate.ts";
import { CURRENT_ISSUE_RECORDS, itemsForGroup } from "./items.ts";
import subjectModule from "./index.ts";
it("current-issue records validate, dark, band counts 3/5/2", () => {
  validateCurrentIssueRecords(CURRENT_ISSUE_RECORDS);
  assert.equal(subjectModule.released, false);
  assert.equal(itemsForGroup("7-10").length, 3);
  assert.equal(itemsForGroup("10-18").length, 5);
  assert.equal(itemsForGroup("18+").length, 2);
  for (const r of CURRENT_ISSUE_RECORDS) assert.equal(r.provenance, "UNVERIFIED");
});
