# fix/duckduck-scout-minzoom-crash

FW-09.20 scout `minZoom` crash fix.

- Root cause: `worldFillZoom()` could return below MapLibre's `-2`
  floor when the map container was hidden or collapsed during a
  transition, so map construction or resize threw.
- Cure: sanitize unusable container dimensions and clamp the shared
  zoom floor to `[-2, 19]` in `src/game/loop/rings.ts`.
- Tests: negative-first `worldFillZoom` cases cover zero, tiny,
  negative, and non-finite dimensions; ordinary container floors stay
  unchanged.
- Board: FW-09.20 claimed in the same PR. FW-09.18 and FW-09.19 were already claimed
  by open PRs #762 and #763 when this claim was finalized.
- State: ready for third-party review once CI is green on the exact
  head. Merge is the owner's word.
