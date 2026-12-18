# fix/blackbox-743-detective

FW-09.12: GeoDetective live-play fixes from the report on merged
PR #743 (owner order 2026-12-17). Draft PR, no merge without the
owner's word.

- Clue copy states the starting deal on the intro and the shelf
  ("You start with three clues, and each guess unlocks another"):
  the 7-10 deal opens with 3 cards and each guess reveals one more
  (engine.ts), so the old copy alone read as a contradiction.
  Declining pity never dealt extra cards; the visible catch-up was
  the starting deal presenting.
- Map: zoom capped at the tile sources' last zoom (19), raster
  crossfade off, deep-water background under unloaded tiles — no
  stretched giant labels, patchwork seams, or blank beige.
- Pity line carries a visible "🔊 Listen" affordance.
- Place search: "No places match" only for the settled query the
  ranking ran on, never a debounce-lag flash.
- Speech: a spent guess drops the queued clue chain (its ack/decode
  never plays as backlog); a tapped aside goes ahead of queued
  ambient lines, behind pick/guess reads.
- Copy spacing rides single strings; the reveal header names the
  finished case while the Next-mystery line names the next one.
- Not a bug: no offer after the third consecutive loss following a
  decline — decline resets the count and two fresh losses re-arm
  (pinned in pity-clues.test.ts and the e2e decline leg).
