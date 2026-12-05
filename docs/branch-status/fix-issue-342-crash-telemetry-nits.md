# fix/issue-342-crash-telemetry-nits

**Task:** Close the five LOW crash-telemetry nits from #342 that were left out of #339 and #338. Draft PR only. The owner merges. The owner redeploys the crash-report worker; this branch does not.

**Base:** `0c00dfd6` (#662, 2026-12-05). No open PR touched the allowed files at start.

## Before → after

| Item | Before | After |
|---|---|---|
| error names and builds | 40 distinct keys, no overflow, sum 40 | ≤ 32 real keys plus `other`; the 8 that did not fit are counted on `other`; sum still 40 |
| digest type blocks | one newline between blocks | exactly one blank line between blocks |
| boot streak on read | stored `unfinished: 5000` stamps 5000 | stamps 99; the stored counter is not rewritten on a clean boot with no previous trail |
| hidden boot | trail starts `bgTerminal: false` | a document already `hidden` starts `bgTerminal: true`; visible or missing document stays false |
| docs | digest `steps:` showed `map_init_start` with no link to the alert's words; `lcV` undefined | `map_init_start` is named as the stored step the alert calls map loading; `lcV` is the classifier logic version (this build stamps `2`) |
| retention | 90-day `expirationTtl` on every KV put | unchanged. `git diff origin/main` has no TTL line. The #338 pin test was not edited and stayed green |

## Decisions

- Overflow key is `other`, the same name groups already use. Caps are `MAX_BUILD_KEYS` and `MAX_ERROR_NAME_KEYS`, both 32. `bumpGroup` calls the same helper.
- `corrBuilds` is not capped. The threshold predicate reads it, and a cap there would hide a single-build crossing.
- Streak ceiling on read is 99, the ceiling the write path already used. Not the worker's 999 clamp.
- Initial visibility is read once, when `init()` creates the trail. `trailStuck` is still written only on a later transition. The pre-init `recordMilestone` seed is unchanged.
- `buildHealthFailureText` joins check lines with one newline (measured line 2858). That is not a digest type block, so it was left alone.
- No module was moved or renamed. No seam stub was retargeted.

## Numbers

Entry gzip, clean rebuild of `origin/main`: **321,269 B**. Head rebuild: **321,302 B**. Delta **+33 B**. Limit 323,865 B. Neither client item was dropped.

Layer baseline rows: `noUpwardImport` 0, `noRawIo` 0, same as base. `src/routes/-game-app.tsx` diff is empty. Game-app line count stays at the 1,379 ceiling.

Diff vs `origin/main` before this record: 223 insertions, 15 deletions across the five source files.

## Gates

`npm run typecheck`, `npm run lint:arch`, `npm run lint:nav` (max-warnings 0), `npm test`, `node --test` of the layer scripts plus `workers/crash-report/src/index.test.ts` and `src/lib/observability.test.ts`, `node scripts/check-game-app-size.mjs`, `node scripts/check-test-seams.mjs`, `npm run check:provenance`, `build:pages`, `check:entry-size`, `check:seam-bundle`: green on each commit. Worker + client observability tests ended 341 passing after the hidden-boot test landed.

## Planted failures

Each plant failed the goal test. Revert passed.

- P1, cap removed from `errorNames`: `errorNames holds 40 keys; cap is 32 plus one overflow` (fail 1). After revert, pass 1.
- P2, digest blocks joined with one newline: expected a blank line before `boot_failure`, actual was the previous block's verdicts line (fail 1). After revert, pass 1.
- P3, streak cap removed: `5000 !== 99` (fail 1). After revert, pass 1.
- P4, initial visibility stamp removed: `false !== true` on `hidden at creation is the terminal state` (fail 1). After revert, pass 1.

## Narrow e2e

Same browser and commands on `origin/main` and this head. Only differences count: there are none.

- `npx playwright test --project=crash-watchdog`: 4 passed, 1 failed on both. The failure is `stale build: … emits one js_error` (`expect(ingested).toHaveLength(2)`, received only `recovery_outcome`). Same assertion, same missing `js_error`, on base build `0c00dfd6` and on this head. Not caused by this branch.
- `npx playwright test tests/e2e/observability.spec.ts --workers=1`: 3 passed on both.

Chromium at the path Playwright names is not installed here. Both runs used the headless shell at `/opt/pw-browsers/chromium_headless_shell-1248/.../chrome-headless-shell`.

## Still open

- Owner redeploys the crash-report worker. Workers Builds does not run on PR heads. Until that deploy, production still counts uncapped error names and builds, and the digest still has no blank line between type blocks. The client items ship with the app.
- A tab that boots hidden and stays hidden does not get `trailStuck` until a visibility transition. Not in this story.
