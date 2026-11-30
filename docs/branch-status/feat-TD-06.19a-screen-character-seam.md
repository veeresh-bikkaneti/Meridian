# Branch status — feat/TD-06.19a-screen-character-seam

Story: plug-in contracts and lazy registries for screens and
characters. New files only; the composer is not wired yet
(TD-06.19c does that).

## Done

- `src/game/screens/contract.ts` — ScreenModule / ScreenState /
  ScreenProps (domain, pure types).
- `src/game/characters/contract.ts` — CharacterModule / CharacterRig
  (poses table + restPose; voice on the module).
- `src/game/characters/registry.ts` — lazy glob discovery of
  `characters/*/index.ts`; duplicate id and folder/id mismatch throw;
  rig `load()` never called at discovery.
- `src/routes/-game-app/screen-registry.ts` — lazy glob discovery of
  `/src/**/screen-module.tsx` from the shell; fixtures and test files
  skipped; sorted by priority then id; duplicate id throws; component
  `load()` never called at discovery.
- Unit tests for both registries (fake glob maps, plain Node).
- `docs/architecture/screen-and-character-seam.md`.

## Numbers (base origin/main 0b7fddef -> head)

| Measure | Before | After |
| :--- | :--- | :--- |
| noUpwardImport baseline rows | 0 | 0 |
| noRawIo baseline rows | 0 | 0 |
| `src/routes/-game-app.tsx` lines | 2,259 (ceiling 2,259) | 2,259, diff 0 lines |
| Entry JS gzip | 320,856 B | 320,865 B (delta is build-ID noise: +9 B in the build run, +5 B in the review run; every entry chunk's raw bytes identical; limit 323,865 B) |
| `npm test` | green on main | 3,572 pass / 0 fail (src suite tail; both suites exit 0) |

Gates on head: `tsc --noEmit` clean; `lint:arch` 0; `lint:nav` 0;
script tests 55 pass; `check-game-app-size` at ceiling;
`check-test-seams` PASS; `check:provenance` PASSED;
`check:seam-bundle` PASS. New unit tests: 10/10.

Probe (before code): a scratch
`src/game/coldtrail/screen-module.tsx` importing the screen contract
passed `lint:arch` (feature area game/coldtrail -> domain is legal);
the probe file was deleted after the run.

## Planted failures (plant -> FAIL -> revert -> PASS)

- P1 `eager: true` in the screen glob -> seam test FAIL
  ("keeps the glob lazy"); reverted -> 10/10 pass.
- P2 duplicate-id throw disabled -> test FAIL
  ("throws on a duplicate screen id"); reverted -> pass.
- P3 `contract.ts` importing `ColdTrailHost.tsx` -> `lint:arch` FAIL
  ("Upward import: domain (layer 2) must not import feature
  (layer 5)"); reverted -> lint green.
- P4 a domain `screen-module.ts` dynamic-importing the host ->
  `lint:arch` FAIL (same upward-import error); removed -> green.
- P5 fixture skip disabled -> discovery test FAIL (fixture leaked);
  reverted -> pass.

## Notes

- Workers Builds does not run on PR heads.
- No stub or source-reading test repoints were needed: no file was
  moved or renamed, and no existing test references the new paths.
- Follow-ups: migrate the detective pair into character folders;
  TD-06.19c wires the composer and adds host screen-modules.

## Graph

- Add node: screen-and-character seam (TD-06.19a) — contracts at
  `src/game/screens/contract.ts` and `src/game/characters/contract.ts`,
  registries at `src/game/characters/registry.ts` and
  `src/routes/-game-app/screen-registry.ts`.
- Edge: seam `depends-on` TD-04 layer map (647beb3f / #641, #642).
- Edge: TD-06.19c `depends-on` this seam.
