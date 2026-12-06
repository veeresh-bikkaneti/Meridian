# TD-06.20b — run-start state and session actions move into hooks

Branch: `refactor/TD-06.20b-run-flow-hook` · Base: `80387631` (origin/main, TD-06.19d + Holmes/Watson 3D-rig PRs merged; the gated tree was built on the `248fbf8c` tree — the three merges in between touch none of this PR's files)

## What moved

| Piece | From | To |
| :--- | :--- | :--- |
| `starting`, `startError`, `runStartGenRef`, `dismissStartError`, the start-notice clear effect | `src/routes/-game-app.tsx` | `src/routes/-game-app/use-run-start-state.ts` (`useRunStartState`) |
| `bankScoredPlace`, `openGeoDetective`, `handleEndGame`, `refreshForNewBuild`, `retryLastOpen`, `withCardTap` | `src/routes/-game-app.tsx` | `src/routes/-game-app/use-run-flow.ts` (`useRunFlow`; `withCardTap` is a module-level export) |
| Screen-registry discovery effect + `screens`/`screensError` state (the brief's optional line-gate lever, applied once) | `src/routes/-game-app.tsx` | `src/routes/-game-app/use-screen-discovery.ts` (`useScreenDiscovery`) |

Why two hooks, not one: `useRunStartState(run)` must be called where
the start state sits today — before `useShellSession`,
`useRunController` and `useChallengeSurface` — because the controller
reads `starting`/`startError` as inputs and must receive the same
`runStartGenRef` object (identity pinned by test). The session
actions need `updateSession`/`getSession` out of `useShellSession`,
which sits between the two slots. One combined hook would have to sit
in one of the two places and would break the other's input order.
Every moved body is byte-identical to the composer's (verified by
diff for all five run-flow callbacks); the deps arrays are unchanged
(`[updateSession, getSession]`, `[ageBand]`), and the clear effect
keeps its two-scalar deps `[run?.index, run?.phase]`. The ready
signal (`__meridian_ready`) stays in the composer; the single
`<main>` stays (TD-06.20d's slice).

## Numbers

| Measure | Base | Head |
| :--- | :--- | :--- |
| composer lines / ceiling | 1,238 / 1,238 | 1,047 / 1,047 |
| noUpwardImport / noRawIo | 0 / 0 | 0 / 0 |
| entry JS gzip | 321,349 B | 321,475 B (+126 B) |
| `npm test` | 3,706 src tests (see note) | scripts 1,339 + src 3,718, 0 fail |
| narrow e2e (session-score, endgame-share, geodetective, geodetective-endgame, endless-game) | 7 failures (listed below) | the same 7, plus endless-game:44 (see Open questions) |
| shared-shell-adoption desktop spec | 3 passed | 3 passed |
| game-sfx `-g "streak milestone"` | 1 passed | 1 passed |

Baseline note: the baseline `npm test` run overlapped the extraction,
so its src count (3,706, 2 fail) already contained the two source
pins the move breaks pre-repoint (motionmaxxing withCardTap,
case-navigation openGeoDetective). Both are repointed in this PR and
green on head; the scripts suite baseline was clean (1,339, 0 fail).

## Gates (head)

- `npm run typecheck` clean · `npm run lint:arch` clean · `npm run lint:nav` clean
- `npm test` green: scripts 1,339 tests, src 3,718 tests, 0 fail
- New hook tests: `use-run-start-state.test.ts` 6/6, `use-run-flow.test.ts` 9/9, `use-screen-discovery.test.ts` 3/3
- `node scripts/check-game-app-size.mjs`: 1,047 lines, at the 1,047 ceiling
- `node scripts/check-test-seams.mjs`: PASS (0 inventoried seams; no npm alias exists for this script)
- `npm run check:provenance` on the local range: PASSED (real run)
- `npm run build:pages` + `npm run check:entry-size`: 321,475 B gzip, limit 323,865 B · `check:seam-bundle` PASS
- G6 zero-diff files: `use-run-controller.ts`, `use-shell-session.ts`, `frame-home.tsx`, `frame-sessions.tsx` — no diff vs base
- Frame context callback names/types unchanged; no frame file edited

## Repointed source tests (G4)

Each was repointed at the moved code's new home, kept a positive
assertion, and was break-probed (aimed back at the composer: FAIL;
restored: PASS):

1. `src/motionmaxxing.test.ts` — `withCardTap` body now read from `use-run-flow.ts` (module-level shape).
2. `src/components/game-app-lazy-boundary.test.ts` — `writeLoopOpen(true);` now read from `use-run-flow.ts`.
3. `src/components/card-film.test.ts` — `isLoopLocked(ageBand, "geodetective")` now read from `use-run-flow.ts`.
4. `src/components/map-error-boundary.test.ts` — the stale-refresh arm now read from `use-run-flow.ts`.
5. `src/subjects/shared/case-navigation.test.ts` — `openGeoDetective` body segmentation now read from `use-run-flow.ts` (found by grep; not in the brief's list of four).

## Planted failures (all FAIL → revert → PASS)

- P1: +1 line in the composer → size check FAIL ("1,049 lines, 2 over the 1,047 ceiling") → PASS at 1,047.
- P2: `clearDiscardedShadow()` deleted from `handleEndGame` → run-flow test FAIL (8/9) → PASS (9/9).
- P3: locked-band guard removed from `openGeoDetective` → run-flow test FAIL (8/9) → PASS (9/9).
- P4: clear-effect deps changed to `[run]` → start-state test FAIL (5/6) → PASS (6/6).
- P5: `retryLastOpen` made to stamp the stale-refresh key → run-flow test FAIL (8/9) → PASS (9/9).
- P6: `useRunFlow` call moved below `if (!ready)` → hook-order pin FAIL (5/6) → PASS (6/6).

## Narrow e2e failures (local, throttled VM)

Identical on base and head (zero differences): session-score:523
share text; endgame-share:219 clipboard path; endgame-share:290
navigator.share; geodetective:378 reload/resume (B7);
geodetective:466 leave-and-return; geodetective-endgame:115 pause
path at 390px and at 1280px; geodetective-endgame:194 pause-end
counting (confirmed on a complete base run of that project: 4 passed,
3 failed — the same three). All are long-duration timeouts or
share/clipboard environment failures on this machine.

## Open questions

1. **endless-game:44 fails on head only, in one specific way.** The
   summary dialog contains the flag-gated detective celebration
   (`summary-detective-celebration`), whose own "total score" line
   breaks the spec's `getByText("total score")` strict match. The
   celebration renders only when the `detectivePair` flag has loaded
   (`flags.json` fetch → `play-loaded.tsx` → `run-summary.tsx`) before
   End game — a race between the flags fetch and play speed in code
   this PR does not touch; all five moved callbacks are byte-identical
   to base (diffed). Readings: base passed twice, then failed once at
   an earlier step (Drop pin never enabled — tile-load timing); head
   failed 3/3 with the celebration present. No mechanism in this diff
   was found that changes the race, but the asymmetry is recorded
   here rather than smoothed over; CI does not run this spec, so it
   needs an owner/reviewer call, not a code change in this slice.
2. The PR title carries the board's TD-06.20b id; no new board card
   was minted (the kanban is locked; this branch does not edit it).

## Graph

No graph nodes added: the three new hook files sit in the existing
`src/routes/-game-app/` hook family the graph already covers through
the TD-06.20 slice.
