# fix/338-crash-kv-retention — status

## Done
- Verified on base `7f3ad527` that council fix T4 already landed: `writeBucket`
  writes `tel:counts:*` hour buckets with
  `expirationTtl: COUNT_BUCKET_TTL_SECONDS` (90 days), and the T4 ingest spy
  already asserts the TTL on the puts it observes.
- Added one test, "T4 pin: every production kv.put site in index.ts passes
  expirationTtl (#338)", to `workers/crash-report/src/index.test.ts`. It
  slices every `kv.put(...)` call out of `index.ts` (paren-matched), excludes
  the single `boundedKv` passthrough (it forwards caller options; it is not a
  write site), and asserts each of the five production sites passes its own
  TTL constant:
  - `recordDelivery` (`ops:delivery:last`) — `OPS_RECORD_TTL_SECONDS` (7 d)
  - `writeBucket` (`tel:counts:*`) — `COUNT_BUCKET_TTL_SECONDS` (90 d)
  - health probe (`ops:health:probe`) — `KV_MIN_TTL_SECONDS` (60 s)
  - health record (`ops:health:last`) — `OPS_RECORD_TTL_SECONDS` (7 d)
  - health incident (`ops:health:incident`) — `HEALTH_INCIDENT_TTL_SECONDS` (30 d)
  It also asserts `COUNT_BUCKET_TTL_SECONDS === 90 * 24 * 3600`. The health
  writes run on the scheduled path, which the older ingest spy never drove;
  that gap is what this pin closes.
- Planted failures, each FAIL then PASS after revert: P1 (TTL dropped in
  `writeBucket` only), P2 (TTL dropped on the health-probe put only — the old
  T4 test stayed green, the new pin failed), P3 (constant changed to 32 days).

## Not done / ruled out
- No TTL value changed. No historical-key listing, re-put, or deletion:
  keys written before T4 keep no TTL, and nothing here deletes them.
- No change to `index.ts`, the README, or `wrangler.toml`.

## Open questions (owner)
- Issue #338 suggested a 32-day TTL; the repo documents 90 days as the T4
  proposal default (README Retention bullet, council T4). This branch keeps
  90. Rule in the PR if it should be 32 instead.
- Pre-T4 keys still carry no TTL. Deleting or re-putting them would drop ops
  history and needs its own ruling.

## Next step
- Reviewer pass on the draft PR, then the owner's merge word.
