# TD-06.20c — home actions (map mode, tutorial, reset, review deck) move into a hook

Branch: `refactor/TD-06.20c-home-actions-hook` · Base: `eaed35e9` (origin/main; TD-06.20b #673 merged, plus one e2e-test commit that touches no file in this PR)

## What moved

| Piece | From | To |
| :--- | :--- | :--- |
| `handleManualMapMode`, `handleHomeMapMode`, the focus-landing effect, `handleResetHistory`, `handleReviewDeck`, `onTakeTour`, `onDismissInvite`, the tutorial figure-dismiss effect, `endTutorial` | `src/routes/-game-app.tsx` | `src/routes/-game-app/use-home-actions.ts` (`useHomeActions`) |

Every moved body, docstring and deps array is byte-identical to the
composer's (verified block-by-block against the base source). The
hook is called exactly where `handleManualMapMode` used to be
defined — after the boot effect and after every input exists (the
last-created are `openRun`/`startReview` from useRunController and
`replaceSession` from useShellSession), before every use, above
`if (!ready)`. Its two effects register before the ready and
pagehide effects instead of between them; no pair shares state, so
the order change is unobservable. Storage/platform functions are
imported directly by the hook (the use-run-flow pattern);
`writeStoredMapMode` stays a dep because useMapMode surfaces it so
the shell never imports `src/map/capability.ts` itself. The ready
signal (`__meridian_ready`) stays in the composer (check-test-seams
pins it there); `deckStatus` stays a one-line useDeckStatus call;
the single `<main>` stays (TD-06.20d's slice).

Composer imports removed with the move (each used only by moved
code, verified by grep + typecheck): the `@/game/tutorial` block,
`@/game/reset-history`, scout-copy, coldtrail/store,
browser-storage, the storage keys block, `isChallengeRun`,
`setReportMapMode`, and the `MapMode` type. Two composer comments
that named the handlers' old home were corrected in place.

## Numbers

| Measure | Base | Head |
| :--- | :--- | :--- |
| composer lines / ceiling | 1,047 / 1,047 | 853 / 853 |
| noUpwardImport / noRawIo | 0 / 0 | 0 / 0 |
| entry JS gzip | 322,337 B | 322,550 B (+213 B; limit 323,865 B) |
| `npm test` | not re-run on base (CI carries it) | 3,742 pass, 0 fail |
| narrow e2e (tutorial, review-deck, desktop-gestures, one-voice-home) | 10 passed, 1 failed (tutorial.spec.ts:127 full tour) | 10 passed, 1 failed (tutorial.spec.ts:127 full tour) — identical, zero differences |
| home-hero-trekker desktop spec | 5 passed | 5 passed — identical |

## Gates (head)

- `npm run typecheck` clean · `npm run lint:arch` clean · `npm run lint:nav` clean (both max-warnings 0)
- `npm test` green: 3,742 tests, 0 fail (scripts + src suites)
- Script gates: layer-rule / layer-baseline / test-regression-wave / check-game-app-size tests 56/56
- New hook tests: `use-home-actions.test.ts` 11/11 — manual switch force-homes + sets the focus flag; challenge guard refuses; focus lands once the heading exists and clears the flag; reset returns the result and only a clean wipe replaces the session + shows success (the epoch bump rides on `showResetSuccess`); review-deck, tour, dismiss and end-tutorial pins
- `node scripts/check-game-app-size.mjs`: 853 lines, at the lowered 853 ceiling (was 1,047)
- `node scripts/check-test-seams.mjs`: PASS, list unedited
- `npm run check:provenance` on the reproduced range: PASSED (real local run)
- `npm run build:pages` green + `check:entry-size` 322,550 B · `check:seam-bundle` PASS
- Pre-push self-check (brief's code-rules block): diff read — no restating comments (two stale location comments corrected), no `any`/casts added, no unused exports, no debug logs, no commented-out code; page file shrank 1,047 → 853 and gained no logic handler (one hook call only)

## Repointed source tests

Each repointed at the moved code's new home with its positive
assertions unchanged, then break-probed (scratch edit → FAIL →
revert → PASS):

- `src/components/map-switched-notice-lifecycle.test.ts` — the
  handleReviewDeck segment and the handleManualMapMode control
  segment now read `use-home-actions.ts`. Probes: dropping
  `setMapSwitchedNote(mode);` from the hook → control test FAIL;
  dropping `setMapSwitchedNote(null);` from handleReviewDeck →
  summary-exits test FAIL.
- `src/components/scout-upgrade-lifecycle.test.ts` — the
  handleManualMapMode / handleHomeMapMode segments now read
  `use-home-actions.ts`. Probe: dropping both
  `setScoutUpgradeEligible(false);` calls → both tests FAIL.

No resolve-hook stubs referenced the moved code (nothing was
renamed; the handlers keep their names and the frame contexts are
unchanged — no frame file edited).

## Planted failures

- P1 (+1 composer line): `check-game-app-size` FAIL — "854 lines, 1
  over the 853 ceiling — shrink it, do not raise the ceiling" →
  PASS after revert (853, at ceiling).
- P2 (skip `landHomeFocusRef.current = true` in the hook): unit
  FAIL — "force-homes the run and sets the focus flag" → PASS
  after revert.
- P3 (drop the `showResetSuccess()` call — the epoch bump — from
  handleResetHistory): unit FAIL — "returns the result and, on a
  clean wipe, replaces the session and shows success" → PASS after
  revert.

## Open

- The base local failure `tutorial.spec.ts:127` (full tour) is a
  local-only result on this throttled VM; the head comparison is
  the row above. CI does not run this spec in the e2e job's named
  subset.
- Nothing else. No ceiling, baseline or allowlist grew; the only
  cap change is the game-app ceiling lowered 1,047 → 853.

## Graph

- Adds one node candidate: `src/routes/-game-app/use-home-actions.ts`
  (shell-layer hook; composer is its only consumer) — for the
  integrator to fold in.

Workers Builds does not run on PR heads.
