# test/671-clock-cleanup

Base: `eaed35e9f9e80da095c1ee33cb646c4f17c76e74` (merge base with `main` at head `abf2823d6beb2f837c3ee601e087ea87b8441a8c`). PR #675, draft.

Grep of `tests/` found `page.clock` used directly in journal and kanban specs. No shared helper steps a MapLibre rAF beat. This branch calls `page.clock` directly in `tests/e2e/round-loop-a11y.spec.ts` only. The hand stub (`virtualNow += 32` and the `performance.now` / `Date.now` / `requestAnimationFrame` replacements, plus `restoreClock`) is deleted. The step is named `CLOCK_STEP_MS` (32); the freeze margin is `CLOCK_PAUSE_MARGIN_MS` (3000); the pump cap is `CLOCK_MAX_TICKS` (80). There is no `RETURN_FRAME_STEP_MS` constant anywhere in the branch.

## Attempt 1
Install the clock inside the press, just before Next place, then `runFor` the 32 ms step.

One plain run passed, but the log was not a 32 ms step (`offsetMs=833`, 5 frames). `--repeat-each=5` failed on the first test: attempt 1 missed with `offsetMs=2831`, 4 frames, `return beat ended before the live zoom left the settled level`. The retry then threw `clock.pauseAt: Cannot fast-forward to the past`.

## Attempt 2
`page.clock.install()` and `resume()` before `settleRevealZoomForReturn`, so the map is created after install. The press pauses at the page's `Date.now()` and then steps.

Failed immediately: `clock.pauseAt: Cannot fast-forward to the past`. The page clock and the controller clock disagree, so the beat is never stepped.

Narrow 5/5: not green. Planted failures: not run (the clock does not drive the beat).

## Attempt 3 (owner-directed, one new approach only)
CDP virtual time (`Emulation.setVirtualTimePolicy` via a Playwright CDP session): pause before the attempt, then advance 32 ms budgets, one `virtualTimeBudgetExpired` event per step. Not page.clock — a single browser-level clock that also owns compositor frame production.

Smoke 0/3. Two runs pressed in-beat (offsetMs 476 and 508, beatAtPress "return") but the press ease did not land on pre-return + 1 after real time was restored (the clock hand-off breaks the in-flight ease, and the data-zoom log stayed empty). One run exhausted the 2200 ms step budget without resolving. Virtual time steps the beat but cannot hand the press back to real time.

## Resolution (owner's fallback)
Hand stub restored byte-identical from main, plus a 2-line comment at the stub recording why page.clock cannot drive the beat. Branch merged up to current main. Narrow 3D(a) re-verified on the restored stub before push.

## Attempt 4 (this branch, builder brief 2026-12-07)
The fallback comment was wrong. Probes on `about:blank` with the bundled Chromium measured the built-in clock directly:

- `page.clock.install()` does not freeze time; fake time flows with real time, and rAF fires without any tick.
- `page.clock.setFixedTime()` freezes `Date.now()` only; `performance.now()` and rAF keep flowing in real time. Not sufficient for this beat.
- `page.clock.pauseAt(t + 2000)` freezes `Date.now()`, `performance.now()`, and rAF. Each `runFor(32)` then advances `performance.now()` by exactly 32 ms and fires about two rAF callbacks. `resume()` restores real-time flow.
- The `pauseAt` past-throw is a race: the page time is read, real/fake time advances during the round trip, and `pauseAt` is then asked to fast-forward to a time already past. Reading the time, sleeping 50 ms, then calling `pauseAt` with the stale stamp reproduces `clock.pauseAt: Error: Cannot fast-forward to the past` exactly.

Design (final code, assertions and retry behavior unchanged):

1. The 3D(a) test calls `page.clock.install()` once, after `settleRevealZoomForReturn`, before the attempt loop. Time keeps flowing until an attempt freezes it.
2. `pressZoomInMidReturn` freezes with `freezeClock`: read page `Date.now()`, `pauseAt(t + 3000)`, retrying up to 5 times with a fresh read on exactly the past-throw (measured: one repeat's round trip exceeded 3000 ms on this VM). Any other error fails at once.
3. The in-page evaluate starts the press with no hand stub: `beatNow()` reads `performance.now()` directly, and log stamps read `performance.now()` (monotonic; only their order matters for the pressT split).
4. The caller pumps `page.clock.runFor(32)` while the press promise is pending, up to 80 ticks, then calls `page.clock.resume()` before returning the promise, so the press ease and the announcement window run on real frames. If the cap is hit, resume runs first so the promise can still settle in real time.

Proof (narrow 3D(a) only, `--workers=1`, `flock /tmp/meridian-e2e.lock`, `dist/client` rebuilt first, never the full suite, never `?e2e=1`):

- Smoke, 1 run: passed, attempt 1/8, in-beat, `offsetMs=638`, 40 frames.
- `--repeat-each=5`, first run: 4 passed, 1 failed with `clock.pauseAt: Cannot fast-forward to the past` (the race, before the `freezeClock` retry existed). The other 4 repeats pressed in-beat on attempt 1.
- `--repeat-each=5`, second run (retry in place): 4 passed, 1 failed at the post-press `awaitZoomStable` 30 s timeout; the press itself had landed in-beat (`offsetMs=590`, 37 frames) and the failure snapshot already showed `Zoom level 4`. No `pauseAt` error. Not reproduced since.
- `--repeat-each=5`, third run: 5 passed, 0 failed. Every repeat pressed in-beat on attempt 1/8 (`offsetMs` 500–654, 31–41 frames).
- Plant: with the pump step throwaway-changed to `runFor(5000)`, the test failed (1 failed, 480 s timeout exceeded, zero in-beat presses). Reverted to `runFor(CLOCK_STEP_MS)`; one run passed (attempt 1/8, in-beat, `offsetMs=484`, 31 frames). The plant left no trace in the final diff.

No cap growth, no new `skip`/`fixme`/`only`/retries, no loosened assertions, no baseline changes, no `src/` change.

## Graph

None. Test-only change; no new files, no new nodes or edges.

## Push

Local commits are ready; pushing is blocked on the missing GitHub API push recipe (no `custom.github` connector doc or helper on this VM, and the brief forbids `gh`). The `[build]` comment and PR body fix wait on the same route.
