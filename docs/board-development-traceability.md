# Board development traceability convention

Hierarchy: Epic (label `epic`) -> Story (label `story`) -> Task/Test
(sub-issues). `feature` is an optional level under an epic. A story's epic
is its parent issue; the board never derives an epic from a title or code.
No parent epic shows as `Epic: UNKNOWN` on the board.

## Linking code to cards

- A pull request closes **tasks only**: put `Closes #<task>` in the PR body
  (repeat the keyword per task: `Closes #1, Closes #2`; only the issue
  directly after a keyword closes, later `#n` are plain references).
- Never `Closes #<story>` from a PR unless the whole story is complete.
- Plain `#<n>` references in the PR body link the PR to that card's
  Development section without closing anything.
- Commits reference the task: `feat(board): thing (#<task>)` or a
  `Refs #<task>` trailer.
- Create the branch from, or name it after, the task where practical; the
  board shows branch and head SHA per linked PR.

## State rules

- PR merged to the default branch closes its `Closes #<task>` tasks
  automatically (GitHub native).
- Story -> **Resolved** when its PRs are merged and its tests pass.
- Story -> **Closed** only on owner/reviewer acceptance, with every task
  and test closed. Closing early is flagged on the board and reopened by
  automation.
- Review verdicts and CI are shown per card from GitHub for linked open
  PRs (bounded fetch). `UNKNOWN` means not fetched, never a guess.

## Board data bounds (honest limits)

- PR fetch: all states, most recently updated first, 3 pages of 100.
  Older PRs beyond the bound do not appear in Development sections.
- Review/CI enrichment: open PRs referenced by a story or its children
  only, capped per load; everything else reads UNKNOWN.
