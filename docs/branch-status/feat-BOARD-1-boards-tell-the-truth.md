# feat/BOARD-1-boards-tell-the-truth

BOARD-1: /kanban and /board tell the truth again.

- /kanban ledger refreshed to main `6ee3c280` (asOf 2026-12-11):
  19 stories / 69 subtasks; merged work filed Done with its PR;
  new TD-17 guardrails story and FW-10.4–10.7 feature cards.
- Live layer: case-insensitive ids (no duplicate TD-06.20d),
  branch-only / closed-unmerged / older finished extras hidden
  and counted in one muted line, human titles on live cards.
- /board: dead records dropped, shipped subjects Done, Mental
  Math "Coming soon", progress dashboard, journals clue scenes
  and Soil Lab added; 41 stories (29 done / 5 in progress /
  7 not started). record-states.json holds exactly the 30
  linked records, refreshed from GitHub.
- Freshness: `check-board-fresh` wired into prebuild +
  prebuild:pages; `board:status` publishes, `board:record-states`
  refreshes. Pinned counts replaced with data-derived invariants
  (owner ruling 2026-12-11).
