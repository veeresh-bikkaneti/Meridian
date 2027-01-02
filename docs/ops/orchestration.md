Read once, only if starting helpers. Adds to reference §I–§N; AGENTS.md wins.

## 1. Roles

- **Lead** (strongest affordable): splits work, briefs helpers, runs gates, integrates, reports; never writes the bulk.
- **Worker** (cheaper capable): builds, writes, searches, tests; never self-reviews, merges or pushes outside its branch.
- **Reviewer** (cheaper capable, clean context): ACCEPT or REJECT against written pass/fail lines; never rewrites.
- Council: reference §M.

## 2. Size the effort

Tiers: reference §K. Use fewer, larger subtasks.

- Default **1 worker**, then gate, then 1 reviewer; **2** only for independent files.
- Risky work (security, privacy, data, `src/game/data/`): Tier 2 council.
- No helpers if one call suffices.

## 3. Briefs

Reference §J's 9 fields, `path:line` pointers (no pasted files), exact verify command.

## 4. Token rules

- Shared cap: reference §L. Only the owner raises it; stop at the cap.
- Lead sums usage. At 80%, stop spawning and ask the owner.
- Overrun: smaller brief next time, never a bigger cap.
- Helpers return ≤150 words, paths, SHA; no pasted files/logs.
- Pay for facts once: reviewers get only diff, gate output and spec section.
- **Top-tier advisor:** optional; ≤3 calls per task, one each for plan lock, circuit breaker and final review.
- Escalate a worker one tier only after the same gate fails twice.
- **Circuit breaker:** only if the same gate fails twice or the same tool error happens 3 times. Existing stops win; otherwise the top-tier advisor once chooses: A postpone optional work, B escalate (as above), C move budget within cap, D stop and report. Further triggers: stop and report.
- **Design forks:** the architect decides only reversible technical design and records it. Owner only: merges, scope, child safety and privacy, content facts policy, budget, deleting or rewriting history, and reference §B.

## 5. Gates before review

Before review: pass section 9 gates, `npm run lint:subjects` and `npm run check:provenance`. Test narrowly per reference §L.

## 6. Review rounds

At most 2; second REJECT: stop, ask owner (reference §N debate cap).

## 7. Quality floor

Never weaken checks or assertions. Lead reruns gates before done.

## 8. Report

Per tier: tokens (estimate if unmetered), verdict. Save and resume counters in the run report: gate failures, tool errors, advisor calls, breaker triggers.
