# Branch status: refactor/TD-04.4b-settings-pieces-down

## Status

**SUPERSEDED by PR #642 (merged 2026-11-29 13:54 CST as 0b7fddef).** Do not merge this PR. Main now has noUpwardImport **0** and the four modules already live in `src/components/ui/`. This branch is based on 647beb3f and conflicts with main (mergeable: false, dirty). Closing is Veeresh's call; I never close.

## What #642 did (verified live on main 0b7fddef)

- ReadAloudPrefSettings → `src/components/ui/ReadAloudPrefSettings.tsx` (directly under ui/, NOT ui/age-profile/)
- AgeBandControl → `src/components/ui/AgeBandControl.tsx` (directly under ui/)
- reset-history-control → `src/components/ui/reset-history-control.tsx` (same as this PR)
- card-film → `src/components/ui/card-film.tsx` (same as this PR, alias fix included)
- Importers updated (SubjectPicker, SubjectCase, use-age-profile-host all use `@/components/ui/...`)
- noUpwardImport **0**, LIMITS **0**, baseline empty.
- Tests NOT moved (age-band-control.test.ts, read-aloud-settings.test.ts stay in src/components/age-profile/; card-film.test.ts stays in src/components/).

## What this PR uniquely has (not on main)

- ReadAloudPrefSettings/AgeBandControl in `ui/age-profile/` (conflicts with main's `ui/` layout — merging would duplicate the modules).
- The 3 test files moved to ui/ (main left them in place).
- A few more comment-path updates (hero-overlays, home-v5.css, detective-degradation say ui/card-film.tsx here; still card-film.tsx on main).
- Baseline 8 / LIMITS 8 (stale vs main's 0).

## Why not merge main into this branch

Merging 0b7fddef would discard this branch's core changes (the modules are already moved on main, in a different layout for 2 of them) and leave duplicates. The goal (noUpwardImport −4, 12 → 8) is already exceeded on main (12 → 0). The right action is to close #646 as superseded.

## Goal

Move the age, read-aloud, reset-history and card-film controls into `src/components/ui/` so Subjects screens stop importing a higher layer. Gate: noUpwardImport −4 (12 → 8).

## Numbers (base → head)

| Measure | Base (647beb3f) | Head (ecf7b493d) |
|---|---|---|
| noUpwardImport | 12 | **8** |
| noRawIo | 0 | 0 |
| shell-ban | 1 | 1 |
| composer lines (src/routes/-game-app.tsx) | 2,259 | 2,259 |
| GAME_APP_SIZE_CEILING | 2,259 | 2,259 |
| entry gzip | 321,073 B | **321,073 B** (limit 323,865 B, 2,792 B spare) — delta **0 B** |

## Commits

1. `ecf7b493d` `refactor(ui): read-aloud, age band, reset-history and card film move down to components/ui (TD-04.4b)` — 26 files, 47 insertions, 51 deletions. One atomic commit: G1 (move) + G2 (4 rows) + G3 (LIMITS 12→8) + G4 (test repoints) are interdependent for the gates (the move alone leaves the baseline stale and the source-reading tests pinned to old paths).
   - Renames (all R≥90): ReadAloudPrefSettings R100, AgeBandControl R100, age-band-control.test.ts R97, read-aloud-settings.test.ts R96, card-film.test.ts R98, card-film.tsx R99, reset-history-control R100.
   - card-film.tsx:3 relative import `../hooks/use-prefers-reduced-motion` → alias `@/hooks/use-prefers-reduced-motion`.
   - test-regression-wave.test.mjs ratchet stubs updated 12 → 8 (entries(12) → entries(8), "13 > 12" → "9 > 8").

## Gates (head ecf7b493d)

- typecheck: PASS
- npm test: **3,562/3,562, 0 fail**
- lint:arch: PASS (max-warnings 0)
- lint:nav: PASS (max-warnings 0)
- layer tests (layer-rule, layer-baseline, test-regression-wave, check-game-app-size): **54/54**
- check-game-app-size: 2,259/2,259
- check-test-seams: PASS
- check:provenance: PASSED
- build:pages + check:entry-size + check:seam-bundle: PASS (entry 321,073 B)

## Break-probe (rule 8)

Renamed the ReadAloudPrefSettings export → moved read-aloud-settings.test.ts FAILED (4 subtests); reverted → 4/4 PASS. The moved test exercises the moved module; the resolve hook still intercepts.

## Planted failures (all FAIL while planted, PASS after revert)

- P1 restore `@/components/card-film` in SubjectPicker → typecheck FAIL ("Cannot find module '@/components/card-film'"); reverted → PASS.
- P2 card-film imports `@/components/choose` → lint:arch FAIL ("Upward import: shared-ui (layer 4) must not import feature (layer 5)"); reverted → PASS.
- P3 card-film-media.test.ts back at `src/components/card-film.tsx` → test FAIL (1 fail, 0 pass — readFileSync throws ENOENT, not a vacuous pass); reverted → PASS (1/1).
- P4 raise LIMITS 8 → 9 → test-regression-wave.test.mjs FAIL (1 fail: "archVerdict: at the ratchet passes, one over fails"); reverted → 16/16 PASS.

## Narrow e2e (base vs head, only differences count)

- Head (ecf7b493d): **27 passed, 3 failed** (9.1 min). The 3 failures are all in ask-age-first.spec.ts: :201 "no band: Resume your case asks first", :227 "band set: no ask on the Why Learn path or on resume", :257 "backing out of the resume ask writes nothing and starts nothing".
- Base (647beb3f): **27 passed, 3 failed** (11.6 min) — the SAME 3 tests fail on base. **Pre-existing, not a regression. No e2e differences between base and head.**
- home-hero-trekker.desktop.spec.ts --project=desktop: head **5 passed, 0 failed** (58.5s); base **5 passed, 0 failed** (56.2s). No differences.

## Open questions

- None. The 3 ask-age-first e2e failures are pre-existing on base (same 3 tests, same counts); no e2e differences between base and head. Entry gzip delta is 0 B.

## Notes

- Workers Builds does not run on PR heads.
- No behaviour or copy change. No re-exports. ReadAloudPrefPrompt, AgeAskGate and other age-profile pieces were not moved.
- The first commit (7e56ffb02) contained only the 7 renames — the `git add` failed on the old (moved) paths, so the modified files were unstaged. Amended (local, unpushed) into ecf7b493d. Lesson: after `git mv`, stage by the NEW paths only.
- `.loop/` (goals, architecture, log) is untracked and excluded via `.git/info/exclude`; it is not part of the PR.
