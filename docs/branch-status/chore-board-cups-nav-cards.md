# chore/board-cups-nav-cards

Board cards for two owner-approved queued fixes (owner order 2026-12-16:
"you need to add a story/task on board as you complete the work").

- /kanban: new Backlog cards FW-09.8 "Bench cups stay on the bench:
  standing Holmes must not read as holding two mugs" (depends on
  FW-09.6 / PR #734) and FW-09.9 "Header nav mega menu: every game
  and puzzle under one PLAY menu, grown-up links under GROWN-UPS"
  (depends on FW-09.8; mockup approved 2026-12-16). FW-09.7 is left
  for the PT-2 tidy-up card in PR #735, so the numbers do not collide
  whichever board PR merges first. FW-09 rolls up 0 of 8 done.
- /board: matching stories under Map Games and Flags, both Not
  started yet: "bench-cups-left-on-the-bench" and
  "every-game-under-one-play-menu". Totals: 54 stories, 34 done /
  10 in progress / 10 not started.
- The pinned planning-number list in the kanban data test gains
  FW-09.8 and FW-09.9.
- Board files regenerated (status + links); check-board-fresh OK.
  No game code touched.

- Conflict cure 2026-12-16: merged origin/main (2571f824, #735) in, no rebase. Board files conflicted; kanban/curation/test keep FW-09.7 (tidy-up) AND FW-09.8/FW-09.9; generated board files regenerated (record-states 38, status 55 stories 35/9/11); check-board-fresh OK, kanban-data 85/85, provenance PASSED. Still draft, merge on owner word.
- Conflict cure 2026-12-16 (review REQUEST CHANGES): merged
  origin/main (#734/#737/#716/#740) in, no rebase. Per review,
  this PR now adds ONLY FW-09.9 nav card (Backlog) + its story;
  duplicate FW-09.8 card/story/pin removed (FW-09.8 lives in
  PR #738, In progress there). FW-09.6 stays Done (closed #734);
  FW-09 rollup 4 of 8 on this branch (9 once #738 lands).
  Generated files regenerated: 54 stories, 36 done / 9 in
  progress / 9 not started. check-board-fresh OK, kanban-data
  85/85. Still draft, merge on owner word, after #738.
