# Field Maps, shipped dark

Story: ENV-FIELD-1. Branch `feat/env-field-maps-mvp`, updated onto main `7530eb3d` (merge, no rebase).

## Task

Add the Field Maps subject (title "Field Maps") with records, pure field math, a compass-dial stage, and a validator. The module stays `released: false`. Nothing on the picker or the progress dashboard changes.

## Scope

New files only, under `src/subjects/field-maps/` and this status note. No registry edit, no planned-subject row, no `package.json` change, no clue-scene renderer edit.

14 items: 4 in 7-10, 7 in 10-18, 3 in 18+. Topics are contours, compass azimuth and back-azimuth, 1:24,000 scale, pacing and chains, and imperial-metric conversions. Numeric answers are checked against `field-math.ts`. The azimuth item is a dial: arrow keys step five degrees, Enter sets the heading, and reduced motion is a still.

## Status

Dark. `released` is false. Scene coverage skips the subject. The validator runs from its own test, not from prebuild.

## Open

- Picker card art, icon, and one-liner are owed at the release flip.
- Clue scenes for every item are owed before the flip. No `scenes.ts` in this branch, because the shared scene renderer cannot draw a field-maps scene yet.
- `validate.ts` is owed a prebuild segment at the flip.
- Narrated summaries and audio are owed at the flip.
- A signed educator rubric is owed before the flip. Sources are listed in `SOURCES.md`; provenance on each record stays `UNVERIFIED`.
- `items.ts` imports `../math/items.ts` for the shared record schema. That is the same import every subject already uses. It adds one to the feature-boundary slice that covers math.
- Closed contour loops as hilltops are not an item. The USGS pages checked for this pass do not state that rule.
- Choice items have no map picture yet. The dial is the only drawn graphic. Pictures for the other items can land with the clue scenes.
- The board refresh is what adds a Field Maps card. This branch does not touch the board.

- Dedupe round: deleted the 8 copied helpers the
  duplicate-helper guard flagged. `toUnitItem`/`toAnswerEntry`/
  `projectAnswer` come from `../math/items.ts` (re-exported);
  the 5 validator helpers are imported from
  `src/subjects/kit/validate-helpers.ts`, which landed on main
  with PR #724. After merging current main in (no rebase), this
  branch's diff is new files only, under
  `src/subjects/field-maps/` and this status note — no existing
  file is edited, and the kit, math validator, and
  duplicate-helper baseline are main's files, untouched here.
- Review round: the azimuth-dial record id is one exported
  constant (`AZIMUTH_DIAL_ID` in `expected.ts`) used by the
  expected specs, validator, and case config.
  Validator rejections are pinned by negative cases in
  `validate.test.ts`.
