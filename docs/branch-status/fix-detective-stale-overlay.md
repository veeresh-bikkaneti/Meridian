# fix/detective-stale-overlay

[chrome] FW-09.18 resumed case announces guesses (owner bug
2026-12-18: lines/pins on map before case started).

- [x] Measured sources: fresh/next/discard 0; reload + deck-switch
      resume by design — no state leak; root is silent resume.
- [x] Cure: case-source slot announces resumed guesses.
- [x] Negative e2e sources-empty + line truth; sabotage red.
- [x] CI build cure: FW-09 rollup total 17 + planning-number map FW-09.18.
- [ ] Third-party review exact head; merge owner word.

- Opera REQUEST CHANGES cure: resumed banner count derives from current.guesses.length behind a resumed flag (no stale count after another guess); e2e portable (no absolute screenshot paths/console logs), deterministic deck-switch + discard assertions, resume->guess banner pinned.
