# BRANCH STATUS — feat/case-header-three-controls

**Branch:** `feat/case-header-three-controls` · **Base:** `origin/main` `f5019eef` (fetched and verified before branching)
**Task:** Build the approved three-button Why Learn case header. Spec: the
spec canvas (`~/workspace/case-header-canvas/canvas.html`, owner ruling
2026-12-09, mock 👍-approved after the containment re-stage). This branch
supersedes PR #700 (Variant B — the back control absorbing "Save and exit"),
which the same ruling replaced; #700 is closed as superseded by this PR.

## What ships

- `src/subjects/shared/SubjectCase.tsx` — the case header now carries all
  three controls: "← All subjects" in SiteHeader's reserved back slot
  (nav-link dialect, `data-testid="case-back-to-subjects"`, same
  `onSaveAndExit` handler — the picker, progress kept, no confirm),
  "Save and exit" and the band-scoped "Start over" in the exit slot,
  unchanged. Both SiteHeader renders (case shell + empty-band shell)
  pass the back control, so all six subjects gain it at once.
- `src/styles.css` — below 768px, scoped to `.subject-case-screen`, the
  `.site-header` bar itself wraps as one flex container (the inner row
  dissolves via `display: contents`): row 1 = lockup + back control,
  row 2 = the exit pair right-aligned, the bar's background and bottom
  border enclosing both rows. At 768px and above: one row, as shipped.
- `src/components/ui/site-header.tsx` — the exit slot's doc comment is
  reconciled with shipped practice (canvas conflict F4): exactly one
  control in the cluster leaves the screen; an in-place companion
  (Start over) may ride beside it. Comment only, no behaviour change.
- Tests: `case-navigation.test.ts` gains a both-shells back-control pin;
  `subject-progress.test.ts` gains the back-control presence pin; the
  `subject-case-navigation` e2e gains a test that the back control is
  labelled "All subjects" and lands on the picker.

## Notes

- Canvas conflict F2 stands as the owner's recorded exception: "← All
  subjects" and "Save and exit" are one action under two labels
  (wayfinding vs the exit word). No behaviour difference is invented.
- PR #701 (scroll reset on sub-screen swaps) is independent and may
  land before or after this branch; resting geometry here is verified
  at scroll 0, and the final clearance re-verifies once both are on
  main.
- The two desktop specs the #700 builder updated (`subject-card-crud`,
  `subject-progress-dashboard`) need no change here: they click
  `save-and-exit-button`, which this branch keeps.
