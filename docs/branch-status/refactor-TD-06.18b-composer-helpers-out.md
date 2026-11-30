# TD-06.18b — remaining composer helpers leave the game file

Branch: `refactor/TD-06.18b-composer-helpers-out` · Base: `bb739aca`
(facts re-measured on the base; every briefed number matched).

## Done

The rest of the composer's top-level helpers moved verbatim out of
`src/routes/-game-app.tsx` into modules beside it in
`src/routes/-game-app/`: `SessionLoadingFallback`
(`-session-loading-fallback.tsx`), the story / on-device model
cluster (`story-rewrite.ts`: `ModelAvailability`, `NanoSession`,
`LanguageModelGlobal`, `isLanguageModel`, `readLanguageModel`,
`asAvailability`, `modelAvailability`, `readCachedStory`,
`writeCachedStory`, `askRewrite`, `revealStory`), the picker `Menu`
type (`menu.ts`), `globeTierSplitFor` (`globe-tier-split.ts`), and
`BAND_LABELS` / `startNoticeTarget` (`start-notice.ts`). The story
cluster drives the platform storage port (layer 3), so the domain
(layer 2) cannot hold it; the composer is every module's only
consumer. No logic change: the composer keeps only `GameApp`, its
imports, and the `__meridian_ready` global (check-test-seams pin
untouched). The two orphan JSDoc blocks at the composer's tail stay
for TD-06.19b. The composer's story-ai lookalikes were NOT unified:
`src/game/story-ai.ts` keeps its own cache, and
`use-shell-router.ts` keeps its own `Menu` type.

One name adjustment, forced by the repo's route scanners (see the
fix commit): the sitemap scan in `scripts/static-wellknown.test.mjs`
skips only dash-prefixed file names when it enumerates page routes,
so the fallback module carries the dash prefix inside the already
dash-prefixed folder — `-session-loading-fallback.tsx`. The route
tree is unchanged (`git diff src/routeTree.gen.ts` empty). The shell
registry's `session-loading` row retargets to the module's new home
(the established extraction pattern), and the page-width token pin
in `shared-shell.test.ts` follows the fallback's section root
there, as the TD-06.4 pin followed its class.

A cycle guard joins the modules: `no-composer-import.test.ts` fails
if any file under `src/` except `src/routes/index.tsx` imports the
composer module itself (`@/routes/-game-app`, `@/routes/-game-app.tsx`,
or a relative path resolving to it). Subpaths are not flagged.
`lint:arch` has no cycle rule — shell → shell is layer-legal — so
this test is the guard (follow-up from the TD-06.18a review).

## Numbers

| Measure | Base | Head |
| :--- | ---: | ---: |
| Composer lines (`wc -l src/routes/-game-app.tsx`) | 2,045 | 1,880 |
| `GAME_APP_SIZE_CEILING` | 2045 | 1880 (= measured) |
| Entry JS gzip | 320,734 B | 320,670 B (−64 B; limit 323,865 B) |
| noUpwardImport rows | 0 | 0 |
| noRawIo rows | 0 | 0 |
| shell-ban rows | 1 | 1 |
| `npm test` (src suite) | 3,580 pass | 3,588 pass (+8 new) |
| `npm test` (scripts suite) | — | 1,325 tests, 0 fail |

Gates on the head: typecheck PASS; lint:arch PASS (0 warnings);
lint:nav PASS (0 warnings); script tests 55/55 (layer-rule,
layer-baseline, test-regression-wave, check-game-app-size);
check-game-app-size PASS; check-test-seams PASS; check:provenance
PASS; build:pages PASS; check:entry-size PASS; check:seam-bundle
PASS; lint-cards GATE PASSED; `git diff src/routeTree.gen.ts` empty.

New tests beside their modules: `start-notice.test.ts` (3 tests —
same-region band label, other-region place label, Globe label) and
`story-rewrite.test.ts` (4 tests — missing, empty/whitespace, and
throwing-store cache reads all return null; a written story reads
back), plus `no-composer-import.test.ts` (the cycle guard). The
tests load the real modules through the repo's resolve-hook pattern
(run-storage.test.ts) because the module graph uses `@/` specifiers.

Repoint (#641 lesson): `game-app-lazy-boundary.test.ts` pinned the
fallback's `role="status"` + spinner inside a composer segment
ending at `type ModelAvailability`. The segment now reads
`-session-loading-fallback.tsx` (a file holding only the component,
so the whole file is the segment); the three `<Suspense
fallback={...}>` call-site pins stay on the composer. Break-probe:
scratching `role="status"` to `role="presentation"` in the new file
made the lazy-boundary suite FAIL (20 pass / 1 fail); reverted →
PASS. No resolve-hook stub keys on the composer or on any moved
name (grep over `nextResolve` / `mock.module(` / source-reading
tests), and `check-test-seams.mjs`'s `__meridian_ready` pin still
points at the composer, which still holds the signal.

## Planted failures (plant → FAIL → revert → PASS; exact commands)

- P1: `echo '// plant' >> src/routes/-game-app.tsx` →
  `node scripts/check-game-app-size.mjs` FAIL ("game-app.tsx has
  1,881 lines, 1 over the 1,880 ceiling — shrink it, do not raise
  the ceiling", exit 1); reverted → PASS ("1,880 lines, at the
  1,880 ceiling").
- P2: ceiling raised to 1881 in `scripts/check-game-app-size.mjs` →
  same command FAIL ("ceiling 1,881 is higher than the real count
  1,880 — lower the ceiling to the real count (no silent raising)",
  exit 1); reverted → PASS.
- P3: `startNoticeTarget` scopes swapped in `start-notice.ts` →
  `node --experimental-strip-types --test src/routes/-game-app/start-notice.test.ts`
  FAIL (0 pass / 3 fail; e.g. actual `{ label: 'Medium', scope:
  'region' }` where band was expected); reverted → 3/3 PASS.
- P4: `import { GameApp } from "@/routes/-game-app";` appended to
  `src/routes/-game-app/run-storage.ts` → the forbid-import test
  FAIL (0 pass / 1 fail: `routes/-game-app/run-storage.ts imports
  "@/routes/-game-app" — modules beside the composer must not
  import the composer itself (import cycle); import the extracted
  module's subpath instead`). `npm run lint:arch` on the planted
  tree exits 0, as expected — it is NOT the proof. Reverted → guard
  PASS (1/1).
- P5: `readCachedStory` made to throw on a null/empty cache in
  `story-rewrite.ts` →
  `node --experimental-strip-types --test src/routes/-game-app/story-rewrite.test.ts`
  FAIL (1 pass / 3 fail — missing, empty, and unreadable cases);
  reverted → 4/4 PASS.

## Narrow e2e (local, base vs head — only differences count)

Same commands on both trees (head = this branch; base = a pristine
`bb739aca` worktree with its own build), Chromium from the local
Playwright cache, `--workers=1` under the VM's e2e lock:

- `tests/e2e/shared-shell-adoption.desktop.spec.ts --project=desktop`:
  head 3/3 PASS; base 3/3 PASS. No difference.
- `--project=geodetective --project=coldtrail --project=storyteller`:
  head 39 passed / 3 failed in 18.5 min. The 3 failures —
  `geodetective.spec.ts:378` (reload mid-game resumes without
  re-dealing), `geodetective.spec.ts:466` (leave and return; reload
  doesn't hijack), `storyteller.spec.ts:447` (figure tap pauses and
  resumes the narration) — were then run on the pristine base: all
  3 FAIL identically there (and :378 was also observed failing in
  the base's own full run before a runtime restart cut it short).
  No head-only failures: no differences. These are this VM's known
  local environment pattern; CI carries the verdict per the repo's
  testing-on-a-budget rule. Workers Builds does not run on PR heads.

## Graph

- Adds nodes: `src/routes/-game-app/-session-loading-fallback.tsx`,
  `src/routes/-game-app/story-rewrite.ts`,
  `src/routes/-game-app/menu.ts`,
  `src/routes/-game-app/globe-tier-split.ts`,
  `src/routes/-game-app/start-notice.ts` (modules) — each documents:
  game-app-map step 18b; depends-on: the composer
  `src/routes/-game-app.tsx` (sole consumer). story-rewrite
  additionally depends-on `src/platform/storage/*` and
  `src/game/rewrite`; globe-tier-split on `src/lib/globe-tier-split`;
  start-notice on `src/game/run` + `src/game/tier-filter` (types).

## Next step / open questions

- Next: reviewer panel on the draft PR.
- Deferred, named in the brief and untouched here: TD-06.19c (no CI
  test runs the real screen-registry glob; `screen-registry.ts:22`
  globs `__fixtures__`; dead `.test` skip checks; screens load
  sequentially at `screen-registry.ts:44-51`) and TD-06.19b (shell
  notices; the two orphan JSDoc blocks at the composer's tail).
- Defaults taken: the fallback module's dash-prefixed file name
  (scanner-forced, above); the cycle guard lives beside the modules
  as `no-composer-import.test.ts` rather than under `scripts/`.
