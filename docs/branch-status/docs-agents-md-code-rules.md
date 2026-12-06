# docs/agents-md-code-rules — branch status

## Done
- `AGENTS.md` rewritten as the single source of code rules: 388 → 111 lines (cap 120).
- Detail that no longer fits moved to `docs/ops/agents-reference.md` as new sections §K–§Q (tiers, token economy, council seats, loop, knowledge graph, full quality-gate list, local wiki rules); nothing deleted.
- `CLAUDE.md` and `.cursor/rules/meridian.mdc` added as short pointers to `AGENTS.md` (no rules duplicated).
- Base re-measured before building: `origin/main` moved from `6afb614e` to `eaed35e9` after the draft was prepared; the `AGENTS.md` and reference blobs are identical on both, so the draft applies unchanged.

## Keep/move list (every old AGENTS.md heading)
- Title + cold start → stays, compressed.
- §1 Authority → stays compressed; detail already in reference §A/§B.
- §2 Safeguards → stays compressed; detail already in reference §C/§D.
- §3 Tiers → reference §K. §4 Token economy → §L. §5 Council seats → §M. §6 Loop → §N. §7 Knowledge graph → §O.
- §8 Constitution → stays (5 rules). §9 Quality gates → enforcer table + pre-push check in AGENTS.md; full list → reference §P.
- §10 Game invariants, §11 Card rules → stay, tight. §12 Working conventions → stays short; enforced-rules table → the rule → enforcer table.
- §13 Local wiki → reference §Q.

## Gates
- Filled in after the gate run on this branch (see the PR body for the pasted tails).

## Next step
- Draft PR review by the owner. Workers Builds does not run on PR heads.

## Open questions
- None.
