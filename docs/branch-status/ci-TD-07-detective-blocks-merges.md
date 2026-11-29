# ci/TD-07-detective-blocks-merges

## Branch

`ci/TD-07-detective-blocks-merges`

## Base

`main` @ `37533e9560c1c060f57f1d5565cdee8ad467657f`

## PR

Draft. Number and URL are filled in the follow-up commit once GitHub assigns them.

## Goal

Detective e2e runs on every pull request and every push to main, and the check `detective-gate` is the one that blocks a merge when a Holmes or Watson case breaks (TD-07).

## Done

- Known failing `detective (main)` runs: none. Last 20 Detective e2e runs (2026-11-24 through 2026-11-28) are success on both `detective (head)` and `detective (main)`.
- `.github/workflows/detective-e2e.yml` always reports. `push` to `main` added. `pull_request` path filters removed. The `head`/`main` matrix and `continue-on-error` are gone. One `detective` job, `timeout-minutes: 75`, runs only when `changes` says the diff is relevant. `detective-gate` (`if: always()`) passes a success or an irrelevant skip, and fails on failure, cancellation, or a failed `changes` job.
- `scripts/detective-gate.mjs` holds `isRelevant(files)` and `verdict({changes, detective})`. Push and `workflow_dispatch` always count as relevant. Unit tests cover the skip, success, failure, relevant skip, cancellation, failed `changes`, and push cases.
- actionlint 1.7.12 is clean on `.github/workflows/`. A scratch copy with the key `not-a-real-key` fails. `detective-endings-spec.yml` and `node.js.yml` were not edited.
- `npm run typecheck` and `npm test` passed on this branch before the push. No app file changed, so the measured caps stay: composer 2,259 lines, `noUpwardImport` 92, `noRawIo` 0, shell-ban 1 (`pageLocalMain`).

## Open

- Owner steps after merge (this branch cannot edit repository rules): Settings → Rules → Rulesets → protect main (id 24141972) → Require status checks to pass → add `detective-gate`, and also `build (22.x)`, `e2e`, `e2e-friend-challenge`. Do not add `detective (head)` or `detective`. Cost: about 29 minutes on relevant pull requests and on every push to main.
- `npm run smoke:crash` check 4 is still failing: the workers.dev root lacks the watchdog markers (`docs/handbook/07-engineering-and-ops.md`, crash-reporter paragraph). It is manual, not in any workflow, and a production step. Not fixed here.

## Next

Merge only after `detective-gate` is green on this pull request, then the owner adds the required checks listed under Open. Only the owner merges.
