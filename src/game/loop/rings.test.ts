import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  HALF_CIRCUMFERENCE_KM,
  LABEL_MAX_FROM_X_KM,
  QUARTER_CIRCUMFERENCE_KM,
  destination,
  farRingWords,
  guessArrow,
  isFarRing,
  ringLabelAnchor,
  ringPolygon,
  worldFillZoom,
} from "./rings.ts";
import { distanceKm, pointInRing } from "../geo.ts";

test("destination travels the right distance on the bearing", () => {
  // Due north 1000 km from the equator.
  const [lon, lat] = destination(0, 0, 0, 1000);
  assert.ok(Math.abs(lon) < 1e-9, `lon ${lon}`);
  assert.ok(Math.abs(lat - 8.99) < 0.05, `lat ${lat}`);
  // Round trip: distance back is ~1000 km.
  const back = distanceKm([lon, lat], [0, 0]);
  assert.ok(Math.abs(back - 1000) < 1, `back ${back}`);
});

test("ringPolygon closes and has the right radius", () => {
  const poly = ringPolygon(2.35, 48.85, 500, 36);
  assert.equal(poly.type, "Polygon");
  const ring = poly.coordinates[0]!;
  assert.equal(ring.length, 37); // steps + closing point
  const first = ring[0]!;
  const last = ring[ring.length - 1]!;
  assert.deepEqual(first, last);
  for (const pt of ring) {
    const ll = pt as [number, number];
    const d = distanceKm([2.35, 48.85], ll);
    assert.ok(Math.abs(d - 500) < 2, `ring point ${d} km`);
  }
});

test("ringPolygon unwraps longitudes across the antimeridian", () => {
  // Tokyo-scale miss: the 8,764 km ring wraps the planet. Without
  // unwrapping, destination()'s [-180, 180] normalization tears the
  // polygon (350°+ jump) and the tile worker drops it (zero features).
  const poly = ringPolygon(139.6917, 35.6895, 8764.06);
  const ring = poly.coordinates[0]!;
  let maxJump = 0;
  for (let i = 1; i < ring.length; i++) {
    maxJump = Math.max(maxJump, Math.abs(ring[i]![0] - ring[i - 1]![0]));
  }
  assert.ok(maxJump < 30, `max longitude jump ${maxJump}° (torn ring)`);
  // Still an exact-km circle: every point is 8,764 km from Tokyo
  // (distanceKm handles out-of-range longitudes).
  for (const pt of ring) {
    const d = distanceKm([139.6917, 35.6895], pt as [number, number]);
    assert.ok(Math.abs(d - 8764.06) < 5, `ring point ${d} km`);
  }
});

test("ringPolygon reframes a far ring around the antipode, exactly (issue #166)", () => {
  // Point Nemo → Ankara: a 17,895 km miss, far past the quarter-planet
  // threshold. The true circle is the same point set as a 2,120 km circle
  // around Nemo's antipode (48.8766, 56.6067) — the reframe must draw
  // THAT loop, in the primary world copy (every longitude inside
  // [-180, 180]), not a loop stranded at unwrapped longitudes.
  const guess: [number, number] = [-123.3933, -48.8766];
  const antipode: [number, number] = [56.6067, 48.8766];
  const poly = ringPolygon(guess[0], guess[1], 17895);
  const ring = poly.coordinates[0]!;
  assert.equal(ring.length, 73);
  assert.deepEqual(ring[0], ring[ring.length - 1]);
  const reframedKm = HALF_CIRCUMFERENCE_KM - 17895;
  for (const pt of ring) {
    const ll = pt as [number, number];
    assert.ok(Math.abs(ll[0]) <= 180, `longitude ${ll[0]} escaped the world copy`);
    assert.ok(Math.abs(distanceKm(guess, ll) - 17895) < 5, `ring point ${distanceKm(guess, ll)} km from guess`);
    assert.ok(
      Math.abs(distanceKm(antipode, ll) - reframedKm) < 5,
      `ring point ${distanceKm(antipode, ll)} km from antipode`,
    );
  }
});

test("ringPolygon threshold: below frames the guess, above frames the antipode", () => {
  // Frame containment is the observable the renderer depends on: the
  // traced loop must enclose the point it was traced around. (Signed
  // area is NOT asserted — its sign depends on the winding convention.)
  const below = ringPolygon(0, 0, 10006).coordinates[0]! as [number, number][];
  assert.ok(pointInRing([0, 0], below), "10,006 km ring frames its centre");
  for (const pt of below) {
    assert.ok(Math.abs(distanceKm([0, 0], pt) - 10006) < 5, `ring point ${distanceKm([0, 0], pt)} km`);
  }
  const above = ringPolygon(0, 0, 10009).coordinates[0]! as [number, number][];
  const antipode: [number, number] = [-180, 0];
  assert.ok(pointInRing(antipode, above), "10,009 km ring frames the antipode");
  assert.ok(!pointInRing([0, 0], above), "10,009 km ring no longer frames the guess");
  for (const pt of above) {
    assert.ok(
      Math.abs(distanceKm(antipode, pt) - (HALF_CIRCUMFERENCE_KM - 10009)) < 5,
      `ring point ${distanceKm(antipode, pt)} km from antipode`,
    );
  }
  assert.ok(QUARTER_CIRCUMFERENCE_KM > 10006 && QUARTER_CIRCUMFERENCE_KM < 10009);
});

test("ringPolygon near-antipodal miss draws a tiny loop at the antipode", () => {
  // 19,500 km from (0,0): the answer is ~515 km from the antipode
  // (180, 0). The loop must be small, finite, and closed — never a
  // degenerate polygon.
  const poly = ringPolygon(0, 0, 19500);
  const ring = poly.coordinates[0]!;
  assert.deepEqual(ring[0], ring[ring.length - 1]);
  for (const pt of ring) {
    const ll = pt as [number, number];
    assert.ok(Number.isFinite(ll[0]) && Number.isFinite(ll[1]), `vertex ${ll}`);
    assert.ok(
      Math.abs(distanceKm([180, 0], ll) - (HALF_CIRCUMFERENCE_KM - 19500)) < 5,
      `ring point ${distanceKm([180, 0], ll)} km from antipode`,
    );
  }
  // A distance a hair over HALF (geo.ts uses a slightly larger Earth
  // radius, so a true antipodal miss can arrive ~0.03 km over) clamps
  // to the 1 km loop instead of going negative.
  const over = ringPolygon(0, 0, HALF_CIRCUMFERENCE_KM + 0.05).coordinates[0]!;
  for (const pt of over) {
    const ll = pt as [number, number];
    assert.ok(Number.isFinite(ll[0]) && Number.isFinite(ll[1]), `vertex ${ll}`);
  }
});

test("ring label never sits half a planet from its X (FW-09.15)", () => {
  // Owner screenshot case: guess over Arabia, 12,788 km miss. The old
  // north-point anchor landed the label over the US west coast. The
  // label must now stay within LABEL_MAX_FROM_X_KM of the guess at
  // EVERY miss distance, far rings included.
  const guesses: Array<[number, number]> = [
    [67, 33], // Arabia/Pakistan, the photographed X
    [-123.3933, -48.8766], // Point Nemo
    [139.6917, 35.6895], // Tokyo
    [0, 78], // near-pole guess
    [179, -45], // antimeridian guess
  ];
  for (const [lon, lat] of guesses) {
    for (const distKm of [100, 1499, 1501, 4000, 8764, 10006, 10009, 12788, 17895, 19500, 20015]) {
      for (const bearing of [0, 90, 200, 315, null]) {
        const label = ringLabelAnchor(lon, lat, distKm, bearing);
        const fromX = distanceKm([lon, lat], label);
        assert.ok(
          fromX <= LABEL_MAX_FROM_X_KM + 5,
          `label ${fromX} km from X at dist ${distKm}, bearing ${bearing}`,
        );
      }
    }
  }
});

test("small ring label stays ON the ring; big ring label rides the arrow shaft", () => {
  // Small ring: north point, exactly distKm from the guess (on the line).
  const small = ringLabelAnchor(2.35, 48.85, 500, 90);
  assert.ok(Math.abs(distanceKm([2.35, 48.85], small) - 500) < 2);
  // Big ring: on the bearing toward the target, inside the arrow shaft
  // (shaft length is 0.3 x distKm), so label + arrow + X read as one.
  const big = ringLabelAnchor(67, 33, 12788, 200);
  const fromX = distanceKm([67, 33], big);
  assert.ok(fromX <= 12788 * 0.3 + 5, `label ${fromX} km along shaft`);
  const tip = guessArrow(67, 33, 200, 12788).shaft.coordinates[1]! as [number, number];
  assert.ok(distanceKm(big, tip) > 100, "label capped before the arrow tip at far range");
});

test("label and arrow unwrap beside an antimeridian guess, never the far edge", () => {
  // Honolulu (-157.8, 21.3) guessing toward Beersheba: bearing runs
  // west across the antimeridian. The label/arrow copies nearest the
  // X sit just west of it (lon < -180 unwrapped); the normalized copy
  // at +179 would render at the opposite map edge, detached again.
  const label = ringLabelAnchor(-157.8, 21.3, 14070, 285);
  assert.ok(Math.abs(label[0] - -157.8) < 40, `label lon ${label[0]} beside X`);
  assert.ok(Math.abs(label[0]) <= 165, `label lon ${label[0]} not split across map edges`);
  const tip = guessArrow(-157.8, 21.3, 285, 14070).shaft.coordinates[1]!;
  assert.ok(Math.abs(tip[0]! - -157.8) < 60, `arrow tip lon ${tip[0]} beside X`);
});

test("far-ring words appear exactly past a quarter of the planet", () => {
  assert.equal(isFarRing(QUARTER_CIRCUMFERENCE_KM - 1), false);
  assert.equal(isFarRing(QUARTER_CIRCUMFERENCE_KM + 1), true);
  assert.equal(farRingWords(4000), null);
  assert.equal(farRingWords(QUARTER_CIRCUMFERENCE_KM), null);
  const words = farRingWords(12788);
  assert.ok(words && words.includes("far side of the world"), `words: ${words}`);
});

test("worldFillZoom: one world exactly fills the container, never less", () => {
  // World px at zoom z is 512 * 2^z. The floor must make the world at
  // least as wide AND tall as the container (no duplicated edge), and
  // no larger than needed (kids keep the widest honest view).
  for (const [w, h] of [[390, 500], [768, 600], [1280, 600], [1920, 800], [320, 420]]) {
    const worldPx = 512 * 2 ** worldFillZoom(w, h);
    assert.ok(worldPx >= Math.max(w, h) - 0.001, `world ${worldPx}px < container ${w}x${h}`);
    assert.ok(worldPx <= Math.max(w, h) * 1.001, `world ${worldPx}px overshoots ${w}x${h}`);
  }
});

test("worldFillZoom stays inside MapLibre zoom bounds for bad container sizes", () => {
  // Crash guard: a hidden or collapsed map container can report zero,
  // tiny, negative, or non-finite dimensions during a transition. The
  // resulting minZoom must never leave MapLibre's accepted [-2, 19]
  // range, and a later real size must restore the ordinary floor.
  for (const [w, h] of [
    [0, 0],
    [127, 0],
    [0, 127],
    [-100, -1],
    [Number.NaN, Number.NaN],
    [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
    [Number.NEGATIVE_INFINITY, 0],
  ] as const) {
    assert.equal(worldFillZoom(w, h), -2, `container ${w}x${h}`);
  }
  assert.equal(worldFillZoom(128, 0), -2);
  assert.equal(worldFillZoom(Number.POSITIVE_INFINITY, 512), 0);
  assert.equal(worldFillZoom(1e12, 1e12), 19);
  assert.equal(worldFillZoom(390, 500), Math.log2(500 / 512));
  assert.equal(worldFillZoom(1920, 800), Math.log2(1920 / 512));
});

test("far ring is not clipped by the one-world clamp frame (FW-09.15)", () => {
  // Adversarial gate: clamping must never cut the far ring. Vertices
  // may unwrap a hair past ±180 (antipode near the antimeridian), which
  // is exactly why LoopMap keeps renderWorldCopies ON: the copy at
  // lon-360 lands inside the single-world frame the clamp allows.
  // Every vertex, wrapped into [-180,180], must sit in that frame —
  // and this test fails if copies are ever turned off without a
  // re-proven ring path.
  for (const [lon, lat, distKm] of [
    [67, 33, 12788],
    [-123.3933, -48.8766, 17895],
    [139.6917, 35.6895, 15000],
    [0, 0, 19500],
  ] as const) {
    const ring = ringPolygon(lon, lat, distKm).coordinates[0]!;
    for (const pt of ring) {
      const wrappedLon = (((pt[0]! + 540) % 360) - 180);
      assert.ok(Math.abs(wrappedLon) <= 180, `ring lon ${pt[0]} wraps outside clamp frame`);
      assert.ok(Math.abs(pt[1]!) <= 85.0511, `ring lat ${pt[1]} outside clamp frame`);
    }
  }
});

test("guessArrow points along the bearing and scales with distance", () => {
  const { shaft, head } = guessArrow(0, 0, 90, 1000);
  // Shaft runs due east, 30% of the miss distance.
  const tip = shaft.coordinates[1]! as [number, number];
  assert.ok(Math.abs(tip[1]) < 1e-6, `tip lat ${tip[1]}`);
  assert.ok(tip[0] > 2.5 && tip[0] < 2.9, `tip lon ${tip[0]}`);
  // Head barbs straddle the tip.
  const [left, tip2, right] = head.coordinates;
  assert.deepEqual(tip2, tip);
  assert.ok(left![0] < tip[0] && right![0] < tip[0], "barbs trail the tip");
  assert.ok(left![1] * right![1] < 0, "barbs split north/south");
});

test("guessArrow never collapses on tiny distances", () => {
  const { shaft } = guessArrow(0, 0, 45, 0.2);
  const tip = shaft.coordinates[1]! as [number, number];
  const len = distanceKm([0, 0], tip);
  assert.ok(len >= 1, `arrow length ${len}`);
});
