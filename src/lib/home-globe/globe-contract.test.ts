/**
 * Contract constants for the landmark globe (docs/mockups/
 * landmark-globe-contract.md sections 3.1-3.5). These pin the approved
 * values so a tuning change has to update the contract on purpose.
 */
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  GLOBE_CONTRACT as C,
  LANDMARK_DRAW_SCALE,
  LANDMARKS,
  OMITTED_LANDMARK_IDS,
  PALETTE,
  PICTURED_LANDMARKS,
} from "./globe-contract.ts";

describe("globe contract — scene and motion constants", () => {
  it("scene values match section 3.1 and 3.2", () => {
    assert.equal(C.radius, 1);
    assert.deepEqual([...C.segments.full], [64, 48]);
    assert.deepEqual([...C.segments.small], [32, 24]);
    assert.equal(C.smallBelowPx, 280);
    assert.equal(C.dprCap, 1.5);
    assert.equal(C.fov, 34);
    assert.equal(C.axialTiltDeg, 23.44);
    assert.equal(C.viewerPitch, 0.12);
    assert.equal(C.startLongitudeDeg, 20);
    assert.equal(C.halo.strength, 0.5);
    assert.equal(C.halo.radius, 1.09);
    assert.equal(C.ring.radius, 1.42);
    assert.equal(C.ring.opacity, 0.45);
    assert.equal(C.plane.speed, 0.35);
  });

  it("motion values match section 3.5", () => {
    assert.equal(C.zoom.start, 5.6);
    assert.equal(C.zoom.min, 1.95);
    assert.equal(C.zoom.max, 8.5);
    assert.equal(C.zoom.diveDist, 2.05);
    assert.equal(C.zoom.diveSeconds, 1.5);
    assert.equal(C.zoom.diveTiltDeg, 53);
    assert.equal(C.dragSens, 0.005);
    assert.equal(C.keySpin, 0.18);
    assert.equal(C.inertiaDamp, 0.92);
    assert.equal(C.inertiaStop, 0.02);
    assert.equal(C.inertiaCap, 6);
    assert.equal(C.autoSpin, 0.12);
    assert.equal(C.resumeAfter, 3.0);
    assert.equal(C.resumeRamp, 1.5);
    assert.equal(C.uprightEase, 0.8);
    assert.equal(C.riseSeconds, 0.8);
  });
});

describe("globe contract — landmarks", () => {
  it("has the thirty-seven landmarks at their contract scales", () => {
    assert.equal(LANDMARKS.length, 37);
    const byId = new Map(LANDMARKS.map((l) => [l.id, l]));
    assert.equal(byId.get("eiffel")?.scale, 0.22);
    assert.equal(byId.get("bigben")?.scale, 0.19);
    assert.equal(byId.get("liberty")?.scale, 0.22);
    assert.equal(byId.get("opera")?.scale, 0.3);
    for (const lm of LANDMARKS) {
      assert.ok(lm.color in PALETTE, `${lm.id} uses a palette colour`);
      assert.ok(lm.scale > 0 && lm.scale <= 0.34, `${lm.id} scale in range`);
    }
  });

  it("reveal tiers and the focus bands match the progressive reveal", () => {
    // Tier A (8.5) is always on the skin; B (2.6) and C (2.2) rise only
    // as the player zooms in — and only inside the focus radius.
    const tiers = new Map<number, number>();
    for (const lm of LANDMARKS) {
      assert.ok(
        lm.revealAt === 8.5 || lm.revealAt === 2.6 || lm.revealAt === 2.2,
        `${lm.id} reveal tier is one of 8.5 / 2.6 / 2.2`,
      );
      tiers.set(lm.revealAt, (tiers.get(lm.revealAt) ?? 0) + 1);
    }
    assert.equal(tiers.get(8.5), 12, "twelve landmarks always on the skin");
    assert.equal(tiers.get(2.6), 17, "seventeen landmarks at the mid tier");
    assert.equal(tiers.get(2.2), 8, "eight landmarks at the deep tier");
    assert.deepEqual(
      C.revealFocus.bands.map(([d, r]) => [d, r]),
      [
        [8.5, 180],
        [5.6, 100],
        [2.6, 35],
        [2.2, 22],
        [2.05, 12],
      ],
      "focus bands: the whole globe at rest, 12 degrees at dive depth",
    );
    for (let i = 1; i < C.revealFocus.bands.length; i++) {
      assert.ok(
        C.revealFocus.bands[i][1] < C.revealFocus.bands[i - 1][1],
        "focus radius shrinks as the camera closes in",
      );
    }
  });

  it("every landmark stands at its true coordinates (accuracy law)", () => {
    const byId = new Map(LANDMARKS.map((l) => [l.id, l]));
    // The old drawn-at nudges put these hundreds of km from home
    // (Niagara in the Atlantic, Acropolis in the Aegean); the pins
    // below are the true spots both globes now draw at.
    assert.deepEqual([byId.get("eiffel")?.lat, byId.get("eiffel")?.lon], [48.858, 2.294]);
    assert.deepEqual([byId.get("bigben")?.lat, byId.get("bigben")?.lon], [51.501, -0.125]);
    assert.deepEqual([byId.get("niagara")?.lat, byId.get("niagara")?.lon], [43.08, -79.075]);
    assert.deepEqual([byId.get("acropolis")?.lat, byId.get("acropolis")?.lon], [37.972, 23.727]);
    const colosseum = byId.get("colosseum");
    assert.deepEqual([colosseum?.lat, colosseum?.lon], [41.89, 12.492]);
    assert.equal(colosseum?.scale, 0.25, "restyled Colosseum scale");
    assert.equal(colosseum?.color, "sandstone", "restyled Colosseum colour");
    for (const lm of LANDMARKS) {
      assert.ok(!("drawnLat" in lm), `${lm.id} carries no drawn-at nudge`);
      assert.ok(!("drawnLon" in lm), `${lm.id} carries no drawn-at nudge`);
    }
  });

  it("the Sphinx is omitted from the pictured landmarks, the Pyramids stay", () => {
    // Accuracy law: the Sphinx's true spot is 0.5 km from the
    // Pyramids, so both cannot stand at globe scale — the Sphinx is
    // omitted rather than moved, on both globes (they picture
    // PICTURED_LANDMARKS, never the raw canon).
    assert.deepEqual([...OMITTED_LANDMARK_IDS], ["sphinx"]);
    const picturedIds = PICTURED_LANDMARKS.map((lm) => lm.id);
    assert.ok(!picturedIds.includes("sphinx"), "Sphinx is not pictured");
    assert.ok(picturedIds.includes("pyramids"), "Pyramids stay pictured");
    assert.equal(PICTURED_LANDMARKS.length, LANDMARKS.length - 1);
    assert.equal(LANDMARK_DRAW_SCALE, 0.55, "pictured landmarks draw at 0.55x");
  });

  it("home-globe pictures PICTURED_LANDMARKS at LANDMARK_DRAW_SCALE", () => {
    // Source pin (round-2 nit): the list test above cannot see the
    // component looping the raw canon or dropping the draw scale.
    const globe = readFileSync(
      new URL("../../components/home-globe.tsx", import.meta.url),
      "utf8",
    );
    assert.ok(
      globe.includes("for (const lm of PICTURED_LANDMARKS)"),
      "home-globe loops the pictured list",
    );
    assert.ok(
      !globe.includes("for (const lm of LANDMARKS)"),
      "home-globe never loops the raw canon",
    );
    assert.ok(
      globe.includes("lm.scale * LANDMARK_DRAW_SCALE"),
      "home-globe applies the draw scale",
    );
  });
});
