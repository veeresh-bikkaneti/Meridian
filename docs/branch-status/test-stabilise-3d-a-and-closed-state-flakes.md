# Branch status — test/stabilise-3d-a-and-closed-state-flakes

Base: `0c00dfd6` (#662); `origin/main` merged in at `554b0e86`
(#671). Test code only; no product behaviour changes.

Note: this branch name was first used by the parallel lane whose
3D(a) fix merged as PR #671; the branch was deleted on that merge
and this lane re-created it for the closed-state fix. This file
records this lane's work.

## What this branch changes

`tests/e2e/detective-closed-state.spec.ts` only: the closed-state
sampler now records a sample on every relevant DOM mutation
(MutationObserver on `document.body`: `data-phase` attribute
writes, childList, characterData) in addition to the existing
50 ms interval, which stays as the backstop. The sample body was
factored into a `record()` function shared by both. Every
assertion in `assertClosedWindow` is unchanged (≥5 closed
samples, ≥1 SELECTION_READ closed sample, bench-free in every
closed sample, exactly-one casting). Assertion count identical
to base (12 `expect(` in the file).

## Why

The 50 ms interval can slip past the whole SELECTION_READ closed
window under load, failing `detective-gate` intermittently even
though the bench stayed down. Every phase change is a
`data-phase` attribute write and "Case closed" arriving is a
text mutation, so the observer records a sample at the moment a
window opens or closes — it cannot slip past a state the DOM
actually showed.

## Numbers (this VM, 4 CPUs, hermetic e2e, --workers=1)

| Run | Base | Head |
| --- | --- | --- |
| closed-state plain, repeat-each=10 (60 runs) | 59 passed, 1 failed (SELECTION_READ window missed, FAIL desktop 1280) | **60 passed** |
| closed-state, 4-hog saturation load | 6 SELECTION_READ failures in 34 runs (partial, restart-cut) | 3 failures in 21 runs (partial, restart-cut) |
| closed-state, 3-hog load | not run | 2 failures in 49 runs (partial, restart-cut) |
| Plant P2: head minus the observer, 3-hog load, 60 runs | — | 55 passed, **5 failed, all SELECTION_READ sampling, all FAIL desktop 1280** |

The plant proves the observer is load-bearing: remove it and
the window is missed again at ~2× the head rate under the same
load.

## Honest limit

Under sustained CPU contention the fix does not reach 10/10:
the residual failures share one mechanism — under load React
occasionally batches the SELECTION_READ state update into the
FAIL_READ commit, so the (closed ∧ SELECTION_READ) DOM state is
never committed and no DOM sampler can record it. Plain runs
(the CI condition) are 60/60. This caveat is stated in the PR
body; no 10/10-under-load claim is made.

## 3D(a) — landed by the parallel lane (PR #671)

This lane reproduced 3D(a) on base (7/20 plain, 0/20 under
saturation load; CI run 47401426309: all 8 attempts missed with
a 1704 ms frame gap) and tried two harness fixes (press from the
map's zoom event; plus a 10 ms interval observer) that did not
prove out — after the Next click the main thread stalls
~1.4–1.7 s on this machine and no in-page observer fires inside
the 1200 ms press window. Those changes were reverted here.
The parallel lane's per-frame-clock approach merged as PR #671
(squash `554b0e86`), and this branch carries it via the main
merge; `tests/e2e/round-loop-a11y.spec.ts` has no diff vs main
on this branch.

## Gates

Typecheck, full unit suite, lint:arch, lint:nav, script tests,
e2e-telemetry guard, e2e-registration guard, game-app-size,
test-seams, provenance, build + entry-size + seam-bundle: run
on the pre-merge head (all pass) and re-run on the merged head;
see the PR for the final tally. Composer diff vs main
(`src/routes/-game-app.tsx`) is empty. Nothing moved or renamed.

Workers Builds does not run on PR heads.
