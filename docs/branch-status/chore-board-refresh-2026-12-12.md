# chore/board-refresh-2026-12-12

/kanban and /board refreshed to main `d191a84e` (asOf 2026-12-12), same
pattern as BOARD-1.

- /kanban: 19 stories / 75 subtasks (was 69). Merged work filed Done with
  its pull request (TD-17.2a, flags). Soil Lab and Mental Math carry their
  latest pulls and stay hidden-until-released. New cards for Forest
  Cruiser, Field Instruments and Maps, Water and Watershed, Wildlife,
  Map Games on the home page and the extra flags.
- /board: 47 stories (was 41), 30 done / 9 in progress / 8 not started.
  Soil Lab now "Coming soon". A new "More to Play" epic (own layout
  centre, so the existing bubbles do not move) holds Forest Cruiser,
  Field Instruments and Maps, Water and Watershed, Wildlife, Map Games
  on the home page and the extra flags. Hidden-until-released subjects
  link no records, so a merge cannot flip them to Done early.
- record-states.json holds exactly the 34 linked records, refreshed from
  GitHub.
- Checks: `check-board-fresh`, board unit tests, `check:provenance`.
