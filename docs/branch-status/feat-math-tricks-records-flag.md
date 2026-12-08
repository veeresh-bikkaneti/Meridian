# Math tricks Slice 1 — records + `mathTricks` flag, dark

- **Branch:** `feat/math-tricks-records-flag`
- **Base:** `main` @ `c5a1b2d7dcbe9c5449c8bcd0198ae69c8e0c0915` (#678)
- **PR:** draft (this branch) — records + flag only; hard stop at draft.
- **Goal:** The 9 mental-math trick cases (percent cross-out, Ticket
  Method) exist in production code as validated math records behind
  the new `mathTricks` flag (default off). Flag off, a player's math
  subject is byte-identical to main: the same 53 items, same deal
  order, trick answers unreachable.

## Done

- **Flag.** `mathTricks` added to the `FlagName` union +
  `FLAG_DEFAULTS` (false) in `src/lib/flags.ts`, and as
  `"mathTricks": false` in `public/flags.json` — the existing
  pattern exactly (ships dark; the flip is a separate owner-gated
  flags.json redeploy).
- **Records.** `src/subjects/math/tricks.ts`: the 9 cases as
  `SubjectItem` records (3 per band), same shape and same validator
  as the shipped 53 — `validate.ts` now runs them at prebuild next
  to MATH_RECORDS. Each record carries the case's anchor round as
  its answer and the designed second round as its follow-up.
- **Filtering.** Record-level, inside math: the case config reads
  the composed lookups from `tricks.ts`. Flag off →
  `itemsForGroup`'s own array and shipped answers only; flag on →
  each band gains its 3 trick cases appended after the shipped
  order (wave order is never reshuffled), trick answers live.
  `MATH_RECORDS`, `mathUnits()` and `MATH_ANSWERS` are untouched,
  so the frozen-fixture test stands.
- **Case 1 two-zero round.** The follow-up of
  `math-number:tricks:ten-percent-treasure` is 10% of 200 — the
  shells card holds two zeros — so the prototype's
  both-zeros-one-card dialogue trigger has data that can fire
  (playback itself is Slice 3).
- **Standards posture.** Percent cases carry their codes
  (6.RP.A.3c ×3, 7.RP.A.3 ×1); the Ticket Method records and the
  two adult extensions carry `"UNVERIFIED"` (no named standard
  exists — none invented). Provenance `"UNVERIFIED"` for all 9.
- **Docs.** `docs/scaling/math-spec.md` gains a "Math tricks
  records" section (beginner-readable: what the flag does, the
  two-round limit, the two-zero round, the standards posture);
  `docs/feature-flags.md` catalog gains the `mathTricks` row.
- **Tests.** `src/subjects/math/tricks.test.ts` (7 tests): records
  validate alone and combined with the 53; 3 per band in pack
  order; every numeric answer recomputed from its rule (integer-
  first forms — floats lie: (7/100)*400 ≠ 28 exactly); the Case 1
  two-zero round; the standards posture; flag off = main's set,
  deep-equal per band; flag on (via the loadFlags test seam) =
  +3 per band appended, shipped prefix untouched.

## Gates (this branch)

- Targeted unit tests: tricks + records + math + flags suites —
  77/77 pass. `validate.ts` prints "math records: 53 valid" and
  "math trick records: 9 valid".
- `npm run typecheck` — clean. `npm run lint:arch` — clean.
- `npm run check:provenance` — pass (see PR).
- Entry size (`build:pages` + `check-entry-size`): before
  322,394 B gzip on the pristine base; after — see PR body.
  The trick records ride the lazy math chunk (the case config
  loads on row tap), never the entry set.

## Named schema gap (not worked around)

A trick case is a multi-round drag sequence; `AnswerEntry` holds
one question + one follow-up, and no record field holds rounds 3+,
gesture/drag data, or per-misconception dialogue triggers. The
records therefore carry rounds 1–2 only. The full round lists, drag
descriptions and dialogue trigger data land with Slice 2's
trick-stage description types, as data beside these records — no
parallel answer system was invented here.

## Pending (later slices, each its own PR)

- **Slice 2:** the shared drag stage (layer-4 component family +
  layer-1 description types + one new SubjectCaseConfig hook +
  constructed-answer path) with Case 6 as the pilot.
- **Slice 3:** the dialogue system for Case 6 — misconception
  trigger data, the Teacher/Student clips re-rendered to house
  spec + manifest, the two-voice bubble. (Open owner questions
  ride here: production voice identity; the lose-path ruling for
  trick items vs the 2026-11-19 rule.)
- **Slice 4+:** the remaining cases as data, 2–3 per PR; picker
  progress counts trick solves while the flag is on (module
  `units` stays the shipped 53 in Slice 1 — the picker denominator
  does not yet see trick items).
- **Flag flip:** owner-gated `flags.json` redeploy, after the set
  he wants live is in.
