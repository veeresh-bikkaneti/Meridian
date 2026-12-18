# fix/detective-stale-overlay

[chrome] FW-09.18 resumed case announces guesses (owner bug
2026-12-18: lines/pins on map before case started).

- [x] Measured sources: fresh/next/discard 0; reload + deck-switch
      resume by design — no state leak; root is silent resume.
- [x] Cure: case-source slot announces resumed guesses.
- [x] Negative e2e sources-empty + line truth; sabotage red.
- [ ] Third-party review exact head; merge owner word.
