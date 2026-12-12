# Water & Watershed MVP (ENV-WATER-1) — status

Branch `feat/env-water-watershed-mvp`, based on main
`23ce9dcc`. DRAFT PR only; never merge on this branch's
word. The subject ships dark (`released: false`).

## Task

Add Water & Watershed, a hydrology subject: non-point-
source detective cases ("Who polluted the creek?"),
watershed divides and runoff pathways, Strahler stream
order, water-quality readings (dissolved oxygen,
turbidity, pH, conductivity, nitrate), and physical
watershed stewardship (detention basins, buffer strips).
14 items: 7-10 = 4, 10-18 = 7, 18+ = 3. Every item
carries a module-owned clue film. One interactive stage:
a tap-the-path height grid for the two-outlets item.
Sources are public domain only (USGS, EPA, USDA NRCS)
— see `src/subjects/water-watershed/SOURCES.md`. Zero
biology, per the owner's standing ruling.

## Scope

New files under `src/subjects/water-watershed/` only
(index, items, answers, validate + tests, scenes +
tests, film, stage + tests, SOURCES.md), plus this doc.
No registry file edited (the lazy glob discovers the
folder); the subject is not added to PLANNED_SUBJECTS,
SUBJECT_ICONS / SUBJECT_ONE_LINERS, or
subject-card-media.ts. `validate.ts` is not wired into
package.json prebuild in this PR — `validate.test.ts`
runs it under `npm test` instead (see Open).

Review round (PR #724, [review] 7658437925): also
`src/subjects/kit/validate-helpers.ts`, the nine subject
`validate.ts` files, `scripts/check-duplicate-helpers.mjs`
(6 baseline rows deleted), board files (`curation.json`,
`kanban.json`, `pr-number-map.ts` + regenerated
board-status/board-links + fallbacks), and the
water-watershed answers/stage nits below.

Work done in a fresh clone at
`~/workspace/build-clone-1797009622` after the owner's
go-ahead; `npm ci` (504 packages).

## Layer option

Option A, with one documented adjustment. The pure
functions (strahlerOrder, drainsTo, classifyReading,
traceSource, correctNextCells) live in `answers.ts` and
import nothing; the records in `items.ts` never call
them; `validate.ts` and the tests import both and check
computed answers against stored ones. The adjustment:
`answers.ts` also carries the thin `answerFor`
projection (importing `./items.ts`, exactly as
chemistry and soil-lab do) so `lint:subjects` and the
case flow can read answers — without it, lint silently
skips the subject. `items.ts` never imports
`answers.ts`, so there is no cycle.

## Duplicate-helpers note

`scripts/check-duplicate-helpers.mjs` scans top-level
function declarations in `src/`; the baseline is
shrink-only. Review round: the nine per-subject copies
of the validator helpers now live in one module,
`src/subjects/kit/validate-helpers.ts`, imported by all
nine subject validators; the six baselined groups are
deleted (27 -> 21 rows). React components (`WaterFilm`,
`WaterStage`) are function declarations with unique
names.

## Review round (PR #724)

Veeresh's [review] (2026-12-12, CHANGES REQUESTED, 2
blockers, no logic bugs): (1) validator helpers extracted
to kit (see above); (2) /kanban and /board updated in the
same push (curation in-progress + "Coming soon", FW-10.10
In progress with PR #724, pr-number-map row).
Non-blocking nits fixed: STAGE_START is OUTLET_START,
outletName derives from outletNameFor, the unequal item
has its own UNEQUAL_NETWORK, the drainsTo cycle guard is
removed (steps only go downhill, so a cell can never
repeat).

Brief-vs-review conflict: the ENV-WATER-1 brief forbade
touching `src/subjects/kit/` and all board files; the
[review] explicitly ordered edits to both, so the fixes
were done on Veeresh's word. Noted in the [build] reply.

## Status

Built, tested, and proof-checked. (Gate results are
pasted in the PR `[build]` comment.)

## Open

- Picker art, icon and one-liner owed at the flip PR.
- Narrated summaries / audio owed at the flip PR (no
  scene carries a narrated summary in this wave).
- Signed educator rubric owed before the flip; no
  educator sign-off is claimed in this PR.
- Wire `validate.ts` into prebuild later (covered by
  `validate.test.ts` under `npm test` in this PR).
- Grey-zone biology wording avoided: buffer strips are
  described by ground and flow only; dissolved oxygen
  is a chemistry reading only; no organisms are named.
  The buffer-strip "rough ground" wording is a
  paraphrase of the NRCS mechanism, marked medium
  confidence in SOURCES.md.
- `items.ts` adds +1 to the feature-boundary count for
  the math slice (it imports `SubjectItemSchema` /
  types from `../math/items.ts`, exactly as siblings
  do); no other cross-subject import.
- Riprap dropped: no citable USGS/EPA/NRCS source
  found for a plain-words definition.
- The stage ships as a real tap-the-path board (not a
  choice form): one gesture item, `watershed:two-outlets`.
- `film/WaterFilm.tsx` is a second clue-film renderer
  beside the shared ClueScene — note it for the flip PR.
