# opera/one-board — BOARD-2 one board

Owner GO 2026-12-29; plan approved by Veeresh, rock go-build
2026-12-30 (PR #981 comments 8224038795 + amendment 8224324969 +
8225357003). Spec: docs/board-one-board-spec.md.

Built: /board is the single link — Product default (progress N of M,
Works today, Milestones, What's next + full What's Coming + feature
request form, destination, still-open by state), Tech beside it
(existing live board, read-only, noindex) behind the buildKanban
kill switch; /kanban redirects to /board?view=tech. Counting from
story issues only (no frozen denominator), curated.json deleted,
plain overlay count-neutral, snapshot refreshed. Envirothon
tickets untouched; unmatched FW-11/TD-25 list posted for Veeresh
create-or-retire (comment 8226453163), Tech says that work isn't
counted. Draft; no merge.

Layout cure 2026-12-30 (owner verdict: still messy): one hero card
(donut + 7/26 + four stat tiles + segmented bar, methodology behind
"How this is counted"), compact Works/What's-next grids, milestone
timeline rows, segmented Product/Tech switch; Tech filters demoted
behind "More filters", epic rows on fixed aligned columns. Data,
counting, single source and switch behavior unchanged.
