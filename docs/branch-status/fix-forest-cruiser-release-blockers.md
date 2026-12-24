# fix/forest-cruiser-release-blockers

Fixes the five open review threads on merged PR #715. The subject
stays dark (`released: false`). Every record stays `UNVERIFIED`.
This is not a release flip.

## Done

- Choice positions: 6 of 26 multiple-choice corrects sit first
  (was 13). Slots in use: A 6, B 8, C 7, D 5. Four-choice items
  cover A through D. The validator rejects an all-same set and a
  set where half or more of the corrects are first.
- Clinometer drawing: the 45° sight line ends on the tree top.
  Rise equals run (120 SVG units). The line is only that long,
  so it no longer leaves the frame instead of hitting the tree.
- Percent-slope prompts say the stand is on level ground. The
  eye-height add in `heightFromPercent` is documented as holding
  only in that case.
- Angle misses never reveal the height. The second distinct
  wrong height on the same round does. The clinometer stage
  plays the follow-up itself (40 ft, 45°, eye 5 ft, 45 ft)
  before `onCorrect`. The shell does not ask it again.
- Board-feet prompts say the diameter is inside the bark.
  SOURCES notes that 0.904762 gives about 97.7 and the
  corroborating page's 0.905 gives 97.7309. Both round to 98.
  The factor is unchanged.

## Not in this branch

- The cross-subject import thread. PR #953 already fixed it.
- Clearing `UNVERIFIED`, or flipping `released`.

## Checks

After the rock cure: Forest Cruiser records, answers, scenes,
dark, and clinometer-data tests, plus `kanban-data.test.ts`.
122 passed, 0 failed. Full `npm test` was not run.

