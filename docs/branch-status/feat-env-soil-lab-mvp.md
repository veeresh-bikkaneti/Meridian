# Soil Lab MVP (ENV-SOIL-1) — status

Branch `feat/env-soil-lab-mvp`, based on main `6ee3c280`.
DRAFT PR only; never merge on this branch's word. The
subject ships dark (`released: false`).

## Task

Add Soil Lab, the first soils subject: soil texture (the
USDA texture triangle, with an interactive drag stage),
soil horizons O/A/E/B/C/R, and soil chemistry and
stewardship basics (pH, permeability/runoff, erosion
practices). 14 items: 7-10 = 4, 10-18 = 7, 18+ = 3.
Every item carries a clue scene. Sources are public
domain only (USDA NRCS, USGS, EPA) — see
`src/subjects/soil-lab/SOURCES.md`. Zero biology, per
the owner's standing ruling.

## Scope

New files under `src/subjects/soil-lab/` (index, items,
answers, validate, texture + tests, scenes + tests,
stage + tests, SOURCES.md), one new kit file
(`src/subjects/kit/clue-scene-soil-types.ts`), one new
renderer (`src/components/ui/clue-scene/clue-scene-kinds-soil.tsx`).
Edited shared files, and only these: `package.json`
(one appended prebuild segment), `src/subjects/kit/clue-scene-types.ts`
(one union member + one import), `src/components/ui/clue-scene/ClueScene.tsx`
(net-zero: one stagger entry in, one dead re-export
out — 999 lines, under the 1000 cap).

Work done in a fresh clone at
`~/workspace/build-clone-1797007736` after the owner's
go-ahead; `npm ci` (504 packages) — a fresh install was
chosen over symlinking another checkout's
node_modules, per the pack's fresh-clone rule.

## Status

Built, tested, and proof-checked. Owner approved all
three review rulings 2026-12-11: the `math/scenes.test.ts`
edit, the dispatch wiring at 1002 lines, and the soil
validator in `prebuild:pages`. Both BLOCKED items below
are resolved on this branch; the branch merged current
main (`1d6752e0`).

Gates (final tree, before the proofs' restores):

- `npm run lint:arch` — PASS (after the layer fix below)
- `npm run lint:nav` — PASS
- `npm run lint:subjects` — PASS (1097 leads, soil-lab auto-discovered)
- `npm run check:provenance` — PASS
- `npm run typecheck` — FAIL: exactly 2 errors, both in
  `src/subjects/math/scenes.test.ts` (BLOCKED #2;
  resolved by the approved fix below)
- `node --experimental-strip-types src/subjects/soil-lab/validate.ts` — PASS (14 valid)
- Soil-lab tests — 51/51 pass (records, boundary, dark,
  texture, scenes, scenes-render, stage, dispatch)
- Unchanged-proof tests — 63/63 pass (clue-scene,
  clue-scene-setup-render, picker-rows,
  progress-dashboard); `check-game-app-size` PASS (781, at ceiling)
- Scene coverage — dark run: SKIP DARK line + PASS;
  released-true run: PASS, gaps=0 (restored to false)
- Proof-it-fails 1–5 — all went red as required, all
  restored (see the PR `[build]` comment for outputs)
- Build + entry size — `build:pages` on both sides.
  Reviewer-measured 2026-12-11: head 323,274 B gzip vs
  merge base `d650e78f` 323,267 B (+7) and current main
  `1d6752e0` 323,269 B (+5); limit 323,865 B. Every entry
  chunk is byte-identical raw on all three, so the gzip
  delta is hashed-chunk-name wobble only; raw +0 B. (The
  branch author's own build measured 323,258 B — same
  wobble.) Post-wiring re-measure 2026-12-11: 323,275 B,
  raw +0 B; soil ships as its own lazy chunk.
  `check:seam-bundle` PASS on both sides.
  A second fresh clone was started for this comparison
  but its delivery tripped an execution-risk check, so it
  was left untouched and the pristine worktree was used
  instead. Full `prebuild` chain (incl. soil validator)
  exit 0 on the branch.

## BLOCKED

1. **ClueScene dispatch: 2-line deficit (measured) —
   RESOLVED 2026-12-11 by owner approval (permit 1002).**
   `ClueScene.tsx` is 999 lines after the net-zero
   stagger completion. Wiring the `soil-scene` dispatch
   needs +3 lines (1 import + 2 case lines) → 1002,
   over the 1000 cap. Attempted, measured, and
   reverted; the attempt typechecked clean and
   clue-scene tests passed with it (47/47). The
   renderer and scene data ship dormant, verified by
   direct render tests; the undispatched kind renders
   an empty frame invisibly while dark and breaks
   nothing. Owner call needed: (a) permit 1002,
   (b) name 2+ more lines to cut, or (c) hold the
   wiring. The stagger entry (`"soil-scene": 0.9`)
   already landed net-zero with the dead re-export
   removed, so the flip PR needs only the import +
   case lines. A dispatch test rendering a soil
   description through `ClueScene` ships with the
   wiring (it fails while the case is missing, so it
   cannot land before the ruling).
   Landed: import + case lines in `ClueScene.tsx`
   (1002 lines), dispatch test in
   `scenes-render.test.ts` (fails 6/7 with the case
   removed, passes 7/7 with it).
2. **Union growth breaks `math/scenes.test.ts` —
   RESOLVED 2026-12-11 by owner approval (edit allowed).**
   Adding `soil-scene` to `ClueSceneDescription` leaves
   two exhaustive switches in `src/subjects/math/scenes.test.ts`
   (`givensOf`, `stepCountOf`) without a return path
   (TS2366 ×2). That file is outside this branch's
   editable list. The fix is one line —
   `case "soil-scene": return [];` in `givensOf` and
   the matching return in `stepCountOf` — owned by
   whoever may touch that file. Until it lands,
   `npm run typecheck` stays red on this branch.
   Landed with the owner's approval: the `soil-scene`
   case in both switches (`stepCountOf` returns 0 —
   soil scenes carry no summary beat map in wave 1).

## Design notes (decisions taken while building)

- **Layer rule vs computed answers.** The pack had
  `items.ts` import `classifyTexture` from
  `./texture.ts`. `lint:arch` forbids it: `items.ts`
  is content (layer 1) and every other `.ts` under a
  subject folder classifies as feature (layer 5).
  The class names are now typed once in the records
  and pinned to the classifier by `records.test.ts`
  (test files are exempt from the layer rule), which
  keeps the answer, the stage, and the triangle in
  agreement without the illegal import. The stage
  data file and the scenes module import the
  classifier legally (feature layer).
- **Scene frame geometry.** The 320×190 triangle
  corners live in the kit file
  (`SOIL_SCENE_TRIANGLE`): the subject computes pin
  positions against them and the renderer draws
  them — one source of truth, since neither may
  import the other.
- **Stage accessibility.** The pin is a real button
  (48px), arrow keys move it, Enter places it, drag
  tracks the pointer with no transition lag, and
  reduced motion is honoured via `data-reduced`.

## Open (owed to the flip or to other lanes)

- Picker card art, icon, and one-liner for Soil Lab
  (flip PR).
- Narrated summaries + audio for all 14 scenes, and
  the manifest entry (flip PR; no audio files or
  manifest edits in this PR).
- Signed educator rubric before the flip; all records
  stay `UNVERIFIED` until then.
- Grey-zone biology wording avoided throughout
  ("organic matter", "cover crops", "living soil"
  never appear); lime, no-till, and mulch/residue
  have no dedicated question (taught in derivations);
  E and C horizons have no dedicated question
  (taught via the order item + scene) — flip-wave
  candidates.
- The `../math/items.ts` import adds +1 to the
  slice-2c count (same pattern as every sibling
  subject).
- Kanban/board card for Soil Lab: the board-refresh
  lane adds it in its own PR; flag here if it is
  still missing afterwards.
- BLOCKED #1 and #2 above: both resolved 2026-12-11
  by owner approval (see the BLOCKED section).
