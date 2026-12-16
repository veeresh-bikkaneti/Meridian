# refactor/td-lint-2b-map-boundary

Base: `4cd261c1` (main at branch, after #726). Draft PR #727.

Goal (TD-LINT-2 slice 2b, kanban TD-17.2b): outside code reaches the
map only through its public entry, `src/map/index.ts`.

## Re-measured on this base

Production references from outside `src/map/` into it: 8 in 5 files,
same as the brief (4 imports, 4 `typeof import("…")` type queries).
Test files that import deep stay exempt and unchanged, except the
stub map key in `build-session-ctx.test.ts`, which is keyed on the
import specifier and had to follow `@/map/satellite-map-host` ->
`@/map` (same deviation as slice 2a).

## Change

- New `src/map/index.ts`: `useMapMode`, `SatelliteMapHost`, type
  `MapModeSource`. Nothing heavy; the MapLibre and fallback chunks stay
  lazy inside the host.
- `eslint/feature-boundary-rule.mjs`: `src/map` joins
  ENFORCED_FEATURES; `TSImportType` nodes are checked, closing the
  type-query gap for every enforced feature.
- 5 caller files: module path only, to `@/map`.
- Rule tests: deep map import, deep type query, outside lazy import
  fire; entry import, entry type query, lazy import inside the host,
  test file pass.
- Board: TD-17.2b In progress with #727 as ref; TD-17 rollup col
  follows; pr-number-map row.

## Entry bundle

main `4cd261c1` rebuilt in this clone: 318,396 B gzip. Branch:
318,486 B (+90 B). Raw bytes of every entry chunk are identical; the
gzip delta comes from module order (the barrel makes the host load
from the composer first). Under the 323,865 B cap, but above main:
needs an owner call.

## Open

- `src/game/admin1.ts:183` computed `import()` of map JSON data; the
  rule cannot see non-literal specifiers.
- Slices left: 2c math, 2d age-profile, 2e game loop.
