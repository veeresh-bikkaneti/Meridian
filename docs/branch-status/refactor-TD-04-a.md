# Branch status — refactor/TD-04-game-pieces-down (PR A)

- **Branch:** `refactor/TD-04-game-pieces-down`
- **Base:** `359e71baccc8f3e8ce283ee6a198f71d37ee18d4` (origin/main; TD-04.2 #639 + TD-04.3 #640 on main)
- **PR:** draft, opened from this branch (PR A of TD-04; PR B opens only after this merges)
- **Goal:** G1 of TD-04 — move the shared game pieces LoopScreen/TrailScreen depend on down to shared-ui (layer 4), so their upward imports disappear. `noUpwardImport` 27 → 12. The remaining 12 rows are PR B's (SubjectCase/ClueCard/subject config + age-profile/card-film imports).
- **Work tree note:** built in `~/workspace/td-04-a/repo` instead of a /tmp clone (/tmp is a 512M tmpfs that cannot hold this repo + node_modules); same clean-tarball discipline.

## Done
- Moved to `src/components/ui/`: SoundToggle, grade-chip, hint-logic, hint-panel (+test), pack-shelf, place-name, scroll-cue (+test), share-button, storyteller, grandpa-coffee-run (+css), LoopMap, loop-map-boundary — plus the dependency chain they pull: comet-emblem, comet-greetings, comet-greeting, comet-mascot (+css), grandpa-tour (+test), grandpa-direction, grandpa-ask (+test), grandpa-mascot (+test), storyteller-lines, storyteller-audio-guards (+test). Every importer rewritten; no re-export shims.
- A3 cured: site-footer's lazy import of grandpa-coffee-run is now a same-folder import.
- Registry row cured: `src/subjects/registry.ts` moved into `src/subjects/kit/` (content layer 1); the glob widened to `../*/index.ts`; SubjectPicker imports `../kit/registry`.
- Baseline: exactly the 15 cured rows deleted from `eslint/layer-baseline.json` (27 → 12, deletions only). `LIMITS.noUpwardImport` 27 → 12 in `scripts/test-regression-wave.mjs`.
- Source-reading pins updated to the new paths (bounded-text registry, lint-cards tier-3 list, check-test-seams, detective-gate pattern, motionmaxxing/a11y/webgl2/registry/pack-shelf/scroll-cue pins).
- Default taken (flagged): LoopMap's type-only re-export of `TrailEvidenceMark`/`TrailEvidenceRing` is banned by `layer/no-reexport` in `src/components/**`; its only consumer was `src/game/loop/trail-evidence.test.ts`, a 15-line test pinning exactly that re-export. Re-export and pin test deleted; type identity is enforced by tsc at LoopMap's own import from the defining module. Type-only — no runtime behaviour change.

## Gates (head tree)
- `npm run typecheck` clean; `npm test` 3562 passed / 0 failed (final head run); `npm run lint:arch` + `lint:nav` clean at `--max-warnings 0`; layer/baseline/regression/detective unit tests 59/59.
- Entry JS gzip 321,074 B ≤ 323,865 B limit; game-app.tsx 2,259 lines = ceiling (untouched); noRawIo 0; shell-ban 1.
- Planted failures (run, captured, reverted): P1 old-path import → TS2307; P2 ui→game upward import → layer/no-upward-import; P6 `export * from` in ui → layer/no-reexport.
- Narrow e2e (base vs head, same specs): shared-shell-adoption.desktop, math-subject, journals-subject, celebration = 25 passed / 1 failed on BOTH base and head — the one failure is the same journals-subject Lincoln Memorial test on pristine base (local-only, pre-existing); detective-flag project 2/2 on both. Zero differences.

## Open
- PR B (`refactor/TD-04-imports-to-zero`, the last 12 rows + TD-07.2 hard zero) — opens only after this PR merges.

## Next
- Reviewer seat, then the owner's merge word. Workers Builds does not run on PR heads.

## Graph
Graph delta (repo §7 — `docs/knowledge/graph.json` not edited on branches): module relocations only, no concept nodes added or removed. Edges that change endpoints: LoopScreen/TrailScreen → LoopMap, loop-map-boundary, SoundToggle, grade-chip, hint-logic, hint-panel, pack-shelf, place-name, scroll-cue, share-button, storyteller (now `src/components/ui/`); site-footer → grandpa-coffee-run (now `src/components/ui/`); SubjectPicker → registry (now `src/subjects/kit/registry.ts`); the moved modules' own dependency edges follow them into `src/components/ui/` (comet-*, grandpa-*, storyteller-* chain). One edge removed: LoopMap ⤏ trail-evidence type re-export (importers use the defining module directly).
