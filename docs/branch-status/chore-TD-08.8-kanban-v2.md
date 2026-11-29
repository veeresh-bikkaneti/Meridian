# TD-08.8 — the board gets the 14 v2 stories, true paths and exact counts

- **Branch:** `chore/TD-08.8-kanban-v2`
- **Base:** `main` @ `0b7fddef315c1400b9d4a85525b04ddf7dc8ad49`
  (#642 merged on it, so upward imports on the base are 0)
- **PR:** #644 (draft)
- **Goal:** The build board shows the 14 remaining tech-debt stories as
  cards under TD-04 and TD-06, every file path on the board points at a
  file that exists, and the checker still demands an exact count:
  18 stories / 59 subtasks, compared with `!==`, never "at least".

## Rulings

- Veeresh, 2026-11-29 11:49 AM CST: "Unlock kanban" —
  `src/build-board/kanban.json` may be edited for this story only.
- Veeresh, 2026-11-29 2:00 PM CST: `owner: null` on all 14 v2 cards.
  Seat names never go in the repo; seats are tracked outside it. (This
  ruling replaced the fallback table's seat names after the provenance
  check proved it bans one seat word in any added line.)

## Done

- **Prototype first.** `owner: null` proven on a scratch commit before
  any card was written: `loadSnapshot` does not validate `owner`, the
  view renders it as a plain-text span, and with one card's owner null
  the provenance check exited 0, kanban unit tests passed 124/124,
  kanban e2e passed 7/7, typecheck was clean, and a desktop screenshot
  showed the owner slot simply absent — no "undefined", no empty
  badge. The head build re-confirms this on the real TD-06.18a card.
- **G1 Regex.** `extractSubtaskNums` and `storyNumOf` in
  `kanban-data.ts` accept one trailing letter (`\.\d+[a-z]?`), so
  sub-ids like TD-04.4a read as numbered cards under their story
  instead of landing as Unnumbered. New tests pin the extraction, the
  TD-01.1-inside-TD-01.10 boundary, and the story split. This is the
  only app-code change.
- **G2 Cards.** 14 subtasks added (TD-04.4a–d under `arch-imports`;
  TD-06.18a–b, 19a–d, 20a–d under `arch-split`), all `owner: null`,
  lane architecture, each with its planned work branch (exact match)
  and its gate text. TD-04.4a/4b/4c are filed Done on their closes
  PR #642; TD-04.4d covers only what is left (a checker for stale
  test fakes). Story subtask lists appended; both stories' snapshot
  rollups recomputed (arch-imports Backlog 4/7, arch-split Backlog
  1/14). `arch-gates.flip` (TD-07.2) now also depends on
  `arch-imports.imports-hard-zero` and `arch-split.shell-main-zero`.
- **G3 Paths.** Every stale `owns` path fixed (see the PR body for
  the old → new list). Deleted files (TD-10.3's transport hook,
  TD-09.1/TD-13.2's pages workflow) keep their path as the record,
  with the deletion noted in `ownsNote`. The existence sweep prints
  only those noted paths plus the folders/files the v2 cards create.
- **G4 Counts.** `EXPECTED_SUBTASK_COUNT` 45 → 59 in
  `scripts/board/publish-kanban.mjs` (story count stays 18, still
  `!==`). Gauge `now` seeds updated to the measured baselines
  (0/0/1). `asOf` 2026-11-29, `mainSha` = the base. Every
  count-pinning test updated to values re-measured on this base —
  the full list is in the PR body. One scope note:
  `pr-number-map.ts` gains exactly the one row the suite requires
  for the ledger's new `closes` links (#642 → TD-04.4a/4b/4c),
  added under that file's own editing rules.
- **G5 Board.** `publish-kanban.mjs` exits 0 printing "18 stories,
  59 subtasks". Kanban e2e 7/7 on base and head. Planted failures
  P1–P5 all failed as designed and were reverted (transcripts in
  the PR body).

## Open

- Reviewer pass on #644, then the owner's merge word. Draft only;
  the builder never merges or marks ready.
- Follow-ups: a game-app-lines gauge needs UI work first (the ring
  math in `gauges.tsx` assumes target 0); stale ledger columns
  (TD-06.2/TD-06.4 Blocked, TD-02.5 In review) are left as filed —
  the live check overrides them.

## Next

- Nothing for the builder. The 14 cards move by themselves once the
  live GitHub check reads the new ids; TD-06.18a is correctly not
  free-to-claim on the snapshot (it shares the composer path with
  In-review TD-02.5).

## Graph

- Add `decision` node: TD-08.8 kanban unlock — Veeresh's words
  "Unlock kanban", 2026-11-29 — `decided-by` the TD-08.8 story.
- Add `decision` node: v2 card owners are null; seats are tracked
  outside the repo — Veeresh, 2026-11-29 — `decided-by` the TD-08.8
  story; `supersedes` any seat-name-in-kanban.json practice.
- Add nodes for the 14 v2 subtasks (TD-04.4a–d, TD-06.18a–b,
  TD-06.19a–d, TD-06.20a–d) with `depends-on` edges matching their
  `dependsOn` lists in kanban.json.
