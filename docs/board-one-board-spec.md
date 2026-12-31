# One board — spec (BOARD-2)

Approved plan: PR #981 comment 8224038795 as amended by 8224324969
(amendment wins on conflict); rock go-build 8225357003, 2026-12-30.
This file is the committed spec; the comments are the approval record.

## One page, one switch, one link
- `/board` is the single link. Product is the default view; Tech sits
  beside it behind one Product/Tech switch shown to everyone while
  the `buildKanban` flag is on (that flag is the kill switch). Flag
  off, `/board` still shows Product and no switch.
- `/kanban` redirects to `/board?view=tech`. `?view=product|tech`
  deep-links and wins over the remembered choice (storage port).
- Tech is public, read-only and `noindex`. Phone-first single
  column; every chart ships a text equivalent.

## Product — "How the project is going"
In order: progress to release (percent + bar + donut + one plain
sentence saying what the percent counts, blocked in plain words),
Milestones reached (delivered work, dated, newest first —
finished work shown once, never duplicated), What's next (then the full What's Coming trail/map
and the feature request form, unchanged), release destination, and
what is still open broken down by state. No ticket ids, SHAs, seat
names or jargon in Product: plain titles come from the count-neutral
overlay keyed by issue number, and the raw-title fallback is
sanitised under the existing /board wording rules so jargon and ids
cannot leak.

## Tech — existing live board as base
Header strip, Backlog / Story board / Taskboard / Claim queue /
Dashboard / Rules tabs, filters by kind, priority, epic and agent
(agent = filter, default all), search, "Showing N of M", drill-in
and claim model kept, per-card linked PR + CI + head, blocked
age/reason/owner, merged → deployed → live as three separate
states (UNKNOWN where unproven), Done column capped with show-all.

## Counting — one source, no frozen denominator
- Source: GitHub issues via `fetchBoard`
  (`src/build-board/live/board-github.ts`): `GET /issues?state=all`,
  PRs excluded from totals, pulls only for Development linkage.
  Fallback: `public/board-snapshot.json` via `parseSnapshot`,
  labelled with its `fetchedAt` age, never summed with live. Both
  failing = counts UNKNOWN, not zero. One shared fetch serves both
  views; no extra GitHub calls on the public page beyond the
  existing live feed.
- Stories = `story`-labelled issues. M = all story issues, open and
  closed. N = Closed stories not flagged (every task/test child
  closed, at least one child). Percent = N/M, shown as "N of M
  delivered"; M = 0 shows no percent.
- Remaining = M − N partitioned New / Active / Resolved / QA plus
  closed-early flagged; the partition sums to M. Built-not-live
  (Resolved/QA, or merged PR on a still-open story) and Blocked are
  labelled subsets, never double-counted.
- Milestones reached = N (the delivered list, shown once); In
  progress = Active; What's next = New, not
  blocked, P0 first — Product excludes the Debt lane, Tech includes
  it (tech debt stays in the Tech backlog). Tasks/tests are a
  separate figure beside story delivery.
- `kanban.json` is not read or counted (migration audit only).
  `curated.json` is deleted as a counting source; plain language
  survives only as the overlay above (orphan entry fails a test).
- Envirothon FW-11 is counted: story #982 with tasks #983–#989
  (created 2026-12-30) is inside M, so the live total is 7 of 27.
  Only TD-25 still has no story issue and stays outside M until
  Veeresh decides create-or-retire; both views say so on the page.
  No issues created or closed by the builder.

## Tests
Amendment tests 1–6 in `src/build-board/live/board-live.test.ts`:
fixture counts and partition, new story raises M, epic/children/
PRs/duplicates don't change M, Product = Tech totals with Debt
split, snapshot counts identically with stale labelling, overlay
can't change counts; plus plain-title sanitiser/duplicate checks.
