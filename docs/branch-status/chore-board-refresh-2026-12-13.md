# chore/board-refresh-2026-12-13

/kanban and /board refreshed to main `67490a94` (asOf 2026-12-13), same
pattern as BOARD-1 and the Dec 12 refresh.

- /kanban: still 19 stories / 75 subtasks.
  - Map Games on the home page (FW-10.12) is now Done: the home card, the
    shelf, Done and Back returning to the shelf, and the accurate globe are
    all live. Grow subjects story rolls up 4 of 13 done (was 3).
  - Forest Cruiser (FW-10.8) and Water and Watershed (FW-10.10) are built
    and merged but hidden until released, so they follow the Soil Lab card:
    pull listed as a reference, not as the one that closes the card, and
    they stay In progress rather than reading Done early.
  - Mental Math notes the three replacement tricks that merged, still
    hidden. Wildlife says it is no longer blocked and is ready to build.
    Field Instruments and Maps stays In progress (open draft change).
- /board: 47 stories (was 47), 31 done / 9 in progress / 7 not started
  (was 30 / 10 / 7). Map Games on the home page now reads "Ready to play".
  The hidden-until-released subjects keep "Coming soon" and link no
  records.
- record-states.json holds the same 34 linked records, refreshed from
  GitHub (#721 is now merged).
- Open pull requests at refresh time: #716 (Field Instruments and Maps,
  draft) and #725 (pick-the-flag cards, draft; it has no planning card yet
  and shows as its own live card on /kanban).
- Checks: `check-board-fresh`, board unit tests, `check:provenance`.
