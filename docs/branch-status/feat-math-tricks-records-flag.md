# Mental Math subject — the trick cluster as its own card (PR #679 rework)

- **Branch:** `feat/math-tricks-records-flag`
- **Base:** `main` @ `641533fa` (merged in by plain merge; the branch
  began at `c5a1b2d7` as records-inside-math)
- **PR:** #679, draft — hard stop at draft; Firefox reviews, the owner
  merges.
- **Goal:** The 9 mental-math trick cases (percent cross-out, Ticket
  Method) live in production code as their own Why Learn subject,
  **Mental Math** (owner ruling, 2026-12-09: mental math is its own
  card, combined with Math Olympiad — "tricks to do math fast" — and
  built to grow). The module ships dark: `released: false`.

## What changed in the rework

- **New subject module** `src/subjects/mental-math/` in the house
  folder pattern: `index.ts` (module, `released: false`), `items.ts`
  (the 9 records as `MENTAL_MATH_RECORDS` + projections),
  `answers.ts`, `validate.ts` (its own validator, wired into both
  prebuild scripts), `records.test.ts`, `case-config.tsx` (plain
  lookups + the `loseReveal` opt-in per the owner's 2026-12-08
  lose-path ruling; no summaries exist, so the hook names none).
- **Ids re-namespaced** `math-number:tricks:*` →
  `mental-math:tricks:*` (ids and `buildsOn` edges). No stored trick
  progress exists anywhere (the old slice never merged or flipped),
  so the rename strands nothing.
- **Math reverts to its shipped 53.** `src/subjects/math/tricks.ts`
  and `tricks.test.ts` are deleted; the case config reads the plain
  `itemsForGroup` / `answerFor` again; `validate.ts` validates
  MATH_RECORDS alone. The frozen-fixture test stands untouched.
- **`mathTricks` flag retired** — it never reached main. The union
  entry and baked default leave `src/lib/flags.ts`, the key leaves
  `public/flags.json`, the catalog row leaves
  `docs/feature-flags.md`. The dark switch is the house one:
  `released: false` → `true` on the owner's word.
- **Picker wiring (one line each):** `PLANNED_SUBJECTS` gains
  `mental-math` right after `math` (the card reads "Coming soon"
  while unreleased); `SUBJECT_ONE_LINERS` gains "Math Olympiad —
  tricks to do math fast"; `SUBJECT_ICONS` gains `Zap`;
  `SUBJECT_CARD_STILLS` stands the card on math's bridge still as a
  placeholder — **Mental Math's own still/film is owed before the
  release flip** (recorded here and in
  `docs/scaling/mental-math-spec.md`).
- **Case 1 two-zero round rides along:** the follow-up of
  `mental-math:tricks:ten-percent-treasure` is 10% of 200 — the
  shells card holds two zeros — so the both-zeros-one-card dialogue
  trigger has data that can fire (playback is the dialogue slice).
- **Docs.** `docs/scaling/math-spec.md` loses its tricks section;
  `docs/scaling/mental-math-spec.md` is the new subject's note
  (mission, the two-round limit, the two-zero round, the standards
  posture, growth-is-data). This file rewritten for the rework.

## Gates (this branch, final head)

- Validators via both prebuild paths: `build:pages` runs prebuild —
  "math records: 53 valid", "mental math records: 9 valid".
- Targeted unit suites: mental-math `records.test.ts` (7 tests:
  validation + namespace + buildsOn closure, 3 per band in pack
  order, answers recomputed from their rules, the Case 1 two-zero
  round, standards posture, dark module posture, math separation) +
  math records/math suites + shared picker/dashboard suites —
  subjects + flags sweep 383/383 pass.
- `npm run typecheck` — clean. `npm run lint:arch` — clean.
  `npm run lint:subjects` — GATE PASSED (mental-math walked as a
  subject; leads include the 9 records).
- `npm run check:provenance` — pass (see PR).
- Entry size: see the [build] comment on the PR (measured on the
  final head; the design lane measured the subject shell at +189 B
  over its base; records ride the lazy subject chunk, never the
  entry set).

## CI cure (2026-12-09)

The first CI run on the reworked head failed `build (22.x)` at the
`npm test` step: 3,796/3,797 passed and one file,
`src/game/loop/loop-screen-animate.test.ts`, was marked failed because
its last test ("reduced motion: the screen still works, zero animation
engaged") generated asynchronous activity after the test ended —
uncaught `ReferenceError: window is not defined` /
`cancelAnimationFrame is not defined`. Root cause: the harness never
unmounted the rendered LoopScreen tree, whose subtree carries live
loops (GrandpaCoffeeRun's rAF run, the clue watchdog timer, Rise
frames); `afterEach` deleted the `window`/rAF globals while that work
was still pending, so it landed on deleted globals. The branch diff
does not touch that file or any loop code — a latent harness leak,
exposed under CI load. Fix (test file only, no assertion changed):
`afterEach` now unmounts every mounted tree before deleting the
globals, so effect cleanups cancel the loops while the globals still
exist. All remaining `build (22.x)` steps (lint:content,
lint:subjects, lint:nav, lint:arch, test:worker, typecheck:worker —
none of which ran in the failed CI run) verified green locally
alongside the full `npm test`.

## Named schema gap (not worked around)

A trick case is a multi-round drag sequence; `AnswerEntry` holds one
question + one follow-up, and no record field holds rounds 3+,
gesture/drag data, or per-misconception dialogue triggers. The
records therefore carry rounds 1–2 only. The full round lists, drag
descriptions and dialogue trigger data land with the trick-stage
description types, as data beside these records — no parallel answer
system was invented here.

## Pending (later slices, each its own PR)

- **Trick stage:** the shared drag stage with Case 6 ("Up, Down, Not
  Home") as the pilot.
- **Dialogue system:** Teacher/Student clips on the misconception
  triggers, Case 6 first. (Open owner question rides here:
  production voice identity.)
- **Card art:** Mental Math's own still/film replaces the math
  placeholder still.
- **Release flip:** `released: true` on the owner's word, after the
  set he wants live is in.
