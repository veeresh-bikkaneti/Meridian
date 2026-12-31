# opera/one-board — BOARD-2 one board

Owner GO 2026-12-29; plan approved by Veeresh, rock go-build
2026-12-30 (PR #981 comments 8224038795 + amendment 8224324969 +
8225357003). Spec: docs/board-one-board-spec.md.

Built: /board is the single link — Product default (progress N of M,
Milestones reached, What's next + full What's Coming + feature
request form, destination, still-open by state), Tech beside it
(existing live board, read-only, noindex) behind the buildKanban
kill switch; /kanban redirects to /board?view=tech. Counting from
story issues only (no frozen denominator), curated.json deleted,
plain overlay count-neutral, snapshot refreshed. Envirothon
tickets untouched. Draft; no merge.

Layout cure 2026-12-30 (owner verdict: still messy): one hero card
(donut + 7/26 + four stat tiles + segmented bar, methodology behind
"How this is counted"), compact What's-next grid, milestone
timeline rows, segmented Product/Tech switch; Tech filters demoted
behind "More filters", epic rows on fixed aligned columns. Data,
counting, single source and switch behavior unchanged.

Council design review 2026-12-30: FAIL all seats on v2. Cure v3:
Product end-goal checklist into hero, headline qualified as counted
stories, stat dots + bar legend, stuck expander with
name/age/unit, amber freshness pill in
hero; Tech compact header, tabs+search one row, light summary +
Details, one banner, neutral seat pills with dark-green selected,
stories expanded by default, epic zeros hidden and task bar
labelled with %, units on counts, Product vocabulary. One shell,
contrast/44px/focus/390px/reduced-motion. Counts 7/26 unchanged,
Envirothon untouched.

Build-red cure 2026-12-30: switch button min-width 0 tripped the
focus-pin guard (collapsed subject box); now 44px, guard green.

Rock final-review cure 2026-12-30 (FIX REQUIRED 8240654687):
remembered-Tech Product button fixed (choice kept in state,
?view=product explicit, regression test); stale Envirothon-not-
counted copy removed from Product and Tech — FW-11 story #982 +
tasks #983-#989 counted, live 7 of 27, only TD-25 uncounted;
snapshot refreshed to match; seat names removed from Product;
Milestones reached (dated) and release destination restored to
Product; spec and this card updated. Envirothon untouched.

Duplicate-section cure 2026-12-31 (rock review 8256863085): Product
rendered the same finished items twice ("Works today" and
"Milestones reached", both from the delivered list). Merged into
the single dated "Milestones reached" section, newest first;
regression test asserts it renders once with no duplicate section.
Spec updated in same push. BOARD-2 card stays In progress (own card
only, never Done before merge); no closing reference added to the
PR per owner correction 8256897651. Envirothon untouched. Draft;
no merge.
