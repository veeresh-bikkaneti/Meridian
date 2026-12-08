# fix/subjects-progress-resume — branch status

**Task:** Slice 1 of the Why Learn progress/resume programme — "Progress remembered" (issue #689). Owner report, 2026-12-08: solving a subject case persists to the progress store, but the case never reads the store back, so re-entering a subject re-deals the solved question. Built on `origin/main` `ab41edad`. Draft PR only — the owner merges.

**Scope:**
- `src/subjects/shared/subject-progress.ts` (the store's owner module) gains two pure helpers over plain arrays: `firstUnsolvedIndex(itemIds, solvedIds)` — the first item id not in the solved list, 0 when all are solved or the list is empty; and `nextUnsolvedIndex(itemIds, solvedIds, current)` — scanning forward from `current + 1` with wrap, the first unsolved index, falling back to the plain `(current + 1) % length` cycle when every item is solved (full replay).
- `src/subjects/shared/SubjectCase.tsx`: the case index now initialises from `firstUnsolvedIndex` over a `readSubjectProgress()` read for this `subjectId`, and `nextCase` computes `nextUnsolvedIndex` from a fresh store read. Nothing else in the flow changes: phases, the lose path, the celebration, the detective host props, the "Case N of M" pill (still the deck position), and recording semantics (a correct main-phase answer records the solve, unchanged). The header comment records the progress-aware dealing.
- Tests: `subject-progress.test.ts` gains helper cases (empty progress, some solved, all-solved wrap for both helpers, next skipping a solved run from a middle index, band isolation by distinct id sets) plus a source pin for the progress-aware dealing; the existing record pin is updated for the widened import. New Playwright spec `tests/e2e/subject-progress-resume.desktop.spec.ts`: (a) the owner's 6 steps — solve Math Q1 at ages 7-10, leave via the end-of-flow Home, re-enter, assert a different item is dealt and the pill reads "Case 2 of 22"; (b) a store seeded with the first Math 7-10 item solved deals the second item on first entry; (c) a store seeded with all 22 Math 7-10 ids solved deals the first item again.

**Status:** Built; gate results and the plant proof are recorded in the PR body.
- Plant proof: with the old dealing temporarily restored (initial 0 / blind +1), the new unit tests and e2e test (a) fail; with the fix restored, they pass. Outputs in the PR body.

**Still open:**
- Review pipeline runs separately; the owner merges. Nothing else is owed.
