# feat/pity-clues-extra-card

Pity Clues (FW-09.11): after two consecutive lost GeoDetective cases,
Watson offers an extra clue card for the next case — offered, never
forced. Accepting deals the next case with startingClues + 1 (the
case's own next ladder card, dashed gold "★ Extra clue"), Holmes says
his line at case open, guesses and streak untouched. Declining hides
the offer; two fresh consecutive losses re-arm it. Cold Trail excluded.

- Pure session logic in `src/game/loop/pity-clues.ts`, negative-first
  tests in `pity-clues.test.ts` (win reset, no stacking, decline
  re-arm, consume-once, ladder cap). Proof-it-fails: trigger 2 → 3
  turned 6 tests red; restored, all green.
- Offer/open cards in `src/game/loop/PityClues.tsx`, in flow, themed
  with the real parchment/brass tokens and Space Mono eyebrow from
  the approved mockup. Buttons ≥52px.
- Speech: the two lines join the pair's sequential queue as asides
  (`enqueueAside`) — never over a guess read, never advancing the
  machine, tap mode silent until the bubble is tapped. Fixed-line
  clips (`pity-offer-watson`, `pity-open-holmes`) are not rendered
  yet; a missing clip is a silent skip, the pair's fallback law.
- The extra card marker persists on the puzzle (`pityExtraClue`) so
  the dashed dress survives a reload; the clue count itself rides the
  existing dealStartClues snapshot.
- Entry JS gzip: 318,710 B on origin/main (7d08e39c) → 318,745 B
  here, +35 B (budget <500 B), both measured with check-entry-size
  on build:pages artifacts.
- Owner-config playthrough: `tests/e2e/pity-clues.spec.ts` (band
  7-10, read-aloud "sometimes" tap mode, sound on; lose twice →
  offer → accept → extra card at 390/1280; decline leg). Captures in
  `~/workspace/pity-clues-evidence/`.
- Board: FW-09.11 In progress with this pull linked; board files
  regenerated, check-board-fresh OK. Not Done. (FW-09.9 is the nav
  build, FW-09.10 is claimed by the pair lane, so this card is
  FW-09.11.)
