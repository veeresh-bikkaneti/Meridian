# feat/flags-rescue — Capitals & Flags SVG optimisation rescue (#680)

**Branch:** `feat/flags-rescue` · **Base:** main `4b26c70e`
**Task:** Owner approved the SVG optimisation step on 2026-12-11
(issue #680): rescue the licence-verified public-domain flags that were
held out only for exceeding the 10,240-byte per-file cap, and add a
verified-floor guard so a verified flag can never silently disappear.

**What shipped in this slice:**

- 15 flags rescued under the cap by flattening, bounded-tolerance
  vertex simplification (at most 1% of flag height) and minification
  of the verified Commons sources — every charge, emblem and colour
  kept, nothing redrawn: Croatia, Serbia, Saudi Arabia, California,
  Georgia, Iowa, Kentucky, Massachusetts, Montana, North Carolina,
  Nevada, Oklahoma, Oregon, South Carolina, Wyoming.
  Registry: 69 -> 84 verified flags, 80,552 -> 217,626 bytes total
  (budget 400,000). Flagless: 41 -> 26.
- Render-diff checked against each source at 360px and 120px tall
  (flags display at 20-40px); charges intact on every rescued flag.
- `flags-verified-floor.json` pins all 84 verified keys;
  `check:flags` fails if a pinned key leaves the registry or a
  verified key is unpinned.
- `check:flags` cold-trail path corrected (`src/game/data/coldtrail/`)
  so the stamp check actually runs.
- Remaining 25 size-held flags stay flagless with their smallest
  faithful optimised size recorded in the registry and
  `docs/flags-curation.md`; Mississippi stays flagless on licence
  ("Copyrighted free use" is not on the allowlist, re-verified
  2026-12-11).

**Not in this slice:** the Phase-2 "pick the flag" card surface
(separate scheduling word), any cap or budget raise.

**Gates:** check:flags, check:scenes, typecheck, lint:arch, lint:nav,
lint:subjects, full test suite, entry size — see the PR [build]
comment for numbers. Plants: removing a pinned flag from the registry
fails check:flags naming it; bloating a rescued flag past the cap
fails check:flags.
