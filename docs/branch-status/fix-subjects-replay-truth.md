# fix/subjects-replay-truth — branch status

**Task:** Slice 2 of the Why Learn fix programme — "Replay tells the truth" (issue #691). Owner report, 2026-12-08: in a subject case's setup phase the "Replay the film" control renders but is a proven no-op — a stylesheet rule (Stream W Item 16) switches off every scene animation in that phase, so the click remounts the drawing to the identical still. Owner ruling Q5: the Replay control shows only when an animated motion exists to replay; every question must carry at least an animation (audio optional on top). Built on `origin/main` `873f0b1e`. Draft PR only — the owner merges.

**Scope:**
- `src/styles.css`: the setup-phase freeze comes out — the setup phase gets its film back (the answer-blind draw-in of the givens only; grouping/counting stays solved-only). Item 16's arrival-blank defect is answered at the root instead of by freezing: the scene's existing off-screen/hidden-tab pause holds the film until it is on screen, the stagger stays short, and every element's resting state is the final frame. The setup-phase counting-tick guard stays (ticks are the derivation; they remain solved-only).
- `src/components/ui/clue-scene/ClueScene.tsx`: the Replay control renders only when the rendered film actually carries animations — measured on the mounted drawing after every (re)mount, on top of the existing reduced-motion rule (never offered when nothing can move).
- Tests: `clue-scene.test.ts` pins extended to the setup phase (no setup freeze in the stylesheet; the Replay gate is the measured one); new Playwright spec `tests/e2e/clue-scene-replay-truth.desktop.spec.ts` probes the coin case's setup film on arrival and after a Replay click, plus a solved-phase regression probe.
- Animation audit (Q5, second half): every subject item across all 6 subjects x 3 age bands enumerated from the shipped records and scene registries by script, classified (a) animated scene, (b) audio only, (c) neither; the gap list is filed as its own issue. No animations are authored for the gaps in this slice.

**Status:** Built and gated locally on `873f0b1e` + this branch's commits.
- Work issue filed: #691.
- Gates: typecheck clean; `lint:arch`, `lint:nav` clean; `lint:subjects` GATE PASSED; `lint-cards` GATE PASSED; e2e registration PASS (271 specs). Entry JS gzip 322,642 B vs 322,648 B measured on an `origin/main` build the same way (Δ −6 B, entry-neutral; cap 323,865 B).
- Unit: clue-scene suites 53/53; subjects-area suites 145/145; full `npm test` — 3,776 pass, 0 fail.
- Draft PR: #693 (head recorded in the PR body thread as commits land).
- E2E (this branch's build, workers=1, hermetic): new `clue-scene-replay-truth.desktop.spec.ts` 2/2; `math-clue-scene.desktop.spec.ts` (full 7-10 walk) pass; `physics-clue-scene-710.desktop.spec.ts` pass; `math-clue-scene.reduced.spec.ts` 2/2; `subject-progress-resume.desktop.spec.ts` 3/3.
- Runtime probe (built page, coin case, desktop): setup arrival 43 named / 43 running; after a Replay click 43 running with the youngest animation clock at ~100 ms (the film visibly restarts); solved phase 59 named / 58 running (no regression).
- Plant proof: with the setup freeze re-applied in a throwaway edit, the new unit pin fails and the new e2e setup test fails (the solved test still passes); freeze reverted, unit 53/53 and e2e 2/2 pass again.
- Animation audit done: 131 items enumerated by script — 98 (a) animated (all 98 also carry narration), 0 (b) audio only, 33 (c) neither. Gap list filed as issue #692. Per subject x band (animated of total): Math 22/13/2 of 22/28/3; Physics 12/9/3 of 12/9/3; Chemistry 5/8/3 of 5/8/3; General Knowledge 4/3/2 of 5/3/2; Social Studies 4/5/3 of 4/5/3; Journals 0/0/0 of 8/7/1.

**Still open:**
- Review pipeline runs separately; the owner merges. The gap items in #692 are not authored in this slice.
