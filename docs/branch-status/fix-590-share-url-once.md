# fix/590-share-url-once

Tier 1. Issue #590 AC1 only. AC2 and AC3 stay open (owner choices, not this slice).

## Done

- `nativeShareData()` in `src/game/share-action.ts` is the one owner of the share-sheet payload. It omits `url` when `text` already contains that non-empty URL. Clipboard still writes `text` only.
- `eslint/share-payload-rule.mjs` (`npm run lint:nav`) rejects any other argument to `navigator.share`. The error names `nativeShareData`.
- Before the source fix, that lint failed on the current call (the line PR #606 restored): `share/native-share-data` at `src/game/share-action.ts`.
- Unit tests: `npm test` 3616 pass, 0 fail. `node --experimental-strip-types --test src/game/share-action.test.ts` — 23 pass.
- `npx tsc --noEmit` pass. `npm run lint:nav` pass. `npm run lint:arch` pass. `node scripts/lint-cards.mjs` GATE PASSED. `npm run test:worker` pass.
- End-game native-share expectation matches the two-field payload (`tests/e2e/endgame-share.spec.ts`). Playwright not run locally (CI e2e job runs this spec).
- `npm run build:pages` and `npm run check:entry-size` not run locally.

## Ruled out

- Human-readable short links (AC2). No KV route. A short link is a separate slice if the owner chooses it.
- Adding a score to a fresh-route share (AC3). Fresh text stays `buildFreshChallengeShareText` (no score). A played route with a winner block still uses `exactRouteTargetShareText`.

## Next

- Owner: AC2 keep mc3, or a short-link PR. AC3 keep the fresh route scoreless, or add a non-binding last-run line. Neither is decided here.

## Follow-up slice (2026-12-08): AC3 test pin

Rebuilt from current `main` (c5a1b2d7). Finding, first-hand: the AC1
fix above is already on `main` (PRs #594 and #656) — `shareScore`
routes through `nativeShareData`, every share surface goes through
`ShareButton` → `shareScore`, and the payload tests already exist.
No production code changes in this slice. What was missing, and what
this slice adds (tests only):

- `challenge.test.ts`: byte-exact pin of `buildFreshChallengeShareText`
  on the #590 report's own inputs (5 places · India · 385 km) —
  scoreless, link exactly once. The builder had no direct test.
- `share-action.test.ts`: the real builder outputs run through
  `shareScore` with a stubbed `navigator.share` — fresh-route surfaces
  emit the fresh text, the summary played-route surface emits the
  scored `exactRouteTargetShareText`; both payloads omit `url` and
  carry the link exactly once; the clipboard fallback writes the
  fresh text unchanged.
- Plant checks: restoring the pre-fix always-send-`url` behaviour
  fails both new payload tests (and the two pre-existing ones);
  adding a score line to the fresh builder fails both new fresh-text
  pins. Plants reverted; the tree carries tests only.
- Gates: `npm test` 3755 pass / 0 fail; typecheck, `lint:nav`,
  `lint:arch` pass; `build:pages` + `check:entry-size` 322,575 B
  (limit 323,865 B; unchanged — test files are not in the entry
  bundle). Narrow e2e under the lock (`endgame-share` +
  `friend-challenge-mc3`): 19 passed, 1 skipped, 1 failed on a
  240 s timeout in the mc3-receive boot test; that test passed on
  its single re-run (1.8 m) — a load flake on this VM, not a
  behaviour failure.

## Graph

- none
