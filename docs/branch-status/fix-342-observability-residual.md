# fix/342-observability-residual — status

**Task:** Close the two residual #342 items left open after #665 — item 2
(recordMilestone trail honesty) and item 5 (shared seed / shared form
derivation / no per-emit UA re-parse), all in `src/lib/observability.ts`.
Draft PR only. The owner merges.

**Base:** `c5a1b2d7` at branch creation; rebased onto `b2864bd6` (#681,
security.txt only — no overlap) before push.

## Done

- Item 2: the trail seed stamps `bgTerminal: documentHiddenNow()` at both
  creation sites (recordMilestone previously hardcoded `false`), and stamps
  `vis: true` only when visibility tracking is actually installed at
  creation. Source of truth is `visibilityTracked`, the install function's
  own state; `installVisibilityTracking()` now sets it only after the
  listener is really added, and `init()` installs tracking before seeding
  its trail, so an init-created trail keeps its marker exactly as before.
  A trail created by `recordMilestone` before `init()` carries no marker.
- Item 5a: one shared `seedTrail()` factory inside `createObservability`
  replaces the two hand-written seed literals (recordMilestone and init).
- Item 5b: one shared `deriveForm()` replaces the two os/deviceClass→form
  derivations in `runtimeFacts()` and `legacyCoarseFacts()`;
  `legacyCoarseFacts()` now passes the same `maxTouchPoints` witness, so
  both agree on form for every parsed UA (incl. the iPad-as-Mac case,
  where the legacy path previously stamped `desktop` against runtime's
  `mobile`).
- Item 5c: `emit()` no longer calls `runtimeFacts()`/`legacyCoarseFacts()`
  per event when a trail exists — it reuses the trail's stored runtime
  snapshot (`deviceFromTrail()`); funnel events keep the legacy coarse
  shape projected from that snapshot (snapshot `"unknown"` dpr/screen map
  back to the legacy absent key). With no trail yet, emit falls back to
  the fresh facts exactly as before. Explicitly supplied devices still win.

## Tests

- 4 new tests in `src/lib/observability.test.ts`, all FAIL on the un-fixed
  base (99 pass / 4 fail) and PASS after the fix (103 pass / 0 fail in that
  file; 142 pass with `ua-parse.test.ts`):
  - recordMilestone-before-init trail: no `vis`, real hidden state.
  - both creation sites yield the identical seed (deep-equal, on a
    document where tracking cannot install).
  - emit after a mid-session UA change still stamps the trail snapshot.
  - legacy coarse vs runtimeFacts form agreement over an 8-row UA table
    (android phone/tablet, ios phone/tablet, windows, mac, iPad-as-Mac,
    unknown).
- No existing assertion was edited. No existing test pinned the dishonest
  pre-init `vis: true` — the two stored-`vis` assertions in the suite are
  on init-created trails, which keep the marker.

## Not done / ruled out

- #342 items 1, 3, 6, 7, 8: already fixed by #665 — untouched.
- Item 4 (watchdog corpus parity): its condition never triggered — the
  watchdog parser did not grow — untouched.
- Item 9 (dead `samsungFrozen` disjunct in `ua-parse.ts`): left in place
  per the re-vote's "remove or leave".
- Item 10 (group-key guardrail): verified holding — no change.
- `src/routes/-game-app.tsx` and `workers/crash-report` untouched.

## Gates

- typecheck, lint:arch, lint:nav, check:provenance: green.
- Full `npm test`: green (suite 1: 1,344 tests, 0 fail; suite 2: 3,755
  tests, 0 fail). First full run hit transient `ENOSPC` writes to the
  shared 512 MB `/tmp` tmpfs in an unrelated test file
  (`use-play-main-props.test.ts`, concurrent suites from other worktrees
  were filling `/tmp`); that file passes 15/15 in isolation and the
  re-run was fully green with zero ENOSPC.
- Entry JS gzip: base `b2864bd6` **322,377 B** → head **322,465 B**
  (+88 B). Limit 323,865 B; 1,400 B to spare.
