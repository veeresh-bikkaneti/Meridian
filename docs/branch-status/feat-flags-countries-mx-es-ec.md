# feat/flags-countries-mx-es-ec — the three country flags (#680)

**Branch:** `feat/flags-countries-mx-es-ec` · **Base:** main `f43031b1`
**Task:** Owner ruling on 2026-12-14 (issue #680): "Build only
Mexico, Spain, Ecuador" — total budget 492,276 bytes, per-file cap
36,456 bytes, flags 94 → 97. Merge waits the owner's per-PR word.

**What shipped in this slice:**

- Mexico (26,419 B), Spain (30,858 B) and Ecuador (33,407 B)
  rescued by the same honest method as the earlier rescues
  (flatten, bounded-tolerance vertex simplification at most 0.3%
  of flag height, minify — every charge, emblem and colour kept,
  nothing redrawn), from the licence-verified public-domain
  Commons sources, re-verified via the Commons API on 2026-12-14.
  Render-diff checked against each source at 720px wide.
- Registry: 94 → 97 verified flags, 398,822 → 489,506 bytes total
  (budget 492,276). Flagless: 16 → 13 (12 size-held US states +
  Mississippi on licence). Every country flag is now present.
  The verified floor pins all 97 keys.
- Cap and budget raised everywhere they live:
  `FLAG_FILE_MAX_BYTES` / `FLAG_TOTAL_MAX_BYTES` in
  `scripts/packs/build-flags.mjs` (enforced by `check:flags`),
  `docs/flags-curation.md`, `docs/story-packs.md`.

**Not in this slice:** the 12 size-held US state flags (Nebraska
and New York alone are 249,690 bytes at smallest faithful size),
Mississippi (licence unchanged), any further budget raise.

**Gates:** see the PR [build] comment for numbers.
