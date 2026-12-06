# test/stabilise-3d-a-and-closed-state-flakes

Base: `248fbf8c3f3e18b172153fadbb601c31fc9a5384` (ancestor of `0c00dfd6`). Open PRs did not touch the allowed files.

## 3D(a)

Root cause: `pressZoomInMidReturn` waited on real frames and compared that wall clock to `RETURN_BEAT_MS` (1200). Under CPU load (`nproc` copies of `yes`) frames landed ~1 s apart, so the 1200 ms return ease finished inside one frame. Base attempts logged either `return beat ended before the live zoom left the settled level` or `first in-flight frame at N ms, past the 1200 ms beat`.

Fix (tests only): while the attempt runs, each delivered frame advances a page-local clock by 32 ms (`performance.now` / `Date.now`). The beat can no longer skip. The clock is restored before the attempt promise resolves. Assertions are unchanged: press still requires `beatKind === "return"`, live zoom at least 0.6 below the settled level and the zoom at Next, `offsetMs < 1200`, `data-zoom` still the settled level, and a synchronous `zoomend`.

Tallies (same Chromium, `--workers=1`):

| run | result |
|---|---|
| base, plain, 1 | pass, attempt 1, offsetMs=933 |
| base, load, repeat in progress (killed) | attempts missed as above; later attempts still found an in-beat press via the 8-attempt retry |
| head, plain, 1 | pass, attempt 1, offsetMs=672 |
| head, load, repeat-each=6 | 6/6 pass, every run attempt 1 in-beat |

20/20 was not run (each run is ~30–50 s). Not a full G2 tally.

## detective-closed-state

Not changed. Base under the same CPU load, `--repeat-each=3` for phone SOLVE and phone FAIL: 6/6 pass. `selectionReadWindow` was 5–17, so the 50 ms sampler did not miss the SELECTION_READ window here. No failing base run in this attempt, so no harness edit.

## Gates

- `npm run typecheck` pass.
- Entry gzip not re-measured; the diff is a spec only, so the client entry is unchanged.
- Workers Builds does not run on PR heads.
- Full `npm test`, lint, entry-size, and the 20/10 repeat gates were not all run in this pass.

## Planted failures

Not run. The 20-repeat gate was not finished.

## Review fixes (head after d9817874)

- Log stamps (`zoom`, `announce`, `zoomend`, `pressT`) use the saved real clock. Virtual time is only the beat guard and `offsetMs`.
- The virtual clock advances once per real rAF timestamp, shared by every callback in that frame.
- The stub is removed when the attempt ends, and `performance.now()` / `Date.now()` do not go backwards under the Zoom in ease.
- Closed-state spec still unchanged. PR title is 3D(a) only.
