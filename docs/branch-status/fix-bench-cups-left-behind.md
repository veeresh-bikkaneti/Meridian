# fix/bench-cups-left-behind

Bench cups (FW-09.8): when the pair rise, the two coffee cups left
on the bench sat either side of centre, exactly in standing
Holmes's hands, so he read as a waiter carrying two mugs.

- First attempt rested the cups at the bench board's two ends.
  Owner rejected it 2026-12-16: "Why 2 coffee [mugs] and why mugs
  on bench.. note take a sip and talk and one mug for Holmes and
  1 for watson.. if at all otherwise just remove them both."
- Ruling applied: the seated scene keeps sip-and-talk — one mug
  in Holmes's hand, one in Watson's, sip cycles unchanged. The
  bench cups are removed entirely: no cups rest on the bench, none
  appear in standing Holmes's hands, none anywhere once the pair
  rise (`DetectiveHost.tsx` renders cups only at the bench stage;
  the old bench-cup CSS is deleted).
- Drawing check: the first evidence captures omitted the `pair3d`
  flag, so they showed the flat SVG rig while prod ships
  `pair3d: true` (3D figures). Prod-vs-branch captures with prod
  flags are in `~/workspace/bench-cups-fix-evidence/`.
- `tests/e2e/detective-staging.spec.ts` asserts exactly two cups
  seated (one per figure, sip cycles unsynchronized) and ZERO cup
  elements at the standing stage. Restoring the bench-cup render
  makes the zero-cup assertion fail (checked, not committed).
- Board: FW-09.8 In progress with this pull linked; board files
  regenerated, check-board-fresh OK. Not Done.

- Conflict cure 2026-12-16: merged origin/main (#740 FW-10.9 note); board-status generated files conflicted, regenerated (54 stories 36/10/8). No code change; FW-09.8 stays In progress.
