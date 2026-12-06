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

## Attempt 3 (owner-directed, one new approach only)
CDP virtual time (`Emulation.setVirtualTimePolicy` via a Playwright CDP session): pause before the attempt, then advance 32 ms budgets, one `virtualTimeBudgetExpired` event per step. Not page.clock — a single browser-level clock that also owns compositor frame production.

Smoke 0/3. Two runs pressed in-beat (offsetMs 476 and 508, beatAtPress "return") but the press ease did not land on pre-return + 1 after real time was restored (the clock hand-off breaks the in-flight ease, and the data-zoom log stayed empty). One run exhausted the 2200 ms step budget without resolving. Virtual time steps the beat but cannot hand the press back to real time.

## Resolution (owner's fallback)
Hand stub restored byte-identical from main, plus a 2-line comment at the stub recording why page.clock cannot drive the beat. Branch merged up to current main. Narrow 3D(a) re-verified on the restored stub before push.
