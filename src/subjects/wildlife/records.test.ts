import { it } from "node:test";
import assert from "node:assert/strict";
import { validateWildlifeRecords } from "./validate.ts";
import { WILDLIFE_RECORDS, itemsForGroup } from "./items.ts";
import wildlifeModule from "./index.ts";
it("wildlife records validate, dark, 70 records, band counts 28/35/7", () => {
  validateWildlifeRecords(WILDLIFE_RECORDS);
  assert.equal(wildlifeModule.released, false);
  assert.equal(WILDLIFE_RECORDS.length, 70);
  assert.equal(new Set(WILDLIFE_RECORDS.map((r) => r.id)).size, 70);
  const byTopic = new Map<string, number>();
  for (const r of WILDLIFE_RECORDS) {
    assert.ok(r.topicId, `${r.id} topicId`);
    byTopic.set(r.topicId, (byTopic.get(r.topicId) ?? 0) + 1);
  }
  assert.equal(byTopic.size, 7);
  for (const count of byTopic.values()) assert.equal(count, 10);
  assert.equal(itemsForGroup("7-10").length, 28);
  assert.equal(itemsForGroup("10-18").length, 35);
  assert.equal(itemsForGroup("18+").length, 7);
  for (const r of WILDLIFE_RECORDS) {
    assert.equal(r.released, false);
    assert.equal(r.educatorVerdict, "UNVERIFIED");
    assert.equal(typeof r.provenance, "object", `${r.id} provenance shape`);
    if (typeof r.provenance !== "object") continue;
    assert.ok(r.provenance.source.length > 0, `${r.id} provenance source`);
    assert.match(r.provenance.verifiedOn, /^\d{4}-\d{2}-\d{2}$/);
  }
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
