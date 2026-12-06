# Branch Status — `fix/343-killswitch-recheck`

Base: `origin/main` 6afb614e (#669, 2026-12-06). Local base commit c65acc0
(same tree/message/author/committer/dates/parent as 6afb614e, no gpgsig).
Branch: `fix/343-killswitch-recheck`. PR: draft, `Closes #343`.

## The two gaps (issue #343)
1. Fire-time: the kill-switch is checked at boot (eligibility) and never again.
   `handleScoutUpgrade` re-checks only the stored manual record, and the
   timer's gate freezes `trialArmed: true` at construction.
2. Async arming: the soak arms only inside `map.on("load")` when the callback
   already exists — a map that loads + idles before eligibility lands never
   arms that mount's soak.

## Before → After numbers
- Entry JS gzip: base 322,221 B (per #669's status doc on this base) → G1 head
  322,216 B (-5 B; 1,649 B spare, limit 323,865 B).
- `src/routes/-game-app.tsx`: 1,238 lines, ceiling 1,238 — untouched, diff empty.
- `eslint/layer-baseline.json`: `noUpwardImport = 0`, `noRawIo = 0` (unchanged).
- `src/map/satellite-map.tsx`: 2,186 lines (G1: +6 net; G2 helper keeps growth
  out of this file) → G2 head 2,218 lines (+32 net: getter + arming wiring +
  effect + comments; the logic lives in the new helper module).

## Commits
- G1: `fix(map): re-check the Scout upgrade kill-switch at fire time (#343)`
  — handler guard + live `trialArmed` getter + comment fixes + pins.
  Committed 4e7707c (6 files, +160/-24).
- G2: `fix(map): re-arm the Scout upgrade soak when the callback appears
  after load (#343)` — helper + wiring + pins. Committed 749d93a (5 files,
  +202/-6).
- G3: `docs(map): name the kill-switch fire-time and post-load re-checks (#343)`
  — feature-flags.md wording. Committed 46b75d7 (2 files, +16/-4).
  Full diff vs origin/main: 9 files, +374/-30. Working tree clean.

## Open questions
- None for this PR. The review loop (Veeresh's `[review]`) is the next input.

## Gate results (G3)
- Narrow tests (lifecycle + timer + arming + capability + flags): 136 pass /
  0 fail.
- `npm run typecheck`: PASS.
- `npm run check:provenance`: PASSED for origin/main..HEAD.
- Build skipped for G3: `.md` only, no bundle change (entry stays 322,218 B).

## Red-then-green (G4) + plants
- Red (sources reverted to base, tests at HEAD): narrow 132 run, 126 pass,
  6 fail — the G1 extended pin, the live-gate pin, both arming pins, the
  updated arm-timer pin, and the whole arming test file (helper absent).
  The mid-soak timer case PASSES on base (D1 — regression lock, not red proof).
- Green (restored to HEAD 46b75d7, tree clean): narrow 136/136 pass.
- P1 (guard removed): lifecycle 17/18 — only the extended pin fails; reverted
  → 18/18. P2 (hard-coded `trialArmed: true`): 27/28 — only the live-gate
  pin fails; the timer case still passes (D1); reverted → 28/28. P3
  (load-time check only): lifecycle 16/18 — both arming pins fail; reverted
  → 18/18. Working tree clean after each revert.

## Decisions
- **D1 (sharpening):** the timer already reads `deps.gate.trialArmed` live at
  evaluate time, so a mutable-gate behavioral test passes on base's timer.
  The red-on-main proof for the live gate is the lifecycle source pin at the
  call site; the timer case is a regression lock. No timer API change —
  getter, not `getGate` (brief-blessed, smallest diff).
- **D4 (G2 fix attempt 1):** the pre-existing pin "satellite-map arms the
  timer, not a raw soak timeout" asserted the literal
  `scoutUpgradeTimer.markScoutReady()`, which the approved helper extraction
  moved into the helper. Pin updated to the new shape (helper construction
  from the timer + once-idle) — intent preserved, gate not weakened.
## Gate results (G1)
- Narrow tests (`lifecycle + timer + capability + flags`): 129 pass / 0 fail
  (base 127; +2 new: live-gate pin, mid-soak timer case).
- `npm run typecheck`: PASS.
- `npm run lint:arch`: PASS (0 warnings). `npm run lint:nav`: PASS (0 warnings).
- Script tests (`layer-rule + layer-baseline + test-regression-wave +
  check-game-app-size`): 56 pass / 0 fail.
- `node scripts/check-game-app-size.mjs`: 1,238 at the 1,238 ceiling.
- `node scripts/check-test-seams.mjs`: PASS.
- `npm run check:provenance`: PASSED for origin/main..HEAD.
- `npm run build:pages && check:entry-size && check:seam-bundle`: PASS
  (entry 322,216 B, -5 B vs base).
- `npm test` (full unit suite): 3,715 pass / 0 fail.
- `npm run check:syntax`: PASS (no post-Safari-15 syntax in dist/client).

## Gate results (G2)
- Narrow tests (lifecycle + timer + arming + capability + flags): 136 pass /
  0 fail (G1 129 + 7 new: 5 helper cases + 2 arming pins).
- `npm run typecheck`: PASS.
- `npm run lint:arch`: PASS (0 warnings). `npm run lint:nav`: PASS (0 warnings).
- `npm run build:pages && check:entry-size && check:seam-bundle`: PASS
  (entry 322,218 B, -3 B vs base; 1,647 B spare).
- `src/map/satellite-map.tsx`: 2,218 lines; composer diff empty.
- `npm test` (full unit suite): 3,722 pass / 0 fail (G1 3,715 + 7 new).
- `npm run check:syntax`: PASS (no post-Safari-15 syntax in dist/client).

## Review round 1 (2026-12-06 ~17:42-17:44 CST)
- Two `[review]` comments from veeresh-bikkaneti (7467235284, 7467264430),
  both **APPROVE**, no required fixes, head c89a139f, CI green on that head.
  Newest supersedes for numbered items; the first review's unique doc nits
  (R5, R6) are also fixed. Both are newer than any `[build]` comment.
- **R1 (newest nit 1):** the three pins are now exact statements on
  comment-stripped source (`stripComments` helper in the lifecycle test):
  handler guard `if (!isEnabled("scoutUpgradeTrial")) return;`, live-gate
  getter `return isEnabled("scoutUpgradeTrial");`, prop-watch
  `noteCallback(props.onScoutUpgrade != null)`, first-idle pin on the
  stripped load segment. Plants, each reverted: guard inverted → the
  fire-time pin fails (17/18); getter inverted → the live-gate pin fails
  (17/18); prop-watch line commented out → the arming pin fails (17/18);
  each reverts to 18/18.
- **R2 (newest nit 2):** the timer test comment now cites this doc (D1),
  not `.loop/goals.md`.
- **R3 (newest nit 3):** `capability.ts` `trialArmed` docstring names the
  timer gate (`shouldFireScoutUpgrade`) as the single owner of the fire
  decision; the handler's re-check is defence in depth.
- **R4 (newest nit 4):** the helper now carries `armed` (soak live) and
  `settled` (cancelled, terminal) instead of one flag doubling as both —
  a pure rename would have conflated the states, so the reviewer's intent
  (no name doubling as "cancelled") is met with two honest names. A
  second disappearance does not cancel again (pinned by test).
- **R5 (first review nit 3):** D2/D3 session chatter trimmed from this doc
  (kept in the untracked `.loop/` records).
- **R6 (first review nit 4):** `feature-flags.md:317` is now a short bullet
  list, facts preserved.
- Gates on the review commits: narrow 136/136; typecheck, lint:arch,
  lint:nav green; entry 322,209 B (1,656 B spare); full `npm test` green
  once before push.

## Planted failures
- (after all goals pass)

## Graph
- (none — no new nodes/edges beyond this branch's own status file)

"Workers Builds does not run on PR heads."

Chunk 2 (iPhone low-memory scout) is out of scope for this PR; this PR
unblocks it (its precondition is #343 merged + chunk 1 merged — chunk 1
landed as #668).
