# feat/why-learn-puzzles-rename

Owner ruling 2026-12-10: Why Learn units are puzzles, not cases;
"case" is detective vocabulary.

- [x] Picker cards: "N puzzle(s)", "Open puzzle", "Resume · Puzzle K of M",
      card kicker "Puzzles · <subject>", hero eyebrow "Puzzles · Why it matters"
- [x] Dashboard: "Resume · Puzzle K of M" + aria-label, hero eyebrow
- [x] Puzzle screen: "Puzzle K of M" pill, "Next puzzle", empty-state
      "<subject> puzzle" / "No <subject> puzzle is ready…", hero eyebrow
- [x] Home Why Learn card: eyebrow + "solve the puzzle" blurb
- [x] Item copy naming the unit (journals + mental-math `why`)
- [x] Shared seams parameterised, detective copy untouched:
      celebration eyebrow (`CelebrationSpec.label`, Why Learn passes
      "Puzzle solved"; detective keeps "Case closed"), Pill count noun
      (`unit` prop, default "case")
- [x] Negative pin: `src/subjects/shared/why-learn-puzzle-copy.test.ts`
      (sabotage-checked: reintroducing "Open case" fails it)
- [x] Test/e2e pins updated (subject specs only; Cold Trail "Next case" kept)
- [ ] Draft PR open; hard stop at the owner's merge word

Not done: internal identifiers (SubjectCase, caseCount, resumeCase,
data-testids, CSS classes) unchanged by design; detective / Cold Trail /
Capitals copy untouched.
