# feat/flags-rescue-20k — Capitals & Flags cap raise + 10 more flags (#680)

**Branch:** `feat/flags-rescue-20k` · **Base:** main `d650e78f`
**Task:** Owner ruling on 2026-12-11 (issue #680): "Raise per-file
cap to 20 KB — rescue 10 more, stay in budget". Per-file cap
10,240 -> 20,480 bytes; total budget unchanged at 400,000 bytes.

**What shipped in this slice:**

- 10 more licence-verified public-domain flags rescued by the same
  honest method as the first rescue (flatten, bounded-tolerance
  vertex simplification, minify — every charge, emblem and colour
  kept, nothing redrawn): Connecticut, Delaware, Kansas, Louisiana,
  Maine, Michigan, New Hampshire, South Dakota, Washington,
  Wisconsin. Tolerance at most 0.5% of flag height (the first
  rescue's bound was 1%); licences re-verified per file via the
  Commons API on 2026-12-11, source sizes matching the curation
  record exactly.
- Registry: 84 -> 94 verified flags, 217,626 -> 398,822 bytes total
  (budget 400,000). Flagless: 26 -> 16 (15 size-held + Mississippi
  on licence). The verified floor now pins all 94 keys.
- Cap raised everywhere it lives: `FLAG_FILE_MAX_BYTES` in
  `scripts/packs/build-flags.mjs` (enforced by `check:flags`),
  `docs/flags-curation.md`, `docs/story-packs.md`. The remaining 15
  size-held flags' recorded reasons now reference the 20 KB cap.
- Render-diff checked against each source at 360px and 120px tall
  (flags display at 20-40px); charges intact on every rescued flag.

**Not in this slice:** the Phase-2 "pick the flag" card surface
(separate scheduling word), any total-budget raise, Mississippi
(licence unchanged).

**Gates:** check:flags, check:scenes, typecheck, lint:arch, lint:nav,
lint:subjects, full test suite, entry size — see the PR [build]
comment for numbers. Plants: bloating a rescued flag past 20,480
bytes fails check:flags on the cap; removing a rescued flag from
the registry fails the floor guard naming it; a flag between the
old and new caps passes.
