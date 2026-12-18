/**
 * Item 8 (INV3/INV5): the screen ↔ hash map is a round-trip, and
 * fragments that are not screens — challenge links, home section
 * scroll targets, a bare `#` — name no screen.
 */
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { hashForScreen, isHomeSectionHash, popstateAction, screenForHash } from "./screen-hash.ts";

test("every mapped screen round-trips through its hash", () => {
  for (const screen of [
    "home",
    "globe",
    "geodetective",
    "coldtrail",
    "subjects",
    "mapgames",
    "menu:countries",
    "menu:states",
  ]) {
    const hash = hashForScreen(screen);
    assert.notEqual(hash, null, `${screen} has a hash`);
    assert.equal(screenForHash(hash!), screen);
  }
});

test("unmapped screens push nothing", () => {
  for (const screen of ["boot", "starting", "menu:admin1", "menu:challengeRegions"]) {
    assert.equal(hashForScreen(screen), null, screen);
  }
});

test("non-screen fragments name no screen", () => {
  for (const hash of ["", "#", "#c=abc", "#home-about", "#home-involved", "#case/math"]) {
    assert.equal(screenForHash(hash), null, hash || "(empty)");
  }
});

test("Back out of a live run exits it and shows the opener screen", () => {
  // Removing the run-exit (exitRun) must turn this red: it is the
  // only unit guard on Back-from-#play leaving the run.
  assert.deepEqual(popstateAction("#map-games", true, "globe"), {
    kind: "show",
    screen: "mapgames",
    exitRun: true,
  });
  assert.deepEqual(popstateAction("#home", true, "globe"), {
    kind: "show",
    screen: "home",
    exitRun: true,
  });
  assert.deepEqual(popstateAction("#list/states", true, "globe"), {
    kind: "show",
    screen: "menu:states",
    exitRun: true,
  });
});

test("Back with no live run just shows the popped-to screen", () => {
  assert.deepEqual(popstateAction("#map-games", false, "home"), {
    kind: "show",
    screen: "mapgames",
    exitRun: false,
  });
});

test("Back from #play onto a hash-less entry exits the run to Home", () => {
  assert.deepEqual(popstateAction("", true, "globe"), {
    kind: "show",
    screen: "home",
    exitRun: true,
  });
  // No run mounted: a hash-less entry is not ours to rewrite.
  assert.deepEqual(popstateAction("", false, "home"), { kind: "ignore" });
});

test("unmapped fragments never disturb a live run", () => {
  for (const hash of ["#c=abc", "#home-about", "#"]) {
    assert.deepEqual(popstateAction(hash, true, "globe"), { kind: "ignore" }, hash);
  }
});

test("Forward onto an ended #play rewrites to the showing screen", () => {
  assert.deepEqual(popstateAction("#play", false, "mapgames"), {
    kind: "rewrite",
    hash: "#map-games",
  });
  assert.deepEqual(popstateAction("#play", true, "globe"), { kind: "ignore" });
});

test("home section fragments are scroll targets, never screens", () => {
  for (const hash of ["#home-journal", "#home-about", "#home-map-games", "#home-grownups"]) {
    assert.equal(isHomeSectionHash(hash), true, hash);
    assert.equal(screenForHash(hash), null, hash);
  }
  for (const hash of ["", "#home", "#map-games", "#why-learn", "#c=abc", "#home-"]) {
    assert.equal(isHomeSectionHash(hash), false, hash || "(empty)");
  }
});
