/**
 * Dark proof: selectReleased does not list field-maps, and pickerRows
 * for each band has no field-maps row. The subject is unplanned, so
 * a released:false module shows nowhere.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { selectReleased } from "../kit/registry.ts";
import { pickerRows } from "../shared/picker-rows.ts";
import fieldMaps from "./index.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;

const RELEASED_STUB = {
  id: "chemistry",
  title: "Chemistry",
  groups: ["7-10", "10-18", "18+"],
  released: true,
  units: [
    {
      id: "chemistry:states:solid-liquid",
      group: "7-10" as const,
      objective: "sort a change",
      standard: "UNVERIFIED" as const,
      why: "A hook with no numbers.",
      buildsOn: [],
      useElsewhere: [],
    },
  ],
  load: async () => ({ default: {} }),
};

it("selectReleased omits field-maps and no picker row names it", async () => {
  assert.equal(fieldMaps.released, false);
  assert.equal(fieldMaps.id, "field-maps");
  assert.equal(fieldMaps.title, "Field Maps");
  const listed = await selectReleased({
    "../field-maps/index.ts": async () => ({ default: fieldMaps }),
    "../chemistry/index.ts": async () => ({ default: RELEASED_STUB }),
  });
  assert.equal(
    listed.some((mod) => mod.id === "field-maps"),
    false,
  );
  assert.equal(
    listed.some((mod) => mod.id === "chemistry"),
    true,
  );
  for (const band of BANDS) {
    assert.equal(
      pickerRows(listed, band).some((row) => row.id === "field-maps"),
      false,
      band,
    );
  }
});
