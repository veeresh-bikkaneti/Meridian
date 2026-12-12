# Mental Math Spec — tricks to do math fast

> **Mission (owner, 2026-12-09):** mental math is its own Why Learn
> card — Mental Math and Math Olympiad combined, "since we are
> teaching tricks to do math fast". The card is built to grow: new
> trick families and olympiad sets arrive as records, never as new
> wiring.

## Header

| Field | Value |
|---|---|
| Topic | Mental Math — the mental-math tricks cluster (percent cross-out, Ticket Method) as its own subject, seeded with the owner's puzzle pack; the trick puzzles stay here |
| Status | **DARK.** The module ships `released: false` (the house switch); the picker plan already carries the row, so the card reads "Coming soon". The flip is a one-line change on the owner's word. The Ticket to Twelve drag stage, its Teacher/Student dialogue and the card's riddle line landed dark on `feat/mental-math-drag-stage` (owner-approved mockup, 2026-12-10); the card's own still and the flip-time scene ruling are still owed. |
| Branch | `feat/math-tricks-records-flag` (PR #679, reworked from records-inside-math to this subject shape on the owner's 2026-12-09 ruling) |
| Contract | I1 subject module, I2 unit items (`docs/scaling/contracts.md`) |
| Item counts | 9 trick puzzles (7-10: 3, 10-18: 4, 18+: 2): the owner's sort ruling of 2026-12-10 moved the 3 percent-concept puzzles to Math, and three owner-approved replacement speed tricks (2026-12-11) refilled 10-18 |
| Data | `src/subjects/mental-math/items.ts` (records), `answers.ts` (projection), `validate.ts` (prebuild gate), `records.test.ts`, `replacement-tricks.ts` (full rounds, gesture specs, misconceptions, dialogue for the replacement tricks; checker `scripts/check-mental-math-tricks.mjs`) |

## What a beginner needs to know

- **A trick puzzle is a game whose move is the trick's gesture** —
  crossing out zeros, dragging chips into ticket boxes, walking a
  decimal point. Once released, the puzzles play as ordinary text
  questions (anchor round, then the follow-up round) until their
  drag stages land.
- **Percent concept lives in Math, dark.** Find the Whole and Up
  Down Not Home (10-18) and Chains and Undoings (18+) moved to
  `src/subjects/math/items.ts` on the owner's sort ruling of
  2026-12-10, re-namespaced `math-number:fractions:*`. Math is
  released and these three are not educator-verified, so each
  record carries `released: false` — the subject switch at puzzle
  size — and `mathUnits()` holds them out of every player surface
  (picker counts, dashboard, progress, the deal, the answer
  lookup, the scene-coverage walk). Their flip deletes the three
  `released: false` lines after educator review, on the owner's
  word; the scene gate counts them from that moment, so scenes
  are owed before the flip lands. No dialogue data or clips
  travelled with them.
- **Each record carries two rounds, not the whole puzzle.** A record's
  answer is one question plus one follow-up — that is all the shared
  answer shape can hold. A trick case has more rounds, plus gesture
  data and per-misconception dialogue triggers; those land as data
  beside the records with the trick-stage description types. This is
  a named schema gap, not a silent truncation.
- **Case 1's follow-up is the two-zero round on purpose** (10% of
  200: the shells card holds two zeros). The prototype's
  "both zeros on one card" dialogue could never fire because no
  round put two zeros on one card; the data is recorded now so the
  trigger can fire when dialogue playback lands.
- **Standards follow the registry model** — a real code or the
  literal `"UNVERIFIED"`, never an invented one. The percent-trick
  puzzles that teach the percent standard carry it (6.RP.A.3c); the
  moved percent-concept puzzles kept theirs in Math (6.RP.A.3c,
  7.RP.A.3, and `"UNVERIFIED"` for the adult extension). The Ticket
  Method is a technique, not a standard, so its records carry
  `"UNVERIFIED"`; educator review runs after release, as with the
  shipped subjects. All 9 records' provenance is `"UNVERIFIED"`.
- **Replacement speed tricks (2026-12-11, dark).** Split the
  Eleven (x11 split-and-add), Halve It, Ten It (x5 halve-and-ten,
  x25 quarter-and-hundred) and Ends in Five (squares ending in 5)
  refill 10-18 as records plus full data in
  `replacement-tricks.ts`: three rounds each (question in plain
  words first), gesture specs for the later drag-stage lane,
  misconception-mapped wrong choices, and number-free
  Teacher/Student dialogue with static clips. Techniques, not
  standards: `"UNVERIFIED"` with educator-queue entries. Public-
  domain arithmetic methods; no competition text copied.
- **Growth is data.** A new puzzle is a new record in `items.ts`
  (families are id namespaces: `mental-math:<family>:<slug>`),
  checked by the subject's validator and `lint:subjects`. Counts,
  Resume, the dashboard row and band filtering all derive from the
  records — no registry, picker or store edit per case. Each new
  family first lands on the curriculum research branch as a dated
  addendum (standards, misconception catalogue, educator queue);
  production records cite it.
- **The card art is a placeholder.** The picker still stands on
  math's bridge still (`SUBJECT_CARD_STILLS`); Mental Math's own
  still/film is owed before the release flip.

## Later slices (each its own PR)

- The drag stage infrastructure (`stage` hook in the subjects kit,
  slotted by the shared case shell) with Ticket to Twelve as the
  first staged puzzle, plus its Teacher/Student dialogue beat and
  the picker card's rotating riddle line — landed dark
  (`feat/mental-math-drag-stage`). Remaining puzzles get stages as
  data + parts, 2–3 per PR.
- Replacement puzzles for the thinned 10-18 and 18+ bands, and the
  educator review + scene + flip lane for the three dark Math
  percent puzzles — later lanes, on the owner's word.
- The card's own still/film, then the release flip on the owner's
  word.
