# test/671-clock-cleanup

Base: `6afb614e08f76dc2eacfb2785396036a09cda376`. No open PR touches `tests/e2e/round-loop-a11y.spec.ts`.

Grep of `tests/` found `page.clock` used directly in journal and kanban specs. No shared helper steps a MapLibre rAF beat. This branch calls `page.clock` directly. The hand stub (`virtualNow += 32` and the `performance.now` / `Date.now` / `requestAnimationFrame` replacements) is deleted. `RETURN_FRAME_STEP_MS` names the 32 ms step.

## Attempt 1
Install the clock inside the press, just before Next place, then `runFor(RETURN_FRAME_STEP_MS)`.

One plain run passed, but the log was not a 32 ms step (`offsetMs=833`, 5 frames). `--repeat-each=5` failed on the first test: attempt 1 missed with `offsetMs=2831`, 4 frames, `return beat ended before the live zoom left the settled level`. The retry then threw `clock.pauseAt: Cannot fast-forward to the past`.

## Attempt 2
`page.clock.install()` and `resume()` before `settleRevealZoomForReturn`, so the map is created after install. The press pauses at the page's `Date.now()` and then steps.

Failed immediately: `clock.pauseAt: Cannot fast-forward to the past`. The page clock and the controller clock disagree, so the beat is never stepped.

No third approach. Workers Builds does not run on PR heads.

Narrow 5/5: not green. Planted failures: not run (the clock does not drive the beat).
