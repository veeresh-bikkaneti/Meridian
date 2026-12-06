# #478 Watson opening line — status

Branch `fix/issue-478-watson-open-line`, based on main `248fbf8c3f3e18b172153fadbb601c31fc9a5384`
(#667 merge). Build seat: Edge. Draft PR only; never merge, never mark ready.

## Result

Watson's case-opening line ("let's find clues") now sounds once on the very
first subject case, never over the home narrator and never dropped, with no
second gesture after the case opens.

- Root cause: the detective player's first-gesture wait parked the clip.
  `gestureUnlocked` / the gesture listener are per-player closure state in
  `createDetectiveSpeech` (`src/game/loop/detective/detective-audio.ts`);
  the listener arms at player creation, which is after the case-opening
  tap (the host is lazy, flags load async), so the opening tap was missed
  and `defaultPlayClip` parked in `waitForGesture` — the claim was already
  taken (narrator preempted) but no voice was ever made until a second
  gesture. Cold loads on the first case stretch the park.
- Fix (+15/−1 in `detective-audio.ts` only): initialise
  `gestureUnlocked = hasPriorGesture()`, a guarded read of
  `navigator.userActivation.hasBeenActive` (structural cast, no lib.dom
  dependency; absent — Node, older browsers incl. Safari 15 — means
  `false`, today's listener behaviour unchanged). No signature changes,
  no new exports, no change to `claimVoice`, the ports, the host, or the
  narrator. Where `userActivation` is unavailable the behaviour degrades
  to today's park; no regression.
- Ruled out: narrator re-claim (no retry / re-claim path exists in
  `storyteller-home.tsx`); `canAutoPlay` (a `never`/`sometimes` pref vetoes
  every case, not first-only); manifest loading (a missing fixed entry
  would skip every case); a second `cutWatsonForPick` change (the
  residual race — a selection read enqueued with the unlock gesture
  cutting a parked open line — cannot happen on the case-open path
  post-fix, and cutting a sounding clip for a pick stays the intended
  #373 behaviour).

## Commits

1. `b2c1d622` test: reproduce #478 (new `detective-open-line.test.ts`, +100).
   Base result: FAIL — narrator preempted (`narratorStops === 1`, owner
   `"detective"`) but 0 voices made (parked).
2. `6b8a7fd5` fix: `hasPriorGesture` init (#478, +15/−1).
3. `1b167c1d` test: one-voice exactly-once pin (+66). Failing-then-passing
   proven by file swap (fix file restored from `b2c1d622`: 0/2 FAIL; fix
   restored: 2/2 PASS). No stash used.
4. `6d412a90` test: e2e spec (k) (+203).

## Numbers

- Unit: 1,328 + 3,702 pass / 0 fail (full `npm test`).
- Entry gzip: base 321,368 B → head 321,352 B (−16 B, limit 323,865 B).
- Layer baseline rows: 0 / 0 (unchanged from base).
- Composer (`src/routes/-game-app.tsx`): 1,238 / 1,238, diff empty.
- Narrow e2e, projects `detective-sound`, `detective-core-audio`,
  `detective-selection-read`, `--workers=1`: base 14 passed + (k) FAILED;
  head 15 passed, 0 failed. The only difference is (k) flipping fail→pass.
- Gates at final head: typecheck 0, lint:arch 0, lint:nav 0, scripts
  tests 56/0, game-app size unchanged, seams PASS, provenance PASSED,
  lint-cards GATE PASSED, seam-bundle PASS.

## Planted failures (all FAIL while planted, PASS after revert)

- P1: `gestureUnlocked = false` (fix reverted) → both open-line tests FAIL.
- P2: open-line claim `userInitiated: false` → both open-line tests FAIL.
- P3: `claimVoice` preemption no longer stops the previous holder →
  voice-channel preemption test + both open-line tests FAIL (6 pass / 3 fail).
- Revert run: 9 pass / 0 fail. No plant markers remain in the tree.

## E2E notes (spec (k), honest record)

- The greeting clips are 4–6 s; the 12 s wall-clock cap bounds the window.
  The spec runs the recorder at quarter speed and restarts the greeting via
  dismiss + replay right before opening the picker.
- The tutorial invite must NOT be dismissed by a click before the figure
  tap: the dismissal click consumes the greeting one-shot while the stray
  auto-played trail clip holds the channel. The figure tap dismisses the
  invite itself and starts the greeting in one gesture.
- Opening the picker pauses the home narrator by design (measured: the
  replayed clip plays before the picker opens, paused once it is visible).
  The narrator-speaking precondition is therefore proven immediately
  before the picker opens, not at the row click. The one-voice preemption
  itself is pinned by the G3 unit test.
- Environment: home-disk clone (not the brief's fresh /tmp clone — 512M
  tmpfs, ENOSPC-proven); proxy shim + bundled Chromium re-verified before
  the runs. Workers Builds does not run on PR heads.

## Handbook

`docs/handbook/10-holmes-and-watson-pair.md` carries no `#478` line on this
base, so no handbook edit was made. The brief's "one short known-gap line
removed or updated" had nothing to apply to.

## Open owner questions

- Owning card is FW-09.2; no TD id minted (report as open owner question).
- No other scope decisions were taken; #373 interrupt behaviour, flags,
  `externalSpeech` dispatch, pair copy/clips, and Storyteller/Grandpa/Comet
  copy are untouched.

## Graph

- No new nodes or edges (bug fix in an existing file; no new module).
