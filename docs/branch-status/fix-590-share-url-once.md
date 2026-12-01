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

## Graph

- none
