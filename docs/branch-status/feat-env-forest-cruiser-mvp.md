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
  rather than a count, and the percent-slope item as a pair of
  slope lines. Worth a closer look before the flip.
- The records import `SubjectItemSchema` from
  `../math/items.ts`, the existing sibling pattern; that is +1
  to the future boundary-lint count for that slice.
- Angle-form height is medium confidence in SOURCES.md: the
  clinometer method is sourced, the tangent step is the
  right-triangle definition.
