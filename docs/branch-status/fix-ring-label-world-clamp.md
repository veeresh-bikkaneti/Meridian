# fix/ring-label-world-clamp

FW-09.15: ring label beside its ✕, far-ring kid words, one world.
Owner screenshot 2026-12-17 (Capitals & Flags, Guess 2 of 6): a
12,788 km miss drew its "7,946 mi" label over the US west coast while
the ✕ sat over Arabia, the gold ring looped through Antarctica, and
the world duplicated at both edges. Triage council (player, critique,
architect) priced the fix; owner tapped "Fix ring label + world clamp
now". Clue-above-fold layout and pair placement are separate lanes
(mockup-first / pair lane) and are not touched here.

What changed:

- Label anchor (`ringLabelAnchor` in `src/game/loop/rings.ts`): small
  rings (≤1,500 km) keep the label on the ring's north point; bigger
  rings put it on the direction-arrow shaft toward the target, capped
  2,500 km from the ✕. Label + arrow + ✕ read as one feedback object
  at every miss distance. Cold Trail evidence labels use the same
  capped anchor (north, no bearing known).
- Far-ring words (`farRingWords`): past a quarter of the planet
  (>10,007.5 km) the map legend gains a visible kid-words line — the
  ring wraps the far side of the world and the answer sits on it —
  and the screen-reader ring announcement carries the same line.
- One world (`LoopMap`): `minZoom` is the container-derived
  one-world fill zoom (`worldFillZoom`, recomputed on resize) and
  `maxBounds` is the single world, so zoom-out/pan can never show a
  second Australia. `renderWorldCopies` stays ON deliberately: ring
  longitudes unwrap past ±180 and rely on renderer wrapping, so
  turning copies off could clip a far ring; with the floor + bounds
  the viewport never exceeds one world, so copies are never seen.

Tests, negative-first with sabotage controls:

- `rings.test.ts`: label ≤2,500 km from its ✕ across radii
  100–20,015 km, five guess spots, five bearings (sabotage: restore
  the north-point anchor → red); far words appear exactly past the
  quarter-planet threshold (sabotage: double the threshold → red);
  `worldFillZoom` fills without overshoot at 390/768/1280/1920;
  far-ring vertices wrap inside the clamp frame (the copies-on gate).
- `tests/e2e/detective-ring-clamp.mobile.spec.ts`: real far guess
  (Honolulu vs Beersheba) at 390px — far words visible, label-to-✕
  ≤2,505 km from live map features, ring still drawn, zoom-out spam
  stops at the floor, longitude span ≤360.5°.

Entry JS gzip: 319,901 B (limit 323,865 B) on build:pages —
LoopMap/LoopScreen are lazy chunks, entry essentially untouched.
