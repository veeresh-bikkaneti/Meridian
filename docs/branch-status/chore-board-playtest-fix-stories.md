# chore/board-playtest-fix-stories

Adds board coverage for the four fix stories from the Dec 14, 2026 play-test of
the live site. Planning only: none of the four fixes is built yet.

- /kanban: four new subtasks under "Fix problems seen on the live site" (FW-09),
  all Backlog, no pull requests linked:
  - FW-09.3 Fix GeoDetective pointing.
  - FW-09.4 A way back to the section and a clear end screen in every game.
  - FW-09.5 Put all geography under Map Games.
  - FW-09.6 One welcome prompt at a time, and pop-ups off headings and controls.
  Board is now 19 stories / 79 subtasks (was 75). FW-09 rolls up 0 of 6 done.
- /board: four matching cards under "Map Games and Flags", all "Not started yet".
  Totals: 51 stories, 31 done / 9 in progress / 11 not started (was 47, 31 / 9 / 7).
  The four cards sit in that group because adding them to the GeoDetective,
  School Subjects or Why Do We Learn This? groups makes a group label overlap a
  story dot in the 3D view (status-core test).
- The pinned planning-number list in the kanban data test gains the four rows.
- Header asOf 2026-12-14, mainSha 45d39930.
- Open draft PR #728 (pick-the-flag board card) edits the same board files and
  will conflict; whichever lands second needs a merge of main and a board
  regenerate.
