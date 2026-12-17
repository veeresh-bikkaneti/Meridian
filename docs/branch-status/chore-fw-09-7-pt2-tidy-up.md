# chore/fw-09-7-pt2-tidy-up — FW-09.7 PT-2 tidy-up

Story FW-09.7, kanban card FW-09.7 (prod-live.pt2-tidy-up).
Base: main `5d0c9647`. No player-visible change.

## What changed

- One shared `assertNoFitNote` in `src/subjects/kit/validate-helpers.ts`;
  the five subject validators (chemistry, physics, math, mental-math,
  general-knowledge) call it instead of each carrying its own copy of
  the `Fit:` lead check. Same error message.
- `src/components/ui/section-back-link.test.ts`: the source-text pins
  are replaced by tests that render each screen (GeoDetective, Cold
  Trail including its fail-closed header, /flags, the subject picker,
  the puzzle screen) and check the header back link a player sees,
  Cold Trail's End game, and the shared end screen on /flags.
- New `src/subjects/shared/subject-case-end-screen.test.ts`: plays a
  two-puzzle band to the end and checks the shared end screen
  (result, Play again, Back to subjects) instead of puzzle 1.
- Board card FW-09.7 and its /board row link this PR, In progress
  while it is open.
- One-line correction to the PT-2 branch-status merged note.

## Open

- Fresh review waits for the review pack; this branch stops at a
  draft PR with one [build] comment.
