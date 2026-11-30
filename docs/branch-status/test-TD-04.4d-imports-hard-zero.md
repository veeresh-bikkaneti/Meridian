# test/TD-04.4d-imports-hard-zero

Branch status for TD-04.4d: stale-fake and stale-`owns` guards, the
zero-import lock, the TD-04 rulings refresh, and the composer-lines gauge.
Base: main `42c013bd` (2026-11-30).

## Done

- `scripts/check-stub-specifiers.mjs` (+ unit test): fails on a resolve-hook
  stub whose specifier does not resolve, or whose `parentURL.endsWith` names
  a file that no longer exists. Runs in `npm test`.
- `scripts/test-regression-wave.test.mjs`: `LIMITS.noUpwardImport` is asserted 0.
- `src/build-board/kanban-data.test.ts`: every `owns` path exists on disk, or
  its card has a non-empty `ownsNote`.
- Composer-lines gauge (start 2,277, target 800, `now` measured from
  `src/routes/-game-app.tsx` at publish time). Built in
  `scripts/board/game-app-lines.mjs`; `kanban.json` is untouched.
- `docs/architecture/td-04-owner-rulings.md` refreshed to main, with the
  30 Nov 2026 `shell-notices` helper-file ruling and a board-ledger note.

## Next step

- Open the PR as a draft and watch the required checks on the pushed head.

## Open questions

- None for the owner. A `kanban.json` ledger unlock is needed to fix the
  stale rows listed in the rulings doc (not part of this PR).

## Ruled out

- Editing `kanban.json` or adding a seed key for the gauge (locked).
- Touching `scripts/check-game-app-size.mjs`, the composer, or any 19c file.
- Measuring `now` from a fixed number: the test measures the file.

## Graph

- No changes. The integrator folds nothing in from this branch.
