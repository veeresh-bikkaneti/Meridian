# feat/map-games-umbrella — Map Games umbrella PR 1

Owner-approved 2026-12-11: council verdict B, Style 1 Chips card,
globe v3 accuracy direction. Draft PR; merge only on the owner's
per-PR word after the full pipeline verdict on the final tip.

## Scope

- Home order: Hero → Map Games umbrella card (Style 1 Chips: four
  names, Resume-case and Review-misses direct-tap chips reusing the
  existing entry peeks, "Open Map Games →", collage of existing
  stills, equal weight with the Why Learn card) → Why Do We Learn
  This? → Journal → For grown-ups.
- Lazy shelf at `#map-games` (SubjectsHost pattern): accurate globe
  hero + Expeditions Map / GeoDetective / Cold Trail / Review my
  misses ("Places you missed on the map"). Resume parity per card
  (Cold Trail Resume + stars, Expeditions explicit Continue).
  No Capitals & Flags card (owner ruling 2026-11-05 stands).
- Hash/back: Home → `#map-games` → child hashes unchanged; Back
  pops to the shelf; header Home always Home; `#c=` challenge links
  never intercepted; shelf holds no PWA update claim. Cure round:
  a run (Expeditions Globe / Review / challenge) pushes `#play`
  and Back exits it to the screen that opened it (shelf, Home, or
  region list); the in-game Home control goes Home, not the shelf.
  `#play` is not a deep link (fresh visit lands Home).
- Shelf globe: Natural Earth land-110m skin, satellites, ocean
  waves, ships on water only, ice, peaks with Everest tallest,
  landmarks at true coordinates (36 of 37 canon landmarks pictured;
  the Great Sphinx is omitted on the shelf only because its true
  spot is 0.5 km from the Pyramids — omitted rather than moved).
  Land/water-checked placement. Reduced-motion calm still with rAF
  parked; pause off-screen/hidden; DPR cap ≤ 1.5. No budget trims:
  clouds, atmosphere, and three satellites all ship.
- Home hero globe keeps its existing texture/canon untouched;
  whether it follows the shelf accuracy pass is a later owner call.

## Entry size (hard gate Δ ≤ 0)

- Base `6ee3c280` (`origin/main` at branch creation): entry JS gzip
  323,262 B (cap 323,865 B).
- This branch: entry JS gzip 318,162 B — Δ −5,100 B. The shelf,
  its CSS, and the shelf globe layer are lazy chunks; the static
  globe fallback moved to its own tiny module so Home no longer
  pulls `home-globe.tsx` into the entry graph.

## Gates

Updated as each gate lands; see the PR body for the final numbers.

- typecheck: pass
- lint:arch / lint:nav / lint:subjects: pass
- entry size: 318,207 B after the cure round ≤ 323,865 B cap,
  Δ −5,055 B vs base
- unit: full suite recorded in the PR body
- review cure (2026-12-11, [review] @ 4d8a404a): merged onto
  main 1d6752e0; coldtrail public-entry import; stale Home specs
  updated (6 nav links, MAP GAMES); observability D1 root cause was
  the new globe-fallback chunk matching the spec's globe-* hold
  glob (boot held, watchdog crash screen) — hold narrowed to the
  data chunks in observability/chunk-recovery/crash-watchdog;
  -game-app.tsx unpacked to 781 lines (= main ceiling, no growth);
  one shared intent-prefetch helper; lazy-boundary + landmark-spot
  + popstate run-exit unit tests, each plant-proven red.
- e2e: umbrella + layout-overflow + observability 24/24 after the
  review cure (flock, workers=1, pinned chromium-1243); umbrella
  spec 12/12 after the earlier cure round (desktop,
  workers=1, flock; 3 new Back/Home regression specs red on the
  pre-cure build); sampled
  transformed specs pass (why-learn card, edition drilldown,
  reset-history visibility, search-hidden 390)
- plant proof: `#map-games` hash sabotaged to `#map-gamez` →
  deep-link e2e red → restored byte-identical (sha256 verified)
- captures: Home + shelf at 1280/390 verified first-hand

- review cure round 3 + structural guards (2026-12-11, [review]
  @ f308a5c6): seven specs tapped shelf entries straight from
  Home (package-b in CI; discarded-notice, mc2-create,
  mc3-verdict, motionmaxxing, scout Globe, reset-history the
  same stale pattern off the CI list) — all open the shelf via
  the shared helper now. Nits: .loop/goals.md dropped from the
  branch, land-110m typed + validated at the boundary, one
  goHome helper in frame-home. Guards, one commit per class:
  check-e2e-nav (shelf-entry tap from Home fails CI, naming
  openMapGames; umbrella spec's local openShelf deleted),
  lazy-boundary registry (11 surfaces, one row each),
  check-game-app-size rejects packed statements/properties,
  check-duplicate-helpers ratchets same-name identical-body
  copies (27 baselined, shrink-only). Each guard proven red on
  the real pre-cure mistake and green on the cured tree.
  Redundancy audit: openShelf was the only duplicate entry
  surface and is removed; the new checks reuse npm test / CI
  wiring, no new CI job.

## NOT done / limits

- PR 2 scope (nav/hero/Home-globe accuracy) is not in this PR.
- Real-GPU globe performance unmeasured (headless SwiftShader only).
- Rivers are not pictured on the shelf globe; landmarks, cities,
  and mountains are drawn enlarged, so neighbours can overlap.
- Shelf first card may sit below the fold at 1280×800 / 390×844
  (globe hero first, per the approved mockup).
