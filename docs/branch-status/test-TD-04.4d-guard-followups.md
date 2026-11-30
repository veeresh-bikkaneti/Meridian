# test/TD-04.4d-guard-followups

Branch status for the TD-04.4d follow-ups: split stub fakes, one
composer-lines gauge config, no publish side effect in `npm test`,
and a browser check for the fourth gauge.
Base: main `e83d24ad89d262abb204b1fb8c13f1edb5a03421`.

## Done

- `findResolveStubs` reads the whole `if (` condition, including a
  condition split across lines or consecutive array-of-string elements.
  A later separate `endsWith` is not attached.
- Label, `startRef`, `start` and `target` live once in
  `src/build-board/game-app-lines-gauge.json`. Both readers import it.
  A parity test fails if they drift.
- `publish-kanban.mjs` takes `--out` and does not run on import.
  The gauge test spawns the real CLI into a temp file and checks
  `public/build-board.json` is unchanged.
- `tests/e2e/kanban.spec.ts` checks the published composer-lines gauge
  and the unmeasured fallback.
- The kanban view comment says four gauges.

## Next step

- Draft PR. While it is open, the live board shows TD-04.4d as
  In progress again. It returns to Done when this PR merges.

## Open questions

- None. The ruleset checks are for the owner after review.

## Ruled out

- Editing `kanban.json`, the composer, 19c files, or the header follow-up.
- A new TD id. This stays TD-04.4d.
- Raising a cap, a baseline row, or an allowlist entry.

## Graph

- No changes. The integrator folds nothing in from this branch.
