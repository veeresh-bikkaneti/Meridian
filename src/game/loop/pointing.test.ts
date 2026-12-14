import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

/**
 * PT-1 pointing pins. The three behaviours below live in components
 * with no unit-test seam (a MapLibre click handler, a scroll effect, a
 * portal button), so these tests pin the wiring in source, the same
 * way clue-watchdog.test.ts does. Each one fails if the old behaviour
 * is restored; the browser checks in the PR prove the visible result.
 */

function source(path: string): string {
  return readFileSync(new URL(path, import.meta.url), "utf8");
}

test("AC-1: the map tap handler guesses the tap point, never the snapped place", () => {
  const loopMap = source("../../components/ui/LoopMap.tsx");
  assert.ok(
    loopMap.includes("nearPlaceEntry(hit, normalizeLon(e.lngLat.lng), clampLat(e.lngLat.lat))"),
    "tap near a place must select nearPlaceEntry at the tap coordinates",
  );
  assert.ok(
    !loopMap.includes("onSelectPlace(hit)"),
    "the snapped place itself must never become the guess",
  );
  // Cold Trail taps already used raw coordinates and must not change.
  assert.ok(loopMap.includes("onPlacementTap(normalizeLon(e.lngLat.lng), clampLat(e.lngLat.lat))"));
  assert.ok(loopMap.includes("onMapTap(normalizeLon(e.lngLat.lng), clampLat(e.lngLat.lat))"));
});

test("AC-2: word and arrow share the one flat-map bearing", () => {
  const loopMap = source("../../components/ui/LoopMap.tsx");
  assert.ok(loopMap.includes("flatMapBearing([g.lon, g.lat], [target.lon, target.lat])"));
  assert.ok(!loopMap.includes("initialBearing"), "arrow must not use the great-circle bearing");
  assert.ok(!source("./evaluate.ts").includes("initialBearing"));
  assert.ok(!source("./engine.ts").includes("initialBearing"));
});

test("AC-3: confirming a guess cannot scroll the page to the new clue", () => {
  const host = source("./detective/DetectiveHost.tsx");
  // The reading scroll runs on case open only. A READING phase entered
  // after a guess (next clue unlocked) must not move the page.
  assert.ok(
    host.includes('if (phase !== "CASE_OPEN") return;'),
    "reading scroll must be gated to CASE_OPEN",
  );
  assert.ok(
    !host.includes('phase !== "CASE_OPEN" && phase !== "READING"'),
    "READING must not re-enter the reading scroll",
  );
  // Once per case: a per-clue key re-arms on every guess while the
  // phase is still CASE_OPEN, scrolling after each confirm.
  assert.ok(host.includes("const key = `${caseIndex}`;"));
  assert.ok(!host.includes("${caseIndex}:${cluesRevealed}"));
});

test("AC-4: no invisible button over Holmes on the map swallows taps", () => {
  const host = source("./detective/DetectiveHost.tsx");
  assert.ok(
    !host.includes("detective-holmes-mute-map"),
    "the map Holmes mute alias must stay removed",
  );
  const css = source("./detective/detective.css");
  assert.ok(!css.includes(".detective-holmes-mute-map"));
  // His figure and wrapper stay tap-transparent; the sound chip (the
  // tappable mute on the map) stays pointer-events: auto.
  assert.match(css, /\.detective-host-holmes \{[^}]*pointer-events: none;/);
  assert.match(css, /\.detective-host-figure \{[^}]*pointer-events: none;/);
  assert.match(css, /\.detective-sound-chip \{[^}]*pointer-events: auto;/);
});
