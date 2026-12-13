/**
 * Forest Cruiser dark proof + lazy boundary.
 *
 * Dark: the registry's selectReleased does not list the subject
 * and the picker rows carry no forest-cruiser row for any band,
 * so no player surface can reach it while released is false.
 * The picker test feeds selectReleased the module the way the
 * glob would, so flipping released to true turns this red —
 * that flip is the owner's word, in its own pull request.
 *
 * Lazy boundary: index.ts and items.ts are read as text and
 * must not import React, the scene renderer, the scenes or the
 * stage, so the subject adds nothing to the entry bundle; the
 * case flow rides load() only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import forestCruiserModule from "./index.ts";
import { selectReleased } from "../kit/registry.ts";
import { pickerRows } from "../shared/picker-rows.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const BANDS = ["7-10", "10-18", "18+"] as const;

it("the module ships dark and the registry does not list it", async () => {
  assert.equal(forestCruiserModule.id, "forest-cruiser");
  assert.equal(forestCruiserModule.title, "Forest Cruiser");
  assert.equal(forestCruiserModule.released, false);
  assert.deepEqual(forestCruiserModule.groups, ["7-10", "10-18", "18+"]);
  const listed = await selectReleased({
    "../forest-cruiser/index.ts": async () => ({ default: forestCruiserModule }),
  });
  assert.deepEqual(listed, []);
});

it("picker rows carry no forest-cruiser row for any band", async () => {
  const released = await selectReleased({
    "../forest-cruiser/index.ts": async () => ({ default: forestCruiserModule }),
  });
  for (const band of BANDS) {
    const rows = pickerRows(released, band);
    assert.ok(
      !rows.some((row) => row.id === "forest-cruiser"),
      `${band}: no forest-cruiser row while dark`,
    );
  }
});

it("index.ts and items.ts stay out of the entry bundle's reach", () => {
  for (const file of ["index.ts", "items.ts"]) {
    const text = readFileSync(join(HERE, file), "utf8");
    assert.ok(!/(from\s+|import\s+)["']react["']/.test(text), `${file} must not import react`);
    assert.ok(!/ClueScene/.test(text), `${file} must not import the scene renderer`);
    assert.ok(!/from\s+["']\.\/scenes/.test(text), `${file} must not import ./scenes`);
    assert.ok(!/from\s+["']\.\/stage/.test(text), `${file} must not import ./stage`);
    assert.ok(!/from\s+["']three["']/.test(text), `${file} must not import three.js`);
  }
});
