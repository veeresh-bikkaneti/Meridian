/**
 * Range stays dark: not in selectReleased, not in picker rows.
 * A released stand-in proves the test can see a live subject.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { selectReleased } from "../kit/registry.ts";
import { pickerRows } from "../shared/picker-rows.ts";
import type { SubjectModule } from "../kit/types.ts";
import rangeModule from "./index.ts";
import { RANGE_RECORDS } from "./items.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;
const STAND_IN: SubjectModule = {
  id: "stand-in",
  title: "Stand-in",
  groups: ["7-10", "10-18", "18+"],
  released: true,
  units: [],
  load: async () => ({ default: undefined as never }),
};

it("selectReleased omits range and lists a released stand-in", async () => {
  const released = await selectReleased({
    "../range/index.ts": async () => ({ default: rangeModule }),
    "../stand-in/index.ts": async () => ({ default: STAND_IN }),
  });
  assert.deepEqual(released.map((mod) => mod.id), ["stand-in"]);
});

it("picker rows have no range row in any band", async () => {
  const released = await selectReleased({
    "../range/index.ts": async () => ({ default: rangeModule }),
  });
  for (const band of BANDS) {
    assert.equal(pickerRows(released, band).some((row) => row.id === "range"), false);
  }
});

it("the module and all 70 records are explicitly dark", () => {
  assert.equal(rangeModule.released, false);
  assert.equal(rangeModule.id, "range");
  assert.equal(RANGE_RECORDS.length, 70);
  assert.equal(RANGE_RECORDS.every((record) => record.released === false), true);
});
