# Branch status — test/314-seed-seen-except-guard

Issue #314 follow-up: the seedSeenExcept guard (shipped in #598) no longer
allowlists out-of-pool forced ids, and the two japan/easy seeds it caught
are retargeted into the pool. Base: main `7f3ad527` (#659).

## Done

- `scripts/check-seed-seen-except.mjs`: `KNOWN_MISSING` deleted (export,
  staleness check, and the documented-missing pass-through). A forced id
  outside its band's dealing pool is now always a failure naming spec,
  line, and id. `KNOWN_DYNAMIC_SITES` unchanged.
- `scripts/check-seed-seen-except.test.mjs`: census pinned (29 call sites,
  19 distinct forced ids, 12 specs, re-measured on `7f3ad527`); the two
  allowlist-pinning tests (KNOWN_MISSING census, KNOWN_MISSING
  staleness) are dropped; planted-failure proofs (b), (b shape C),
  (c) unlisted dynamic, (c) vanished dynamic all pass; test (a) is back
  to asserting a clean live tree.
- Owner ruling (2026-12-04, this issue's chat): retarget the two Japan
  seeds. `tests/e2e/admin1-narrow.desktop.spec.ts` now forces Nagasaki
  `gn-1856177` (pin) and Kyoto `gn-1857910` (truth) — both in the
  country/japan/easy storied pool (29), different prefectures, 598 km
  apart, both name-equals-prefecture capitals like the Osaka/Tokyo pair
  they replace. No deck or content changes; no new allowlist.
- Same spec, assertion repair found by the mandated run: the
  pin-compare line now renders as a `<dl>` ledger, so both country
  tests assert the two `<dd>` halves (the reveal-pin-compare idiom);
  France expectations spell the display zero-width spaces after
  hyphens as `\u200B` (place-name.tsx). Pre-existing drift — the spec
  is not in the routine CI e2e list; the Japan half of the repair rides
  the retarget, the France half is the same one-line-format fix.
- Narrow e2e, this file only (hermetic, flock, --workers=1):
  2 passed — France (52.9s) and Japan Nagasaki/Kyoto (44.9s).
- Plants verified: P1 (question-labels gn-0000001) and P2
  (question-card-header gn-0000002) fail by spec + id in in-memory tree
  copies; P3 (live CLI) exits 0 on the final tree.
- `seedDeterministicDeal` audit re-verified on this base: defined only
  in reveal-pin-compare.desktop.spec.ts, called at its three globe
  tests; the another-country test reads the truth's country from the
  served question and retries, the hit and ocean tests are
  deal-independent. Conclusion unchanged; no product change.

## Next

- Clean-context review of the draft PR (separate chat, per the pack).
- Owner merge word on the reviewed head.

## Ruled out

- Growing `KNOWN_DYNAMIC_SITES` or any new allowlist to hide a fixed id.
- Editing dataset/starters so Osaka or Tokyo gain a `history` hook
  (the enrich path — not the ruling given).

## Graph

- No new nodes or edges. The guard and its test already exist as files;
  this branch changes behaviour of an existing checker and retargets
  one spec's seeds.
