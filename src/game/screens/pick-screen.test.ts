/**
 * pickScreen is the contract's priority rule, executed: the helper
 * must not keep a second copy of the screen ids.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { pickScreen, sessionScreenFace } from "./pick-screen.ts";
import type { ScreenModule, ScreenState } from "./contract.ts";

function mod(
  id: string,
  priority: number,
  wants: ScreenModule["wants"],
  extra?: Partial<ScreenModule>,
): ScreenModule {
  return {
    id,
    priority,
    wants,
    load: () => Promise.resolve({ default: () => null }),
    ...extra,
  };
}

function state(open: Record<string, boolean>): ScreenState {
  return { screen: "", subjectId: null, open };
}

const geo = (priority = 10) =>
  mod("geodetective", priority, (s) => s.open?.loopOpen === true, {
    surface: "GeoDetective",
    loadingLabel: "Loading GeoDetective…",
    releaseFlag: "loopOpen",
  });
const cold = (priority = 20) =>
  mod("coldtrail", priority, (s) => s.open?.coldTrailOpen === true, {
    surface: "Cold Trail",
    loadingLabel: "Loading Cold Trail…",
    releaseFlag: "coldTrailOpen",
  });

it("lower priority wins when both shell flags are open", () => {
  const picked = pickScreen([cold(), geo()], state({ loopOpen: true, coldTrailOpen: true }));
  assert.equal(picked?.id, "geodetective");
});

it("a closed flag is not claimed; no open flag claims nothing", () => {
  assert.equal(
    pickScreen([geo(), cold()], state({ coldTrailOpen: true }))?.id,
    "coldtrail",
  );
  assert.equal(
    pickScreen([geo(), cold()], state({ loopOpen: false, coldTrailOpen: false })),
    null,
  );
});

it("swapping priorities hands the tie to the other screen", () => {
  const picked = pickScreen(
    [geo(20), cold(10)],
    state({ loopOpen: true, coldTrailOpen: true }),
  );
  assert.equal(picked?.id, "coldtrail");
});

it("sessionScreenFace returns the module's own card and rejects a bare module", () => {
  assert.deepEqual(sessionScreenFace(geo()), {
    surface: "GeoDetective",
    loadingLabel: "Loading GeoDetective…",
    releaseFlag: "loopOpen",
  });
  assert.throws(
    () => sessionScreenFace(mod("x", 1, () => true)),
    /must name surface, loadingLabel, and releaseFlag/,
  );
});
