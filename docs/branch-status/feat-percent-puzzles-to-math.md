# feat/percent-puzzles-to-math — percent-concept puzzles move to Math, dark

Status: built, draft PR, hard stop at the owner's merge word.
Owner sort ruling 2026-12-10: Mental Math keeps its 6 trick
puzzles; the percent-concept puzzles move to Math.

## What landed

- Find the Whole + Up Down Not Home (10-18) and Chains and
  Undoings (18+) moved from `src/subjects/mental-math/items.ts`
  to `src/subjects/math/items.ts`, re-namespaced
  `math-number:fractions:*`, records + answers + standards
  travelling together. Mental Math now deals 3 / 1 / 2 per band;
  its module, card and riddle are unchanged and still dark.
- Dark switch: Math is released and the three are UNVERIFIED
  (educator review pending), so each record carries
  `released: false` — new optional field on the shared
  SubjectItemSchema, absent meaning released, mirroring the
  subject module switch. `mathUnits()` holds dark records out;
  picker counts, dashboard, progress, the deal and the
  scene-coverage walk all read the units, and the answer lookup
  is built from the playable units, so a dark puzzle is
  invisible, uncounted and unanswerable everywhere. The shipped
  53 projection still deep-equals the frozen fixture.
- Scene coverage: the gate enumerates `itemsForGroup`, so dark
  puzzles are not counted and no scene is owed yet — no
  placeholder scenes. Deleting the three `released: false`
  lines (the flip, after educator review, on the owner's word)
  makes the gate count them, so scenes are owed before that
  flip can land green.
- Clarity: every moved prompt states the question in plain
  words first ("A price is 200. It goes up 10%, then down 10%.
  What is the final price — 200, more, or less?"). Wording only;
  numbers, choices and derivations identical.
- No dialogue data or clips travelled: the repo's only
  Teacher/Student dialogue and clips are Ticket to Twelve's
  (stays in Mental Math); the percent puzzles never had any.
- Zero stored progress: Mental Math has shipped
  `released: false` since its first commit and the registry
  drops unreleased modules, so no player could ever solve these
  under their old ids; re-namespacing strands nothing.

## Open / not done

- Educator review, scenes, and the flip of the three dark Math
  puzzles — later lane, owner's word.
- Replacement Mental Math puzzles for the thinned bands —
  later lane.
- Mental Math's own release flip — unchanged, owner's word.
