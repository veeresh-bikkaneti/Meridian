# Branch status — test/334-challenge-exclusion-pin

Issue #334 close-out follow-up (test-only): PR #664 wired the scout
upgrade through `shouldFireScoutUpgrade` and #334 closed. Of the five
wiring behaviours, four were pinned by tests; one was not —
**challenge-run exclusion**. In `src/components/play-loaded.tsx`,
`handleScoutUpgrade` begins with the challenge guard
(`if (challenge) return;`) so a friend-challenge run is never
interrupted by the silent scout→full upgrade. A future edit removing
that line would have failed no test. This branch adds the missing pin.
Base: `c5a1b2d7` (#678); `origin/main` merged in (`b2864bd6`, #681)
before push — new commits only, no force-push.

## Done

- `src/components/scout-upgrade-lifecycle.test.ts` (+70 lines, the
  only source change): new describe block
  `#334 challenge exclusion: a challenge run is never scout-upgraded`
  with two tests, in the file's established source-pin style
  (comment-stripped segment of `handleScoutUpgrade`, following the
  #343 nit-1 rule):
  - `handleScoutUpgrade returns on a challenge run before firing the upgrade`
    — the exact guard statement is present, runs before
    `onScoutUpgrade()`, and also before the upgrade's remount side
    effects (`setScoutSwitchView(view)`, `setMapRemountNonce(...)`).
  - `control: a non-challenge run reaches the upgrade — the guard keys off isChallengeRun(run)`
    — `challenge` is derived as `const challenge = isChallengeRun(run);`
    (not a constant, not inverted, not unconditional), the handler
    re-binds on `challenge`, and the fire call still stands after the
    guard, so the same setup without a challenge run still applies
    the upgrade. A pin that cannot distinguish the two runs is not
    a pin.
- No production file changed. No skip/fixme/only, no raised timeouts,
  no loosened existing assertions; all existing assertions unchanged.

## Proof

- Narrow: `scout-upgrade-lifecycle.test.ts` — 20 passed / 0 failed
  (18 before, +2 new).
- Mutation proof (playbook §6): backup copy of `play-loaded.tsx`
  taken under `~/workspace/issue-swarm/`; the challenge guard line
  deleted → the new test FAILS (19 passed / 1 failed, the failing
  test is exactly the new challenge-guard test, exit 1); file
  restored from the backup copy (post-restore diff on
  `play-loaded.tsx`: 0 lines) → 20 passed / 0 failed again.
- Existing scout suites stay green, assertions unchanged:
  `capability.test.ts` + `scout-upgrade-timer.test.ts` +
  `scout-upgrade-lifecycle.test.ts` + `scout-upgrade-arming.test.ts`
  — 84 passed / 0 failed.
- Full gates on the merged tip: `npm test` exit 0 (src suite
  3,753 passed / 0 failed / 0 skipped; scripts suite also green —
  the runner exits non-zero if either fails), `npm run typecheck`
  clean, `npm run lint:arch` clean,
  `npm run check:provenance` — PASSED for `origin/main..HEAD`.
- Test-only final diff vs merge-base (`origin/main`): only
  `src/components/scout-upgrade-lifecycle.test.ts` and this status
  file. Production `src/` diff is EMPTY.
- Install: worktree-local `npm ci --ignore-scripts` with a scrubbed
  env (no GH_TOKEN / GITHUB_TOKEN / NPM_TOKEN / Cloudflare /
  Wrangler tokens) — succeeded on the first attempt, so install
  scripts were never enabled. After install,
  `git diff -- package.json package-lock.json` was EMPTY (0 lines);
  this lane changes no packages.

## Next

- Clean-context review of the draft PR (separate seat; the builder
  does not review this PR).
- Owner merge word on the reviewed head.

## Ruled out

- Touching any production file, the gate function, or the timer —
  the guard is correct as shipped; only its pin was missing.
- A new test file — the lifecycle file already pins this handler's
  manual-record and kill-switch guards, so the pin extends it in
  its own harness style.

## Graph

- No new nodes or edges. No new files under `src/`; the changed test
  file already exists in the graph.
