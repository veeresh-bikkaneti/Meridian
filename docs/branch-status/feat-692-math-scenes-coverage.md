# #692 math scenes + scene-coverage guard — status

Branch `feat/692-math-scenes-coverage`, based on main `5f2155d90dceeb11ae9e00b22da199cc31bd42b2`.

## Result

- Issue #692's math slice is complete: the 15 Math 10-18 items that shipped scene-less now carry clue scenes, so every item on the live 10-18 roster has one. The descriptions are animation-only (no summary) per the owner's ruling that audio is optional; no narration clips were fabricated.
- A scene-coverage guard now fails the build when any subject item in any band lacks a scene, so a future item cannot ship scene-less the way these 15 did (the contract test's frozen wave-2 list is what let them slip).

## What was added

- Eight wave-4 scene kinds in `src/subjects/kit/clue-scene-types.ts`, rendered by the new `src/components/ui/clue-scene/clue-scene-kinds-f.tsx` (wired into `ClueScene.tsx`'s switch and summary-stagger table): `place-shift`, `stack-groups`, `fraction-add`, `drain-steps`, `right-triangle`, `coordinate-grid`, `box-volume` (with a `shape: "cylinder"` variant), `triangle-area`. `right-triangle` descriptions carry only the givens the question states plus `find` (which quantity is asked); the solved beat computes the rest.
- Fifteen animation-only descriptions in `src/subjects/math/scenes.ts`. `journey-line` is reused for `rates:proportion` and `rates:rearrange`; every other item rides a wave-4 kind. Two briefed reuses were rejected on the evidence: `chunk-share` cannot deal 157 over 12 (`chunkPlan` returns no plan for a non-even share, and the remainder is the item's point), and `digit-shift` renders zero stones for a decimal value (it counts whole tens), so those items ride `stack-groups` and `place-shift`.
- `src/subjects/math/scenes.test.ts`: `givensOf`/`stepCountOf` cases for the eight kinds; a wave-4 block that asserts coverage against the LIVE 10-18 roster (`itemsForGroup`), blindness (with the documented `trig:missing-side` exemption — the shadow length is the question's given and equals the height at the stated angle), per-kind arithmetic landing on each answer, and no summaries; the wave-3 registry-exactness assertion now includes the wave-4 ids.
- The coverage guard: `scripts/check-scene-coverage.mjs` (subjects discovered by walking `src/subjects/`, items enumerated across all bands, coverage checked through each subject's `clueSceneFor` — the app-truth lookup, so general knowledge's runtime-built opera scene counts as covered), `scripts/scene-coverage-baseline.json`, and `scripts/check-scene-coverage.test.mjs` (fixture trees: an unbaselined gap fails naming the fix, a baselined gap passes as KNOWN, a baselined item that gains a scene fails as STALE). Wired as `check:scenes` in `package.json` and into both prebuild chains immediately after `check-flags`.

## Baseline

`scripts/scene-coverage-baseline.json` holds exactly the remaining true gaps after this branch: journals' 16 items (the journals subject never adopted the scene system — a separate slice, out of scope here) and `math-applied:measure:survey-check` as an explicit exemption entry carrying the owner's reason (text-only on the owner's word only, per the scenes.ts header). Entries are never added to make a new gap pass; the file's note says so, and the guard's failure message repeats the rule.

## Gates

Run on this tree before the push (local Node v24; CI's Node 22.x is decisive):

- `npm test`: 5,127 tests, 10 failures — all 10 are pre-existing environmental failures of this local tree (it carries no `public/audio` mp3 bytes, so the storyteller/audio-manifest suites and the other subjects' clip-file pins cannot stat their files). The identical 10 fail on a pristine checkout of the base commit in the same tree; no branch-caused failure remains.
- `typecheck`, `lint:arch`, `lint:nav`, `lint:subjects`: clean.
- `check:scenes`: GATE PASSED (17 known gaps, all baselined); its self-test passes 3/3, including the fixture plant (an item with no scene fails the check). Plant on the real tree: removing the new pythagoras description in a scratch copy makes the guard fail, naming the item and the fix.
- Build + `check:entry-size`: entry JS gzip 322,647 B against the 323,865 B limit; the pristine base builds at 322,644 B, so the wave-4 kinds add 3 B to the entry (they sit behind the lazy boundary, as designed).
- The prebuild chain itself runs the guard after `check-flags` (verified locally; the chain then stops at the detective audio manifest check, another missing-mp3 environmental failure of this tree).
- Narrow Playwright (math clue-scene / subject-case / lose-path specs) could not run locally: this machine's Chromium refuses to launch at all (`Hatch WebGL domain policy is required for browser startup`), on any tree. CI's detective projects are the decisive run for those specs; the specs' own case lists are unchanged by this branch (they walk the wave-2 items and the deal order, neither of which moves).
