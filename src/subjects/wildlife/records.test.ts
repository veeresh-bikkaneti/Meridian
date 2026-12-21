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

it("choice count by band: 3 at 7-10, 4 at 10-18 and 18+ (number entry exempt)", () => {
  const want: Record<string, number> = { "7-10": 3, "10-18": 4, "18+": 4 };
  for (const record of WILDLIFE_RECORDS) {
    for (const [round, answer] of [
      ["main", record.answer],
      ["followUp", record.answer.followUp],
    ] as const) {
      if (!answer || answer.kind === "number") continue;
      assert.equal(
        answer.choices.length,
        want[record.group],
        `${record.id} ${round} (${record.group})`,
      );
    }
  }
});
