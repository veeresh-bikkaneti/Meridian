# TD-04.2 — images, CSS and JSON are the lowest layer; crash marker moves down

- **Branch:** `refactor/TD-04.2-assets-css-lowest-layer`
- **Base:** `main` @ `37533e9560c1c060f57f1d5565cdee8ad467657f`
- **PR:** #639 (draft) — merges FIRST of the two PRs that edit
  `eslint/layer-baseline.json`; the TD-04.3 toolkit PR merges second and
  merges `main` in.
- **Goal:** Owner rulings (Veeresh, 2026-11-28): images and CSS count as
  the lowest layer; imports point down only; no new exemptions or
  allowlists. Cure the 11 asset-shaped upward-import rows by
  reclassifying assets as content (layer 1), and cure the 12th row
  (entry 38, the map crash marker) by moving the marker core down into
  `src/lib`, so `noUpwardImport` falls 92 → 80 with no baseline growth.

## Done

- **G1 Layer map.** `classify()` in `eslint/layer-rule.mjs`: everything
  under `src/assets/**`, and any file whose extension is not a code
  extension (`.ts/.tsx/.mts/.cts`) — styles, images, JSON, fonts,
  media — is `content` (level 1). Layer table updated in the rule
  header, the `LAYERS` entry and `ARCHITECTURE.md` §1. Permanent cases
  added to `scripts/layer-rule.test.mjs`: CSS/webp/JSON imports from
  `src/components/**` and `src/lib/**` are legal; a code file under
  `src/assets/**` importing a screen fails.
- **G2 Crash marker down.** New `src/lib/map-crash-marker.ts` holds
  `MAP_MODE_DECAY_MS`, `MAP_CRASH_MARKER_KEY`,
  `writeDurableMapCrashMarker` and `hasDurableMapCrashMarker` with the
  storage as a required parameter and no platform import.
  `src/map/capability.ts` keeps the platform-backed default as thin
  wrappers (no storage passed → the real localStorage through the
  storage port) and re-exports the constants, so every existing call
  site and test behaves byte-identically. `src/lib/observability.ts`
  now imports the marker from `./map-crash-marker.ts`; no non-test
  file under `src/lib` imports the map capability module.
- **One extra cure the reclassification surfaced:**
  `src/assets/why-learn/subject-card-media.ts` held a type-only import
  of `CardFilmMedia` from the domain layer, which becomes an upward
  import the moment the file counts as content. The record is now
  annotated with the structural shape inline (the sibling asset
  modules export unannotated records), still checked against
  `CardFilmMedia` at every use site by `tsc`. No baseline row was
  added for it.
- **G3 Baseline.** Exactly the 12 rows deleted from
  `eslint/layer-baseline.json` (11 asset rows + the observability →
  map capability row); `LIMITS.noUpwardImport` lowered 92 → 80 in
  `scripts/test-regression-wave.mjs` and its test pins moved to the
  new boundary. The diff on the two files is deletions and the one
  lowered number only.

## Gate numbers (commit 1, local)

- `npm run typecheck` clean; `npm test` 3563/3563 pass (includes
  `src/map/capability.test.ts` and the observability tests, unchanged).
- `npm run lint:arch` clean — noRawIo 0, noUpwardImport 80 (baseline).
- `npm run lint:nav` clean — shell-ban 1 (at the `LIMITS.shellBan` cap).
- Entry JS gzip 321,066 B ≤ 323,865 B (`vite build` output;
  `build:pages`' local postbuild fingerprint-sw step fails on this
  machine identically on pristine main — environmental, CI decisive).
- `node scripts/check-game-app-size.mjs`: game-app.tsx 2,259 lines =
  2,259 ceiling (untouched by this PR).
- `node --test scripts/layer-rule.test.mjs scripts/layer-baseline.test.mjs`:
  pass (layer-rule 26/26 including the new TD-04.2 cases).
- Narrow e2e `shared-shell-adoption.desktop`: 3/3 pass on this tree,
  3/3 pass on the pristine base — identical.
- Provenance: real local run on a scratch range reproducing the pushed
  commits, `PASSED for HEAD~1..HEAD` per commit; each pushed tree hash
  equals the locally gated scratch tree hash.

## Planted failures (run, captured, reverted)

- P1 `src/lib/x.ts` imports `../components/home-globe.tsx` →
  lint:arch FAIL: "Upward import: domain (layer 2) must not import
  feature (layer 5)" (exit 1).
- P2 `src/assets/home-v5/x.ts` imports `@/components/home-globe` →
  FAIL: "Upward import: content (layer 1) must not import feature
  (layer 5)" (exit 1).
- P3 `src/components/x.tsx` imports a `.css` and a `.webp` → PASS
  (exit 0, no findings).
- P4 re-adding the deleted row `src/lib/og/share-meta.ts|./site.json`
  → `layer-baseline.test.mjs` FAIL: "baselined 1x but the file now
  has 0 — stale entry, remove it from eslint/layer-baseline.json".
- P5 re-adding `import … from "../map/capability.ts"` to
  `observability.ts` → lint:arch FAIL: "Upward import: domain
  (layer 2) must not import feature (layer 5)" (exit 1).

## Open

- CI on the final head: read once when it finishes (build job and
  GitGuardian were green on commit 1; e2e jobs were still running at
  the time of writing). Workers Builds does not run on PR heads.
- Merge order: this PR first, TD-04.3 second (it merges `main` in and
  resolves the baseline by keeping the smaller one).

## Next

- Reviewer pass on PR #639; merge is the owner's word only.

## Graph

- Adds: decision node — owner ruling 2026-11-28, "images and CSS count
  as the lowest layer; imports point down only; no new exemptions"
  (decided-by Veeresh, source: TD-04.2 task brief).
- Adds: module node `src/lib/map-crash-marker.ts`; edge
  `src/lib/observability.ts` depends-on `src/lib/map-crash-marker.ts`
  (supersedes its depends-on edge to the map capability module for the
  crash marker).
