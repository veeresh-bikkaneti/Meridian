# feat/nav-play-mega-menu

FW-09.9 header nav mega menu (owner-approved mockup 2026-12-16,
`~/workspace/nav-mega-menu-mockup/`). Built in parallel with the
bench-cups PR #738 by owner order — nav does not depend on cups,
and the two are separate PRs, not folded into board PR #736.

- Nav: PLAY ▾ | JOURNAL | ABOUT | GROWN-UPS ▾ | JOIN THE JOURNEY.
  Panels are tap-open (never hover) and render in flow below the
  header, pushing content down instead of covering the heading.
- PLAY panel: Map Games column (Expeditions and Capitals & Flags
  land on the Map Games shelf where their edition/deck cards live;
  GeoDetective, Cold Trail and Review start directly through the
  existing handlers) + Puzzles/Why Learn released subjects only
  (Math, Physics, Chemistry, General Knowledge, Social Studies,
  Journals — Water and Mental Math are dark and get no tile; the
  list is pinned by test against each module's released flag).
- GROWN-UPS panel: What's coming (/board), Contact (/contact),
  Get involved (home grown-ups section).
- Below 820px the existing Menu drawer carries the same four
  items; the panel opens in flow under the header.
- Board: FW-09.9 card In progress in this PR (also in unmerged
  draft #736; FW-09.8 precedent from #738). Never Done before merge.
- Conflict cure 2026-12-16: merged origin/main (#716/#737/#740); board-status generated files conflicted, regenerated (54 stories 36/10/8). No code change in cure; FW-09.9 stays In progress.
- Conflict cure 2026-12-16 (2): merged origin/main 7d08e39c (#738 cups). Board-only conflicts (kanban/curation/test pin union, generated files regenerated: 55 stories 37/10/8); FW-09.8 marked Done (closes #738, pr-number-map row added), FW-09.9 In progress linked #739, FW-09 rollup 5 of 9, nav v1 index 68 (bench-cups merged keeps 67). No nav code change.
- Conflict cure 2026-12-16 (3): merged origin/main ef1d6974 (#743 pity clues). Board-only conflicts (kanban subtasks/test pin union, generated files regenerated: 56 stories 38/10/8); FW-09.11 marked Done (closes #743, pr-number-map row added), FW-09.9 In progress linked #739, FW-09 rollup 6 of 10. No nav code change.
