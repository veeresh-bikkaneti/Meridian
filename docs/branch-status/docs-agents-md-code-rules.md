# docs/agents-md-code-rules — branch status

## Done
- `AGENTS.md` rewritten as the single source of code rules: 388 → 111 lines (cap 120).
- Detail that no longer fits moved to `docs/ops/agents-reference.md` as new sections §K–§Q (tiers, token economy, council seats, loop, knowledge graph, full quality-gate list, local wiki rules); nothing deleted.
- Two pointer files added (one at the repo root, one in the editor rules folder), each a short pointer to `AGENTS.md` with no rules duplicated.
- Base re-measured before building: `origin/main` moved from `6afb614e` to `eaed35e9` after the draft was prepared; the `AGENTS.md` and reference blobs are identical on both, so the draft applies unchanged.

## Keep/move list (every old AGENTS.md heading)
- Title + cold start → stays, compressed.
- §1 Authority → stays compressed; detail already in reference §A/§B.
- §2 Safeguards → stays compressed; detail already in reference §C/§D.
- §3 Tiers → reference §K. §4 Token economy → §L. §5 Council seats → §M. §6 Loop → §N. §7 Knowledge graph → §O.
- §8 Constitution → stays (5 rules). §9 Quality gates → enforcer table + pre-push check in AGENTS.md; full list → reference §P.
- §10 Game invariants, §11 Card rules → stay, tight. §12 Working conventions → stays short; enforced-rules table → the rule → enforcer table.
- §13 Local wiki → reference §Q.

## Gates (run on this branch, base `eaed35e9`)
- `npm run typecheck` — clean.
- `npm test` — 3,731 pass, 0 fail.
- `npm run lint:arch`, `npm run lint:nav` — clean, max-warnings 0.
- `npm run check:syntax` — no post-Safari-15 syntax in dist/client.
- `npm run check:entry-size` — entry JS gzip 322,348 B, limit 323,865 B (docs only; `src/` untouched).
- `npm run check:seam-bundle` — PASS. `node scripts/check-test-seams.mjs` — PASS.
- `node scripts/check-game-app-size.mjs` — PASS unchanged (1,047 lines at the 1,047 ceiling).
- `wc -l AGENTS.md` — 111 ≤ 120. Diff vs `origin/main`: no `src/` paths, no baseline/LIMITS/cap files, no kanban file.
- `npm run check:provenance` — first run flagged the pointer file's name in this status file; wording fixed, re-run PASS.

## Owner review fixes (head `e4a40261`, review 2026-12-06)
- Required fix: home-grid enforcer path corrected to `tests/e2e/home-layout.desktop.spec.ts` (the old path does not exist in the repo).
- Nits: §B pointer added to the opening list; card rule 5 restores the no-generative-fill ban on place data; duplicate commit-identity row dropped; home-control row restores the end-of-flow / non-header exception.
- `wc -l AGENTS.md` — 110 ≤ 120. Diff vs `origin/main`: no `src/` paths, no baseline/LIMITS/cap files, no kanban file.
- `npm run check:provenance` — PASS (re-run after the fix commit).

## Owner review fixes (head `714b4d22`, review 2026-12-06)
- Required fix: stale section-number citations retargeted in `docs/ops/orchestration.md` (sections 4–6 → §L–§N, 5 → §M, 3 → §K, 4 → §L) and `docs/ops/project-audit-checklist.md` (5 → §M, 10 and 11 → "Game invariants and card content rules" heading, 4 / Testing on a budget → §L).
- Nits: merged-branch auto-delete / leftover-branch report now points at reference §H; Constitution closer "If a task cannot be done within these rules, stop and ask" restored; enforcer table names `src/routes/-game-app/no-composer-import.test.ts`; `docs/knowledge/graph.json` pointer left for the integrator at merge (integrator-only file).
- `wc -l AGENTS.md` — 112 ≤ 120. Diff vs `origin/main`: no `src/` paths, no baseline/LIMITS/cap files, no kanban file.
- `npm run check:provenance` — PASS (re-run after the fix commit).

## Next step
- Draft PR review by the owner. Workers Builds does not run on PR heads.

## Open questions
- None.
