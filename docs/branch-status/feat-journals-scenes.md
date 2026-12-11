# Branch status — feat/journals-scenes

**Goal:** issue #692 phase 2 — every Journals item carries an
animated clue scene, completing Journals at 16/16 and shrinking
the scene-coverage baseline from 17 to 1 (the owner-held math
survey-check exemption, untouched).

## What landed

- `src/subjects/journals/scenes.ts`: one animation-only scene
  description per item (no summary — audio is optional per the
  owner's ruling, and no narration clips were fabricated). The
  two year-gap items are runtime-built from their anchor years,
  the general-knowledge opera pattern, so no year count is ever
  baked in.
- `src/subjects/journals/case-config.tsx`: the scene hook,
  mirroring the social-studies config; the caption lead stays
  beside the film as the readable fallback.
- Kinds reused outright: timeline-line (the four year items),
  split-product (ENIAC's floor rows, the two Akashi spans, the
  Rocket's two hour-stretches — each row split into a round
  part and the rest), tile-grid (Pont du Gard arch groups),
  measure-trace bars (statue against column), right-triangle
  (the Aconcagua practice triangle).
- Three new kinds in `clue-scene-kinds-g.tsx`, because no
  existing kind can show these items truthfully at their
  counts: equal-parts (a full turn shared among hours, cable
  miles shared among days, a fiftieth of the Earth scaled to
  the whole, a road network measured off in days — proportion,
  never a tally), zero-line and cable-landing (the two place
  items; setup marks nothing, the mark is the solved beat).
- `scripts/scene-coverage-baseline.json`: the 16 journals
  entries removed; only the math survey-check exemption
  remains. `check:scenes` passes with gaps=1 known=1.
- Pins: `src/subjects/journals/scenes.test.ts` enumerates the
  live roster across all three bands (coverage, animation-only,
  pinned-clock year gaps, answer-blindness, solved arithmetic
  landing on each answer), and journals joins the
  setup-render blindness test.

## Open

- Narration summaries for journals scenes remain unmade by
  design (animation-only slice); the caption lead is the
  readable fallback until clips exist.
- The math survey-check exemption is the owner's separate
  decision; this branch does not touch it.
