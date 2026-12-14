# fix/pt-1-geodetective-pointing

Task: PT-1 (FW-09.3) GeoDetective pointing fix.

Scope: flat-map (rhumb) bearing for the direction word and map arrow;
tap guess stays at the tap point with a "near <place>" label; confirming
a guess no longer scrolls the page; Holmes no longer swallows map taps.
Board card FW-09.3 updated in the same PR.

Status: build + review loop in progress; draft PR, owner merges.

Open:
- Case-open still scrolls once to the clue card (deliberate, RC2); only
  the post-guess reading scroll was removed.
- Tap-Holmes-to-repeat on the map is gone with the invisible alias;
  the sound chip and Watson replay remain.
- tests/e2e/detective-sound.spec.ts asserts the old tap-Holmes-on-map
  mute; it needs its (d) step updated to the new behaviour if CI runs it.
