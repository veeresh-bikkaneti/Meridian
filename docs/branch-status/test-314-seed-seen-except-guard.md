# Branch status — test/314-seed-seen-except-guard

Issue #314 follow-up: the seedSeenExcept guard (shipped in #598) no longer
allowlists out-of-pool forced ids. Base: main `7f3ad527` (#659).

## Done

- `scripts/check-seed-seen-except.mjs`: `KNOWN_MISSING` deleted (export,
  staleness check, and the documented-missing pass-through). A forced id
  outside its band's dealing pool is now always a failure naming spec,
  line, and id. `KNOWN_DYNAMIC_SITES` unchanged.
- `scripts/check-seed-seen-except.test.mjs`: census pinned (29 call sites,
  19 distinct forced ids, 12 specs, re-measured on `7f3ad527`); test (a)
  now pins that the live tree's only failures are the two japan/easy
  findings below; the two allowlist-pinning tests (KNOWN_MISSING census,
  KNOWN_MISSING staleness) are dropped; planted-failure proofs (b),
  (b shape C), (c) unlisted dynamic, (c) vanished dynamic all pass.
- Plants verified: P1 (question-labels gn-0000001) and P2
  (question-card-header gn-0000002) fail by spec + id in in-memory tree
  copies; P3 (live CLI) exits 1 naming both Japan seeds.
- `seedDeterministicDeal` audit re-verified on this base: defined only in
  reveal-pin-compare.desktop.spec.ts, called at its three globe tests;
  the another-country test reads the truth's country from the served
  question and retries, the hit and ocean tests are deal-independent.
  Conclusion unchanged; no product change.

## Blocked — owner ruling required

The tightened guard fails on the live tree, by design:

- `tests/e2e/admin1-narrow.desktop.spec.ts:106` — Osaka `gn-1853909`,
  band `country/japan/easy`, rung storied, pool 29.
- `tests/e2e/admin1-narrow.desktop.spec.ts:114` — Tokyo `gn-1850147`,
  same band/rung/pool.

Both are tier-1 with no `history` hook, so they sit outside the storied
rung. No ruling exists yet on retarget, drop, or enrich for these two
seeds, so this branch stays local and unpushed: a red PR is not opened,
the seeds are not silently retargeted, and no allowlist replaces
`KNOWN_MISSING`.

## Next

- Owner ruling naming the retarget, drop, or enrich path for the two
  Japan seeds. That ruling unlocks editing
  `tests/e2e/admin1-narrow.desktop.spec.ts` and opening the draft PR.

## Ruled out

- Growing `KNOWN_DYNAMIC_SITES` or any new allowlist to hide a fixed id.
- Editing dataset/starters so Osaka or Tokyo gain a `history` hook in
  this lane (that is the enrich path, which needs its own ruling).

## Graph

- No new nodes or edges. The guard and its test already exist as files;
  this branch changes behaviour of an existing checker only.
