import { it } from "node:test";
import assert from "node:assert/strict";
import { validateWildlifeRecords } from "./validate.ts";
import { WILDLIFE_RECORDS, itemsForGroup } from "./items.ts";
import wildlifeModule from "./index.ts";
it("wildlife records validate, dark, band counts 4/7/3", () => {
  validateWildlifeRecords(WILDLIFE_RECORDS);
  assert.equal(wildlifeModule.released, false);
  assert.equal(itemsForGroup("7-10").length, 4);
  assert.equal(itemsForGroup("10-18").length, 7);
  assert.equal(itemsForGroup("18+").length, 3);
  for (const r of WILDLIFE_RECORDS) assert.equal(r.provenance, "UNVERIFIED");
});
