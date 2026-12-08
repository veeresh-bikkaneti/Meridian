# Issue #300 — renew public/.well-known/security.txt

- **Branch:** `chore/300-security-txt-renewal`
- **Base:** `main` @ `c5a1b2d7dcbe9c5449c8bcd0198ae69c8e0c0915`
- **Goal:** Renew the `Expires` field in `public/.well-known/security.txt`
  before it lapses, per issue #300 (successor to #224, filed at PR #299).

## Done

- `Expires: 2027-11-01T00:00:00.000Z` → `Expires: 2027-12-01T00:00:00.000Z`
  (about 358 days out from 2026-12-08 — inside the pinning test's
  366-day ceiling). No other line changed.
- Contact channels re-checked against the pinning test and the file's own
  comments: the `/contact` page and the GitHub private vulnerability
  reporting URL are unchanged and still the pinned values.
- `node --test scripts/static-wellknown.test.mjs` passes on the base
  (7/7) and on this branch.

## Open

- Reviewer pass, then the owner's merge word. Draft only; the builder
  never merges or marks ready.
- When this lands, file a successor tracker issue for the 2027-12-01
  expiry (the established pattern: #224 → #299 → #300).
