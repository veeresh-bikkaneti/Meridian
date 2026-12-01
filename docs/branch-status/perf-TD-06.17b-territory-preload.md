# TD-06.17b — territory loader leaves the first-load set

Branch: `perf/TD-06.17b-territory-preload` · Base: `2f11a2bb` (main, TD-06.19c merged, PR #653)

## Capsule (Tier 2)

- **Goal:** finish issue #621's remaining territory item — the territory
  LOADER chunk (~5,628 B gzip) leaves the entry modulepreload set. The
  countries-50m DATA has been lazy since F2b; only the loader module was
  still first-load, because three entry-graph files statically imported
  `preloadTerritory` from `@/game/territory`.
- **Owner's word:** 2026-12-01 — "Lazy-load them anyway" (the session
  module is the sibling slice, TD-06.17c, its own branch after this one).
- **Change:** new leaf `src/game/territory-preload.ts` — a starter that
  dynamically imports `territory.ts` (module promise cached; a failed
  module import evicts and resolves, never rejects) and delegates every
  call to the real `preloadTerritory()`, so the data loader's own
  memoization and retry-eviction are untouched. The three entry files
  (use-shell-router, use-run-controller, Choose) change only their
  import path. (As built, the starter also serves Play's preloads and
  the scoring/reverse-geocode readers, and Loop/Trail start the load
  through it too — see Scope as built.)
- **Acceptance:** `territory-*.js` absent from `dist/client/_shell.html`
  modulepreloads after `build:pages`; `check:entry-size` passes (as
  built: spare 626 → 2,831 B — see Numbers below for why the growth is
  not the chunk's full 5,628 B); no behavior change (boot restore,
  openRun, onReplay, card prefetches cross the same awaited preload).
- **Tests:** pin updated + new negative pin in
  `territory-lazy-boundary.test.ts` (entry files must not import
  `@/game/territory`); runtime contract executed in new
  `territory-preload.test.ts` (never-rejects, module-import retry
  eviction, import-once + per-call delegation), territory-failure style.
- **Redundancy audit:** one starter, one job — starting the load from
  the entry graph. No second path: the screens' direct imports are the
  data readers' own chunk, unchanged.

## Done

- Starter module + test seam (`setTerritoryModuleImporter`, mirroring
  `setTerritoryImporter`).
- Import path swapped in the 3 entry files; no call site changed.
- Pin test updated (Choose assertion) + TD-06.17b boundary pins added.

## Scope as built (wider than the capsule — three creep edges, all measured from the built preload list)

The first build still preloaded the territory chunk: the starter alone
was not enough. The chunk had three more static edges, each closed:

1. `use-shell-router` + `use-challenge-surface` imported
   `SCORING_VERSION` from `scoring.ts` (which reads `territoryAt`).
   The constant now lives on a leaf, `src/game/scoring-version.ts`;
   `scoring.ts` re-exports it. One source pin relocated with it:
   `challenge.test.ts` now reads the literal from the leaf (same
   invariant, flagged for the panel — the test sits above the mc1
   freeze banner).
2. `use-run-controller` imported the admin-1 preloaders from
   `reverse-geocode.ts` (which reads `territoryAt`). The admin-1
   loaders, caches, and `admin1At` moved to a leaf, `src/game/admin1.ts`
   (no territory import); `reverse-geocode.ts` re-exports them.
3. Play is composed into the shell bundle (frame-sessions → play →
   play-loaded → result-card), so its preloads and the two sync readers
   (`scoring`, `reverse-geocode`) also had to route through the
   starter: the starter now also exposes a fail-closed delegating
   `territoryAt`. `play-loaded`, `result-card`, `LoopScreen`,
   `TrailScreen` start the load via the starter; `unitForLoopTarget`
   moved from `units.ts` into `territory.ts` (its only readers are the
   lazy Loop/Trail screens — `LoopScreen`, `TrailScreen`, and
   `coldtrail/placement.ts`, whose import follows the move), leaving
   `units.ts` pure.

## Numbers (measured on the built tip)

| Measure | Base `2f11a2bb` | This branch |
| :--- | :--- | :--- |
| Entry JS gzip | 323,239 B | **321,034 B** |
| Spare under the 323,865 B cap | 626 B | **2,831 B** |
| `territory-*.js` in `_shell.html` modulepreloads | yes | **no** |

Net is −2,205 B, not the chunk's full −5,628 B: chunk re-factoring
moved topojson's `feature` helper (~2.9 KB raw) into the preload set
via the admin1 leaf. The territory chunk still loads on demand through
the starter's dynamic import.

## Gates (local, narrow per repo rule; CI carries the full suite)

- `tsc --noEmit` clean; `lint:arch` clean; `lint-cards` GATE PASSED;
  `check:provenance` PASSED.
- Touched-area unit tests: 256 pass, 0 fail (territory family, units,
  scoring, reverse-geocode, evaluate, challenge, run, radius, rules,
  placement, run-controller + lazy-boundary pins).
- Sabotage check: reverting Choose's import to `@/game/territory`
  fails the boundary pin 2×; restored green.
- Executed invariant: scoring-territory-pin — region bonus 0 before
  the starter preload, +15 after.

## Next

- CI on the PR, panel on the tip, merge on the owner's word; then
  TD-06.17c (session facade) on a fresh branch from the new main.

## Panel (on `23c4d46d`)

- Architect / Senior Dev / Frontend / UX Researcher / Game Designer /
  DevEx: all APPROVE-WITH-NITS, zero BLOCKs.
- Cure commit (this tip): the starter forwards the optional `timeoutMs`
  and guards a synchronously-throwing importer; kick-on-read pinned by
  name in `territory-preload.test.ts`; split-import comments in
  Loop/Trail; these records corrected (capsule numbers, graph nodes,
  placement.ts named).
- Noted, not cured (chair's disposition): a failed territory MODULE
  import does not join the chunk-reload flow. Reason recorded in the
  starter's header: the chunk is an enhancement (bonus + naming), so a
  stale-deploy 404 leaves the game playable with values absent — never
  wrong — until the next start retries, rather than reloading the page
  over a non-critical chunk.

## Graph

- Add node: module `src/game/territory-preload.ts` (entry-graph starter
  for the territory lazy boundary), edge: territory-preload
  `depends-on` territory (dynamic import).
- Add node: module `src/game/admin1.ts` (admin-1 loaders/caches leaf),
  edges: reverse-geocode `depends-on` admin1; use-run-controller
  `depends-on` admin1.
- Add node: module `src/game/scoring-version.ts` (scoring version
  stamp leaf), edges: scoring `depends-on` scoring-version;
  use-shell-router `depends-on` scoring-version.
  Integrator folds all in at merge.
