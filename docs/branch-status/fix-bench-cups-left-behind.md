# fix/bench-cups-left-behind

Bench cups (FW-09.8): when the pair rise, the two left-behind coffee
cups sat either side of centre, exactly in standing Holmes's hands,
so he read as a waiter carrying two mugs.

- The left-behind cups now rest at the bench board's two ends
  (`detective.css`, `.detective-bench-cup-left-*`), inset 12px from
  each end and tracking the board's `min(340px, 92%)` width at every
  viewport. They stay with the bench and never enter play.
- The seated scene is untouched: one cup in each seated figure's
  hand, sip cycles unchanged.
- `tests/e2e/detective-staging.spec.ts` now asserts, at the standing
  stage, that each left-behind cup sits wholly outside standing
  Holmes's figure box and wholly over the bench board. Restoring the
  old centre offsets makes that assertion fail (checked, not
  committed).
- Board: FW-09.8 added here as In progress with this pull linked
  (the card previously existed only in draft PR #736, unmerged);
  board files regenerated, check-board-fresh OK. Not Done.
