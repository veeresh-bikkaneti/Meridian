# Branch status — feat/survey-check-scene

**Goal:** issue #692, final slice — animate the last held item,
math `survey-check` (18+), on the owner's ruling that every
question carries at least an animation. The scene-coverage
baseline goes from 1 to 0 and issue #692 closes in full.

## What landed

- `src/subjects/math/scenes.ts`: an animation-only description
  for `math-applied:measure:survey-check` (wave 5), completing
  the 18+ band. No summary — audio is optional per the owner's
  ruling, and no narration clip was fabricated.
- One new kind, `tape-check`, in `clue-scene-kinds-g.tsx`,
  because no existing kind can show this item truthfully: the
  item states no numbers (two crews measure one beam and
  disagree by more than the tape's smallest mark), so the kind
  carries no givens — the zero-line / cable-landing pattern.
  Setup: the beam on its supports, a tape stretched along it
  with smallest marks ticked, and the two crews' end marks
  landing several marks apart, neither favoured, no fresh
  reading taken. Solved: the tape is laid along the beam
  again, a fresh pin drops where the new reading ends, ring
  and tick. `measure-trace` bars was rejected: it needs
  invented lengths and its solved beat brackets a gap number,
  teaching "the gap is the answer" for an item whose answer
  is an action.
- `scripts/scene-coverage-baseline.json`: the last entry
  removed; the list stands empty. `check:scenes` passes with
  gaps=0 known=0.
- Pins: the wave-5 block in `src/subjects/math/scenes.test.ts`
  enumerates the live 18+ roster (coverage, animation-only,
  answer-blindness: digit-free labels, no choice text, no
  numeric givens); the four scene-less pins and the lose-path
  pins now assert coverage instead. `ClueScene.tsx` stays at
  1,000 lines: the new dispatch is offset by subtracting the
  coin-pile loop into `Array.from`.

## Open

- Nothing for #692: with this slice every dealt item in every
  released subject carries a scene, and the guard enforces it
  at prebuild. Mental Math stays dark and skipped until its
  release flip, when the guard will count it.
