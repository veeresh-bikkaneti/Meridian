/**
 * Water & Watershed dark proof — the subject ships dark, so no
 * player surface can list it. The registry's selectReleased
 * is run against the real index.ts (plain Node can import
 * it: index.ts imports only items.ts plus types), beside a
 * released stand-in that proves the mechanism itself lists
 * released subjects. pickerRows over that released list
 * has no water-watershed row in any band, and water-watershed
 * is not a planned subject either, so there is no "Coming
 * soon" card for it anywhere.
 *
 * Proof-it-fails 4 flips `released` to true and expects
 * this file to go red; the flip is never committed.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { selectReleased } from "../kit/registry.ts";
import { pickerRows } from "../shared/picker-rows.ts";
import type { SubjectModule } from "../kit/types.ts";
import waterWatershedModule from "./index.ts";

const STAND_IN: SubjectModule = {
  id: "stand-in",
  title: "Stand-in",
  groups: ["7-10", "10-18", "18+"],
  released: true,
  units: [],
  load: async () => ({ default: undefined as never }),
};

describe("water & watershed ships dark", () => {
  it("selectReleased does not list water-watershed, and does list a released subject", async () => {
    const discovered = {
      "../water-watershed/index.ts": () => import("./index.ts"),
      "../stand-in/index.ts": async () => ({ default: STAND_IN }),
    };
    const released = await selectReleased(discovered);
    assert.deepEqual(
      released.map((mod) => mod.id),
      ["stand-in"],
    );
  });

  it("pickerRows has no water-watershed row in any band", async () => {
    const discovered = {
      "../water-watershed/index.ts": () => import("./index.ts"),
      "../stand-in/index.ts": async () => ({ default: STAND_IN }),
    };
    const released = await selectReleased(discovered);
    for (const group of ["7-10", "10-18", "18+"] as const) {
      const rows = pickerRows(released, group);
      assert.ok(
        rows.every((row) => row.id !== "water-watershed"),
        `no water-watershed row for ${group}`,
      );
    }
  });

  it("the module itself carries released false and the folder id", () => {
    assert.equal(waterWatershedModule.id, "water-watershed");
    assert.equal(waterWatershedModule.released, false);
  });
});
