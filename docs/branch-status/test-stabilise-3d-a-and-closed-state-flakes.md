# Branch status — test/stabilise-3d-a-and-closed-state-flakes

Base: `0c00dfd6` (#662). Test code only; no product behaviour changes.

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

## 3D(a) — investigated, NOT changed in this branch

`round-loop-a11y` 3D(a) was reproduced on base (7/20 plain,
0/20 under saturation load on this VM; CI run 47401426309 shows
all 8 attempts missing with a 1704 ms frame gap). Two harness
fix attempts (press from the map's zoom event; plus a 10 ms
interval observer) did not prove out: after the Next click the
page's main thread stalls ~1.4–1.7 s on this machine, the camera
freezes mid-beat, and no in-page observer (rAF, zoom events, or
timers) fires inside the 1200 ms press window. The changes were
reverted; the file is byte-identical to base. Open owner
questions: (1) is the post-Next stall a product bug for a `src/`
lane, (2) or should the test's 1200 ms wall-clock press bound
be revisited by the owner.

## Gates

Typecheck, full unit suite, lint:arch, lint:nav, script tests,
e2e-telemetry guard, game-app-size (unchanged), test-seams,
provenance, build + entry-size + seam-bundle: see the PR body
for the final tally. Composer diff vs main
(`src/routes/-game-app.tsx`) is empty. Nothing moved or renamed.

Workers Builds does not run on PR heads.
