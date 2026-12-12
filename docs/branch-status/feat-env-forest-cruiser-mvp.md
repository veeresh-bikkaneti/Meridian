# ENV-FOREST-1 — Forest Cruiser (tree measurement math), shipped dark

Branch: `feat/env-forest-cruiser-mvp` · Base: main `6ee3c280`

## Task

Add the Forest Cruiser subject dark (`released: false`): height
by sighting angle and percent slope, trunk diameter from a
tape, basal area, log volume and board feet, spacing geometry.
Fourteen items (7-10: 4, 10-18: 7, 18+: 3), a scene for every
item, one clinometer stage, a validator that recomputes every
stored answer from the pure math. Nothing visible changes on
prod; the owner flips release later in a separate small PR.

## Scope

New files only under `src/subjects/forest-cruiser/` plus this
status file. No registry, picker, board, workflow, baseline or
shared-file edits. Pure math lives in `answers.ts` (content
layer) so no upward import is introduced.

## Status

Built and gated locally; draft PR open for review. Entry bundle
measured before and after in the same clone (see the PR
comment); the subject adds nothing to the entry.

## Open

- Picker card art, icon and one-liner owed at the flip.
- Narrated summaries and audio owed at the flip; no item
  carries a summary in this slice, and the lose-reveal hook is
  not opted into yet.
- Signed educator rubric owed before the flip; standards are
  "UNVERIFIED" until an educator assigns codes.
- `validate.ts` is not wired into `prebuild` because
  `package.json` is out of scope for this parallel PR;
  `records.test.ts` calls it so it runs in `npm test`.
- Scene approximations: basal area (an area) is drawn as a
  short cylinder slice, trees-per-acre as spacing squares
  rather than a count (its solved ticks count the drawn squares,
  not the per-acre answer), the diameter items as a cylinder
  slice instead of a tape, and the percent-slope item as a pair
  of slope lines. Worth a closer look before the flip.
- Register forest-cruiser in
  `src/components/ui/clue-scene/clue-scene-setup-render.test.ts`
  at the flip, so the answer-blind setup check covers it; the
  scenes pass that probe today (checked by registering it
  locally, not committed).
- The angle-sight scene draws a tower, yet the height questions
  are about a tree. Misleading picture, owed a tree form or a
  kind change before the flip.
- Stage follow-up reachability and reveal sharing: the
  clinometer stage completes its item outright, so the record's
  follow-up is unreachable on that path, and angle misses and
  height misses share one wrong-values set, so two wrong angles
  reveal the height before the height choices appear. Whether
  that counts as the same round is the owner's to rule.
- The records import `SubjectItemSchema` from
  `../math/items.ts`, the existing sibling pattern; that is +1
  to the future boundary-lint count for that slice.
- Angle-form height is medium confidence in SOURCES.md: the
  clinometer method is sourced, the tangent step is the
  right-triangle definition.

- Dedupe round (review round 2): the 9 copied helpers are gone.
  `toUnitItem`/`toAnswerEntry`/`projectAnswer` now come from
  `../math/items.ts` (re-exported); the 6 validator helpers were
  extracted from `../math/validate.ts` into
  `src/subjects/kit/validate-helpers.ts` because feature-layer
  validators cannot import another subject (lint:arch), and both
  math and forest-cruiser import them from the kit. The
  duplicate-helper baseline rows swap `math/validate.ts` for
  `kit/validate-helpers.ts` (same group sizes, no growth); other
  subjects still carry their baselined copies.

- Round 3 (test coverage): negative validator cases in
  `records.test.ts` (leaked lead main + follow-up, missing
  answer, duplicate id, unknown still/clip, stored year, wrong
  value main + follow-up, wrong graded string main + follow-up)
  and `src/subjects/kit/validate-helpers.test.ts` pinning the
  shared helpers directly. Every new test was mutation-checked:
  breaking its rule turns it red. Main was merged in after #724
  landed the shared kit on main, so this branch now uses main's
  `kit/validate-helpers.ts` (structural types, no math import)
  instead of carrying its own copy; the dedupe-round baseline
  swap above is superseded by main's shrunk baseline.
