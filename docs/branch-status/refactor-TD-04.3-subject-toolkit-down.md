# Branch status — refactor/TD-04.3-subject-toolkit-down

- **Branch:** `refactor/TD-04.3-subject-toolkit-down`
- **Base:** `main` @ `2133b66192aaf59c90fb098e185b921b1f5c939e` (TD-04.2 #639 merged; no extra merge needed)
- **PR:** #640 (draft) — `refactor(subjects): the shared subject toolkit moves down so subjects stop importing up (TD-04.3)`
- **Goal:** move the shared subject pieces (answers, clue types, registry types, celebration text) to a lower shared folder everyone can import. Imports point down only. Nothing is exempted. (TD-04.3, owner ruling 2026-11-28.)

## Done

- **G1 — kit folder (layer 1).** `src/subjects/kit/` holds `types.ts` (five registry types), `answer.ts`, `years.ts`, `clue-scene-types.ts` (`git mv`). `classify()` rule + LAYERS owns + `ARCHITECTURE.md` owns line. Permanent cases in `scripts/layer-rule.test.mjs`. 39 baseline rows deleted in-commit. Commit `7a86ca5e`.
- **G2 — celebration copy (layer 4).** Moved to `src/components/ui/celebration-copy.ts`; `CharacterName` to `src/components/ui/character-name.ts` (no re-export). 16 references updated. 9 baseline rows deleted. Commit `a555a393`.
- **G3 — ClueScene (layer 4).** `ClueScene.tsx`, `clue-scene-kinds-a…e.tsx`, `clue-scene-easing.ts` + 2 tests to `src/components/ui/clue-scene/`. No upward import from shared UI (verified before moving). 5 baseline rows deleted. One fix attempt: `fair-share-lose-path.test.ts` read ClueScene by old path. Commit `a181bd42`.
- **G4 — baseline + ratchet.** `LIMITS.noUpwardImport` 80 → 27, wave-test pins updated. Commit `2f3f4832`.
- **Gates at every head:** tsc/arch/nav 0, unit 4876/0, provenance PASS, lint-cards GATE PASSED, entry gzip 321,054–321,084 B (limit 323,865), composer 2259/2259, noRawIo 0, shell-ban 1.
- **Narrow e2e:** `celebration` + `math-subject` projects and `math-clue-scene.desktop.spec.ts`, 22/22 on head `2f3f4832` and 22/22 on base `2133b661`, pass sets identical test-by-test.
- **Planted failures P1–P6:** all run, observed, reverted (transcripts in the PR body).

## Corrections to the brief's forecasts

- Final count 27, not 26: `SubjectPicker.tsx:66` imports `listReleasedSubjects` (runtime) from `../registry` — that row stays.
- `SubjectLoader` stays in `registry.ts` (zero importers, internal to discovery).
- The brief's importer count missed 4 sibling-relative `./answer` imports and 2 test files; all retargeted.

## Open questions

- The remaining 27 baseline rows (SubjectCase ×6, LoopScreen ×11, TrailScreen ×4, SubjectPicker ×4, ReadAloudPrefSettings ×1, grandpa-coffee-run ×1) belong to a later TD-04 PR; listed in the PR body.
- `src/build-board/kanban.json` has an `owns` entry naming `src/subjects/shared/ClueScene.tsx`, stale once this merges. The file is locked — integrator follow-up; it was restored untouched after a sweep briefly rewrote it.
- `AGENTS.md` §12 still names `src/subjects/shared/years.ts`; branches do not edit that file.

## Next step

Reviewer re-checks head `eed76020` (code head `2f3f4832`; this commit is docs-only); the owner merges per-PR on his word only. This seat does nothing further unless a fix brief arrives. Never merge, never mark ready.

## Graph

- Nodes: `src/subjects/kit/` (new folder, layer 1), `src/components/ui/celebration-copy.ts` (moved), `src/components/ui/character-name.ts` (new), `src/components/ui/clue-scene/` (new folder, layer 4).
- Edges: `src/subjects/kit/types.ts` `documents` the registry types formerly in `src/subjects/registry.ts`; `src/components/ui/clue-scene/ClueScene.tsx` `supersedes` `src/subjects/shared/ClueScene.tsx` (path only — same module).
