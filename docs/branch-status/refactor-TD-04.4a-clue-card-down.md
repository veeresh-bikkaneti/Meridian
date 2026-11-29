# Branch status — refactor/TD-04.4a-clue-card-down

- **Branch:** `refactor/TD-04.4a-clue-card-down`
- **Base:** `main` @ `647beb3fdac43dcac9e8984accfd9a29b456e024` (TD-04 #641; no extra merge needed)
- **PR:** #643 (draft) — `refactor(ui): ClueCard and Rise move down to components/ui (TD-04.4a)`
- **Goal:** the clue card subjects reuse lives in shared UI, so subjects stop reaching into the GeoDetective screen. (TD-04.4a.)

## Done

- **G1 — move (commit `60f83951`).** `rise.tsx` (Rise + `CLUE_RISE_DELAY_MS`, react only) and `clue-card.tsx` (ClueCard, imports `./rise`) created verbatim; LoopScreen definitions deleted, imports added; SubjectCase/JournalsCase repointed; new render test `clue-card.test.ts` (locked vs revealed aria-label, 3/3). The 2 baseline rows and the motionmaxxing M2 repoint rode in this commit — the baseline multiset test and the M2 source reads fail on the old paths the moment the code moves, so green-at-every-commit forces them in-commit (TD-04.3 precedent).
- **G3 — ratchet (commit `b00d3d52`).** `LIMITS.noUpwardImport` 12 → 10 + doc comment + wave-test pins.
- **G4 — break-probes.** Probe A (broken Rise export → clue-card + animate tests FAIL), B (stagger 255 → 999 → M2 stagger FAILs), C (ClueCard `index + 1` → M2 index test FAILs). All reverted; 35/35 PASS after.
- **Planted failures P1–P4.** P1 FAIL (tsc TS2459 + arch), P2 FAIL (arch upward import), P4 FAIL (wave test) — all reverted green. P3 did NOT fail: `layer/no-reexport` file scope excludes `src/game/**`; control plant in SubjectCase FAILs. Scoping gap recorded in the PR body; widening the rule is out of this slice.
- **Gates at every head:** tsc/arch/nav 0, unit 4878/0, provenance PASSED, lint-cards GATE PASSED, seam-bundle PASS, composer 2259/2259, noRawIo 0, shell-ban 1, entry 321,079 → 321,099 B (limit 323,865; base 321,088; delta +11 B).
- **Narrow e2e:** geodetective + math-subject + journals-subject + detective-flag + motionmaxxing — 42 passed + the same 3 failures on base `647beb3f` and head `b00d3d52`, pass/fail sets identical test-by-test. No regression.

## Before → after

- Rows: noUpwardImport 12 → 10 (the 2 LoopScreen rows cured; 10 remain for later TD-04 slices). noRawIo 0 → 0. LIMITS 12 → 10.
- Lines: `LoopScreen.tsx` shrinks by the moved definitions; `src/components/ui/` gains `rise.tsx`, `clue-card.tsx`, `clue-card.test.ts`. Total diff G1: +183/−90.

## Open questions

- `layer/no-reexport` does not cover `src/game/**` (P3 finding). Owner question from TD-06.4 (whole-tree vs screens-only ban) still open; this slice does not widen the rule.
- The 10 remaining baseline rows belong to later TD-04 slices (TD-04.4b/c and beyond).
- `AGENTS.md` §12 still names `src/subjects/shared/years.ts`; branches do not edit that file.

## Next step

Reviewer re-checks the PR head; the owner merges per-PR on his word only. This seat does nothing further unless a fix brief arrives. Never merge, never mark ready.

## Graph

- Nodes: `src/components/ui/rise.tsx` (new, layer 4), `src/components/ui/clue-card.tsx` (new, layer 4), `src/components/ui/clue-card.test.ts` (new test).
- Edges: `src/components/ui/clue-card.tsx` `depends-on` `src/components/ui/rise.tsx`; `src/components/ui/rise.tsx` `supersedes` the Rise definition formerly in `src/game/loop/LoopScreen.tsx` (path only — same module); `src/components/ui/clue-card.tsx` `supersedes` the ClueCard definition formerly in `src/game/loop/LoopScreen.tsx` (path only — same module).
