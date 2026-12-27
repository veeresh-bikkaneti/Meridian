import { it } from "node:test";
import assert from "node:assert/strict";
import { validateWildlifeRecords } from "./validate.ts";
import { WILDLIFE_RECORDS, itemsForGroup } from "./items.ts";
import wildlifeModule from "./index.ts";
it("wildlife records validate, dark, 70 records, band counts 28/35/7", () => {
  validateWildlifeRecords(WILDLIFE_RECORDS);
  assert.equal(wildlifeModule.released, false);
  assert.equal(WILDLIFE_RECORDS.length, 70);
  assert.equal(itemsForGroup("7-10").length, 28);
  assert.equal(itemsForGroup("10-18").length, 35);
  assert.equal(itemsForGroup("18+").length, 7);
  const topics = new Map<string, number>();
  for (const r of WILDLIFE_RECORDS) {
    topics.set(r.topicId ?? "", (topics.get(r.topicId ?? "") ?? 0) + 1);
    assert.equal(r.released, false, r.id);
    assert.equal(r.educatorVerdict, "UNVERIFIED", r.id);
    assert.ok(typeof r.provenance === "object", r.id);
    assert.ok(r.provenance.source.length > 0, r.id);
    assert.match(r.provenance.verifiedOn, /^\d{4}-\d{2}-\d{2}$/, r.id);
  }
  assert.equal(topics.size, 7);
  for (const [topic, count] of topics) assert.equal(count, 10, topic);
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
