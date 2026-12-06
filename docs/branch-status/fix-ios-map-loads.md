# fix/ios-map-loads — branch status

**Done:** all three stories built and gated on base `248fbf8c`. Draft PR
only — awaiting the owner's merge. Next step: owner review; after merge,
please check prod on an older iPhone (see open questions).

## What changed (plain words)

Older iPhones (Safari 15–16.3) could not load the map at all: the
production map chunk contained class static blocks, a syntax error
before Safari 16.4, so the chunk never parsed and the "Try again" card
reloaded into the same failure. Now the client bundle is built for
Safari 15, MapLibre is 6.21, and the static fallback map loads in its
own tiny chunk before MapLibre — a map-chunk failure of any kind
(load, timeout, parse, WebGL2) shows the playable fallback instead of
a looping reload card.

## Numbers (base 248fbf8c → head)

| Commit | Entry gzip | Map chunk (webgl2-unavailable) raw / gzip | Notes |
| --- | --- | --- | --- |
| base | 321,357 B | 1,028,172 / 273,483 | static{ present: map chunk 11, copied shared worker 6; lookbehind in ClueScene chunk |
| A `fix(build)` | 321,915 B (+558) | 1,028,150 / 273,433 | check:syntax clean; rg `static{` = 0, rg lookbehind = 0 over dist/client |
| C `fix(map)` 6.21 | 321,915 B (+558) | 1,084,784 / 294,002 | MapLibre 6.21.0 in lock; entry unchanged |
| B `fix(map)` fallback | 322,207 B (+850) | 1,084,784 / 294,002 | NEW fallback chunk `scout-fallback-*.js` raw 3,494 / gzip 1,626; satellite-map chunk raw 51,511 → 48,476 |

- Entry limit 323,865 B — never raised; headroom 1,658 B.
- Layer baselines: noUpwardImport 0, noRawIo 0 — equal to base.
- Composer diff (`src/routes/-game-app.tsx`): empty.
- Required workflows untouched: `.github/workflows/node.js.yml` and
  `.github/workflows/detective-e2e.yml` are not in the diff. The new
  `check:syntax` job lives in its own non-required workflow
  (`.github/workflows/syntax-check.yml`).

## Gates (head)

- `npm run typecheck` clean · `npm test` green (scripts 1,344; src 3,703; 0 fail)
- `npm run lint:arch` · `npm run lint:nav` — both clean (max-warnings 0)
- Script suites: layer-rule, layer-baseline, test-regression-wave,
  check-game-app-size, check-syntax — 61/61
- `node scripts/check-game-app-size.mjs` passes unchanged (ceiling 1238 = composer lines)
- `node scripts/check-test-seams.mjs` PASS · `npm run check:provenance` PASSED
- `npm run build:pages` + `check:entry-size` + `check:seam-bundle` PASS
- `npm run check:syntax` PASS: "no post-Safari-15 syntax in dist/client"
- Map suites: `src/map/*.test.ts` 188/188; map-error-boundary suites 19/19
- Narrow e2e (shared-shell-adoption, desktop): base 3 passed, head 3
  passed — no differences. No Scout Playwright project exists; the
  remount and old-iOS parse paths are not observable in e2e.
- Workers Builds does not run on PR heads.

## Planted failures (FAIL while planted → PASS after revert)

- P1: removed `build.target` and rebuilt → `check:syntax` FAIL
  ("webgl2-unavailable: 12 × class static block"). Reverted → PASS.
  (The copied workers stayed clean — the plugin transform works alone.)
- P2: planted a lookbehind into the dist ClueScene chunk →
  `check:syntax` FAIL ("1 × regex lookbehind"). Removed → PASS.
- P3: removed the host's chunk-failure → fallback branch →
  map-error-boundary behavior test FAIL (6/7). Reverted → PASS (7/7).
- P4: restored the pre-PR static import of ScoutFallbackMap in
  satellite-map.tsx → source-pin test FAIL (6/7). Reverted → PASS (7/7).

## Decisions taken

- Build floors: `chrome107 / edge107 / firefox104 / safari15 / ios15`.
  Only the Safari/iOS floor moves down from Vite 8's Baseline default;
  the Chromium/Firefox floors stay at their modern Baseline values
  (87/78 floors pushed entry gzip to 325,782 B — over the limit —
  because they force extra down-levelling the Safari floor does not).
- The copied MapLibre worker files are lowered with vite's
  `transformWithEsbuild` (target safari15) inside the existing worker
  plugin: they are raw copies, so `build.target` never reaches them,
  and 6.21's self-contained worker source itself contains a `static{`.
- MapLibre 6.13 made the worker self-contained and `maplibre-gl-shared.mjs`
  an empty file kept for copy steps; both filenames still ship in 6.21,
  so the plugin's file list is unchanged.
- `MapMark` needed no new module: scout-fallback now imports the type
  from `src/lib/map-view-types.ts`, its real home (satellite-map
  re-exports it from there).
- The host's chunk boundary catches any failure from the lazy map
  subtree; the outer MapErrorBoundary still owns GeoDetective / Cold
  Trail and is the last resort if the fallback chunk itself fails.

## Open questions

- **Real-device gap: no older iPhone was available for this work.**
  Everything above is proven at the bundle/test level only. Owner:
  please check prod on an older iPhone (iOS 15–16.3) after merge —
  the map should load, or show the static fallback, never a looping
  "Try again" card.
- Chunk 2 (low-memory scout behaviour) overlaps `satellite-map.tsx`
  and must wait for this PR, per the brief.

## Graph

- Adds: `scripts/check-syntax.mjs` (gate), `.github/workflows/syntax-check.yml`
  (non-required job). No graph.json edits (integrator-only).
