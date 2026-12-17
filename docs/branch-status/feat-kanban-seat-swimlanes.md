# feat/kanban-seat-swimlanes

Seat swimlanes from trusted STATUS comments, plus a read-only desk.

- Round-2 cure: reporting author on the card, scan caps, look-alike seats folded, cross-reference wrap, seat name in the column heading, board tab stop removed, chip links at 44px, a stray brace no longer swallows the next STATUS block.
- Desk: draft pulls with a review verdict sit in In review. Cards show owner, reviewer, draft, CI, updated, and a blocker line. Filters are seat and state. Widgets above the lanes use the same cards.
- Workflow runs are one extra GitHub call. A failure leaves the board up and says workflow status is unavailable.
- Ledger card is not in this head. kanban.json stays untouched.
