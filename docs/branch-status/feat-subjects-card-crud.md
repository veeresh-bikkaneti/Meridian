# Subjects card CRUD — status

Branch `feat/subjects-card-crud`, based on main `5f2155d90dceeb11ae9e00b22da199cc31bd42b2` (re-measured after fetch, 2026-12-09; main had not moved).
Work issue: #695 (Slice 3 of the Why Learn progress/resume programme).

## Goal

- Picker cards (band-scoped): progress cards show "N of M solved" and a
  Resume row naming the first unsolved case (K from `firstUnsolvedIndex`,
  never the solved count; "of M" drops under 560px); a Start over pill in
  an in-flow action row replaces the overlay Reset pill, behind a scoped
  confirm, clearing only this band's progress for this subject.
  Untouched cards show "Open case" and nothing else.
- In a case: the header carries "Save and exit" (leaves to the picker,
  progress kept) and "Start over" (confirm, band-scoped clear, re-deal
  from Case 1 in place). "End game" no longer renders on subjects case
  screens; the GeoDetective "Resume your case" offer no longer renders
  on any subjects screen.
- Global Start over: `ResetHistoryControl` moves from the block above
  the footer to beside `AgeBandControl` in the hero card, styled as a
  pill. The bottom block is removed (relocated, not duplicated).

## Done

- `subject-progress.ts`: `bandProgress` (band solved count + Resume case
  from `firstUnsolvedIndex`; all-solved wraps to Case 1) and
  `clearBandSubjectProgress` (removes only the band's ids; other bands
  and subjects byte-identical; one change event per proven clear).
- `BandStartOverControl`: the shared scoped confirm dialog (picker card
  and case header), following the global reset's dialog pattern.
- Picker: card frame is the list item (open button and Start over row
  are siblings, never nested); progress line + Resume row on progress
  cards only; global Start over pill beside the band control; bottom
  block removed; header carries Home alone.
- Case: header exit slot carries Save and exit + Start over; End game
  and detective resume props removed; `frame-sessions` subjects branch
  no longer passes them.
- `ResetHistoryControl` gains an opt-in pill dress (home surfaces keep
  the text-link opener byte-identical).

## Tests

- Unit: new band suite (negative byte-identical pin, label derivation
  incl. the middle-unsolved case and the all-solved wrap). Plant proof:
  dropping the band filter made the negative pin FAIL (33 pass / 1 fail);
  restored, 34/34 pass in `subject-progress.test.ts`.
- Full unit suite: src 3,784/3,784 pass; scripts 1,332 pass, 11 skipped,
  0 fail.
- E2E (hermetic, workers=1, e2e lock): new `subject-card-crud` spec
  5/5 (both bands + 390px label); `subject-progress-resume` 3/3;
  `subjects-picker` 6/6; `subject-case-navigation` 3/4 — the remaining
  test's functional assertions pass but its console-error watch trips
  on `ERR_TUNNEL_CONNECTION_FAILED` resource loads in the GeoDetective
  flow; the same test fails identically on unmodified main in this
  environment (pre-existing, not this slice).

## Gates

- typecheck PASS · lint:arch PASS · lint:nav PASS · lint:subjects PASS
  (KNOWN warnings only) · check:provenance PASS
- check:entry-size PASS: 322,596 B gzip vs cap 323,865 B; main baseline
  322,650 B → Δ −54 B.
- lint-cards: no such script in package.json; it runs inside
  `build:pages`' prebuild, which passed.

## Pending

- Draft PR review (builder never reviews, marks ready, or merges).
