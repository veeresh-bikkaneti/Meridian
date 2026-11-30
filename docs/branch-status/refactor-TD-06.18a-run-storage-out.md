# TD-06.18a — run storage helpers leave the game composer

Branch: `refactor/TD-06.18a-run-storage-out` · Base: `0b7fddef` (facts
re-measured on the base; the brief was measured on 647beb3f and every
number matched).

## Done

The saved-game readers and clearers moved verbatim out of
`src/routes/-game-app.tsx` into `src/routes/-game-app/run-storage.ts`
beside the composer: `readRunFrom`, `readRun`, `readMc2Run`,
`clearMc2Run`, `readMc3Run`, `clearMc3Run`, `clearDrop`,
`poolForRunStart`. They drive the platform storage port (layer 3),
so the domain (layer 2) cannot hold them; the composer is their only
consumer (direct `clearDrop()` calls plus prop threading into the
shell hooks, which receive them as typed props and do not import
them). No logic change; the `__meridian_ready` signal stays in the
composer (check-test-seams pin untouched).

## Numbers

| Measure | Base | Head |
| :--- | ---: | ---: |
| Composer lines (`wc -l src/routes/-game-app.tsx`) | 2,259 | 2,045 |
| `GAME_APP_SIZE_CEILING` | 2259 | 2045 (= measured) |
| Entry JS gzip | 320,846 B | 320,733 B (−113 B; limit 323,865 B) |
| noUpwardImport rows | 0 | 0 |
| noRawIo rows | 0 | 0 |
| `npm test` (src suite) | 3,562 pass | 3,568 pass (+6 new) |
| `npm test` (scripts suite) | pass | 1,325 tests, 0 fail |

Gates on the head: typecheck PASS; lint:arch PASS (0 warnings);
lint:nav PASS (0 warnings); script tests 55/55 (layer-rule,
layer-baseline, test-regression-wave, check-game-app-size);
check-game-app-size PASS; check-test-seams PASS; check:provenance
PASS; build:pages PASS; check:entry-size PASS; check:seam-bundle
PASS; lint-cards GATE PASSED; `git diff src/routeTree.gen.ts` empty.

New tests: `src/routes/-game-app/run-storage.test.ts` (6 tests) —
missing slot, corrupt JSON, throwing store, invalid record (edition
/ index range / phase) all read as null; a valid save round-trips;
each clearer removes exactly its own slot. The test loads the real
module through the repo's resolve-hook pattern (privacy-copy.test.ts)
because the module graph uses `@/` specifiers.

## Planted failures (plant → FAIL → revert → PASS)

- P1: one line appended to the composer → check-game-app-size FAIL
  ("2,046 lines, 1 over the 2,045 ceiling"); reverted → PASS.
- P2: ceiling raised to 2046 → FAIL ("ceiling 2,046 is higher than
  the real count 2,045"); reverted → PASS.
- P3: `readRunFrom` made to throw on corrupt JSON → run-storage
  tests FAIL (corrupt-JSON and throwing-store cases; 4 pass /
  2 fail); reverted → 6/6 PASS. This doubles as the break-probe:
  the new test provably exercises the real module.
- P4: `run-storage.ts` made to import `@/routes/-game-app` →
  lint:arch still PASS (no cycle rule on this base; shell→shell is
  layer-legal), but the unit-test load FAILs — the cycle drags the
  whole composer graph in (`ERR_UNKNOWN_FILE_EXTENSION ".mp4"`).
  Reverted → 6/6 PASS. Recorded as found: the guard against the
  cycle is the test load, not lint:arch.

## Narrow e2e (local)

The brief's commands were run on the pristine base
(`--project=endless-game --project=crash-loop-breaker
--project=discarded-notice`, then the shared-shell-adoption spec).
This VM runs them at ~3–5 minutes per heavy test: the base
3-project run was stopped after ~108 minutes, still mid-suite,
with 18 failure artifacts — 16 discarded-notice, 1
crash-loop-breaker, 1 endless-game — every one on unmodified base
code (the known local environment pattern; the full list is in the
run's test-results). The head local run and the local
shared-shell-adoption run were therefore not attempted: the same
hours would buy the same environment noise. CI's `e2e` and
`e2e-friend-challenge` jobs (required checks) carry the head
verdict, per the repo's testing-on-a-budget rule. Workers Builds
does not run on PR heads.

## Graph

- Adds node: `src/routes/-game-app/run-storage.ts` (module) —
  documents: game-app-map step 18a; depends-on:
  `src/platform/storage/*`, `src/game/run`, `src/game/challenge`,
  `src/game/trail`, `src/game/shell-helpers`.

## Next step / open questions

- Next: reviewer panel on the draft PR; TD-06.18b (language-model
  helpers) is the follow-up cut, out of scope here.
- Open questions: none. Defaults taken: the module stays beside its
  only consumer (no lower home — the brief's lower-home condition
  needs a second consumer, and none exists); P4's expected
  lint:arch failure does not exist on this base, recorded above.
