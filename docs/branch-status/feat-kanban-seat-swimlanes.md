# feat/kanban-seat-swimlanes

Seat swimlanes from trusted STATUS comments, plus a read-only desk.

- Round-4 cure: verdict discharge fails closed (unnamed reviewer, unknown builder, state label, label case, look-alike seat claims). Seat tags fold to one chip per seat. Summary shows verdict count and latest; blocked pulls and Blocked-column cards are labelled as two counts. Alert list follows the cards on screen; main health aggregates the latest run per workflow; the story rollup is labelled whole-board. Desk counts work items (subtasks plus extra, status-only, and bug cards), never story containers. STATUS precedence routes through one helper.
- Desk lists follow the cards on screen. "Merged today" is the local calendar day. Capped lists say "+n more" and a test guards the count. A story number does not mint a second card.
- Cache key is `meridian-kanban-live:v11`. Kanban units 187 pass, desk tests wired into the regression wave. The ledger file is untouched; the ledger card stays a separate board PR.
- Title prefix stays as the owner asked.
- Review cure: one seat-shape rule for builder labels, title prefixes, and verdict claimants; punctuation fragments and quoted, fenced, inline, or indented claims never mint a reviewer or a STATUS report. Author trust is named as such, never seat verification. Comments paginate to the newest 200 when page 1 is full; runs read the newest 30; cache rows re-validate invariants. Head matching needs seven hex on both sides. Claim text contrast and wrapped filter shape fixed. Cap constants pinned by tests.
