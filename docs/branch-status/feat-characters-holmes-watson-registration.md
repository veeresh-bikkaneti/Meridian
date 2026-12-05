# Branch status: Holmes and Watson register as character plug-ins (additive)

- Branch: `feat/characters-holmes-watson-registration`
- Base: `origin/main` at `0c00dfd6` (#662, 2026-12-05). Zero open PRs at
  branch time, so no file conflict; the TD-06.20a composer PR named in
  the brief was not open.
- Code head: `b565ea8d`; this status file is the final commit.
- Outcome (plain words): `src/game/characters/holmes/` and `watson/`
  exist and are discovered by the character registry, each with its
  name, voice, and a lazy rig returning today's pose tables. Nothing in
  the running app calls them yet, so nothing on screen changes.

## Before → after

| Check | Base (0c00dfd6) | Head |
| :--- | :--- | :--- |
| Entry gzip (limit 323,865 B) | 321,227 B | 321,222 B (−5 B; see wobble note) |
| `GAME_APP_SIZE_CEILING` / composer lines | 1,379 / 1,379 | 1,379 / 1,379 (diff empty) |
| Layer-baseline rows (noUpwardImport / noRawIo) | 0 / 0 | 0 / 0 |
| Unit tests (`npm test`) | 1,328 + 3,668 | 1,328 + 3,673 (5 new) |
| `src` diff vs `origin/main` | — | 7 files, +216, only new character files + tests |
| Full diff vs `origin/main` | — | 8 files, +226/−9 (seam doc included) |
| detective-visibility smoke (base vs head) | 4 passed | 4 passed, identical set |

## Commits (all pushed; provenance PASSED at every push)

1. `fb19a3cb` — modules + real-discovery test (G1, +89).
2. `6251ec87` — voice pin test (G2, +26).
3. `48df8a3c` — load/rig-coverage test (G3, +25).
4. `7f7a278d` — lazy-boundary guard (G4, +76).
5. `b565ea8d` — seam-doc correction (G6, +10/−9).
6. This file (status record, docs only).

## Gates (run before every commit; tails in ~/workspace/hw-seam-prep/logs/)

- `npm run typecheck`, `npm test`, `npm run lint:arch`, `npm run
  lint:nav`, `node scripts/check-test-seams.mjs`,
  `node scripts/check-game-app-size.mjs`, the four
  `scripts/*.test.mjs` suites, `node scripts/lint-cards.mjs` (GATE
  PASSED), `npm run check:provenance`: green at every commit.
- `npm run build:pages` + `npm run check:entry-size` +
  `npm run check:seam-bundle`: green at every code head.
- Entry wobble note: builds of near-identical trees measured 321,227,
  321,226, 321,227, 321,220, 321,222 B. Chased, not assumed: a pristine
  baseline rebuild reproduces 321,227 B; `registry.ts`,
  `discoverCharacters`, and the `./holmes|watson/index.ts` glob keys are
  absent from the built assets (grep over `dist/client/assets/`), and
  `station-idle` appears only in the pre-existing detective chunks — so
  no new module is bundled and the folders cost 0 B. The few bytes are
  chunk-split/gzip ordering noise; 2,643 B spare at the head figure.

## Planted failures (all FAIL while planted, PASS after revert; tree clean)

- P1: Watson `voice` `..._02` → `..._03` → voice test FAIL
  (strict-equal AssertionError). Reverted: 2/2 pass.
- P2: Holmes `restPose` `"dock"` → `"dockk"` → load test FAIL
  (strict-equal AssertionError). Reverted: 2/2 pass.
- P3: static `import { HOLMES_POSES_3D }` in `holmes/index.ts` →
  lazy-boundary test FAIL (deep-equal AssertionError). Reverted: 3/3.
- P4: `{ eager: true }` on the registry glob → both the existing
  registry source pin and the new boundary pin FAIL (`/eager\s*:/`).
  Reverted: 12/12 pass.

## Decisions taken

- The real-discovery test lives in `registry.test.ts` (brief's placement);
  voice + rig tests live in the new `pair-registration.test.ts`; the
  lazy guard is its own file. The real glob cannot run under plain Node,
  so discovery is proven over a map built from the real `index.ts`
  modules, and the source pin stays the guard that the production glob
  is lazy.
- The seam doc's stale TD-06.19c follow-up bullet was removed with the
  stale sentence (same stale claim), and the migration bullet was
  reworded to the finish-migration scope (hosts load rigs, `pair3d.ts`
  takes rigs, `pair3d-poses.ts` deleted). No other doc touched.
- No TD id minted: the migration card is `arch-imports.detective-pair-down`,
  not yet on the locked board. Commits use scope `characters`, no id.
- Env repairs (two runtime restarts during this story): the Chrome
  symlink and the proxy shim were both rebuilt and re-verified before
  the e2e runs (shim 3/3 probes 200; Chrome for Testing 153.0.8010.12).

## Open owner questions

1. TD id for the migration story (`arch-imports.detective-pair-down`) when
   the locked ledger is unlocked — this PR carries no id.
2. Nothing else: scope, voices, rest poses, fail-loud, and two-module
   shape were all settled in the accepted design (all 5 yes, 2026-12-04).

## Graph

No `docs/knowledge/graph.json` change (integrator-only file). No new
graph nodes: the seam doc and contract already describe this seam.

Workers Builds does not run on PR heads; only main deploys.
