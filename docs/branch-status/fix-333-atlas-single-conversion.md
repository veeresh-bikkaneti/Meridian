# Atlas single conversion (#333) — status

Branch `fix/333-atlas-single-conversion`, based on main `c5a1b2d7`.

## Result

- The region index ↔ territory preload share named in #333 already
  landed in PR #604 (`src/lib/atlas-geometry.ts`); the issue stayed
  open because one consumer still converted on its own: the boundary
  bands (`src/map/boundary-bands.ts`), painted in the map's load
  handler and on zoom, walked the countries-50m arcs again in
  `getCountries50m()` and the states-10m arcs again in
  `getUsStates10m()`, each time retaining a second polygon copy.
- This branch routes both through the shared `convertCountries` /
  `convertStates` in `src/lib/atlas-geometry.ts`. The dynamic JSON
  imports stay exactly as they were, so load timing and deferral are
  unchanged; only the conversion is shared. Land-110m and the admin-1
  chunks are different datasets and stay local.

## Proof

- New test `src/map/atlas-geometry-boundary-share.test.ts`: boot path
  (region index + territory preload, conversion count 1), then the
  countries and admin-1 bands. On the un-fixed base it fails with
  retained country copies = 2; after the fix the bands retain the
  shared collection (count stays 1, coordinate arrays identical by
  reference, Hyderabad still resolves to India).
- Retained bytes (JSON-stringified GeoJSON, node script, two
  independent `feature()` conversions vs one shared): countries
  7,876,796 → 3,938,398 B; states 1,157,016 → 578,508 B; total
  9,033,812 → 4,516,906 B when both bands have painted.
- Existing region/territory/boundary suites unchanged and green;
  full `npm test` green; typecheck, lint:arch, lint:nav clean.
- Entry size: 322,575 B gzip before → 322,562 B after (cap 323,865 B).

## Open

- `src/game/admin1.ts` still converts states-10m for its own
  bbox-tagged copies — it mutates each feature (`f.bbox = …`), so it
  cannot adopt the shared features without a copy-first change.
  Separate slice; not part of the countries duplication in #333.
- Emulation-rig `map_ready` timing was not re-run in this lane
  (unit + measurement evidence only); the conversion removed here
  runs at band paint, after the `map_ready` milestone is recorded.
