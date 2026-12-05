# TD-06.20a — boot effects and journal prefetch move into hooks

Branch: `refactor/TD-06.20a-boot-hooks` · Base: `0c00dfd6` (origin/main, TD-06.19d merged)

## What moved

| Piece | From | To |
| :--- | :--- | :--- |
| SFX autoplay gate + boot palette effects | `src/routes/-game-app.tsx` | `src/routes/-game-app/use-boot-effects.ts` (`useBootEffects`) |
| bfcache (pageshow) close effect | `src/routes/-game-app.tsx` | `use-boot-effects.ts` (`useBfcacheHomeReset`); the reset callback stays in the composer |
| Journal prefetch effect + warmed-ids ref | `src/routes/-game-app.tsx` | `src/routes/-game-app/use-journal-prefetch.ts` (`useJournalPrefetch`) |

One file, two boot hooks: the bfcache reset needs state created further
down GameApp (loop state, the age-profile host's `clearAgeAsk`), so a
single combined hook could only be called at the pageshow slot — which
would move the audio gate and palette after the play-main-props,
map-mode and age-profile effects. Two hooks keep today's exact effect
order. The crash-watchdog ready signal stays in the composer
(`scripts/check-test-seams.mjs` pins `__meridian_ready` to that file).

## Numbers

| Measure | Base | Head |
| :--- | :--- | :--- |
| composer lines / ceiling | 1,379 / 1,379 | 1,238 / 1,238 |
| noUpwardImport / noRawIo | 0 / 0 | 0 / 0 |
| shell-ban entries | 1 | 1 |
| entry JS gzip | 321,227 B | 321,242 B (+15 B) |
| `npm test` | 3,667 tests (base run overlapped the extraction; see log) | 3,676 tests, all passing after the palette repoint |
| narrow e2e (journal, game-sfx, crash-watchdog, pwa) | 20 passed, 2 failed | 20 passed, 2 failed — the same two |
| shared-shell-adoption desktop spec | 3 passed | 3 passed |

The two e2e failures are identical on base and head (zero differences):
game-sfx:129 (loop-map not visible within 30 s on this throttled VM)
and crash-watchdog:164 (telemetry record count raced). Both are
local-only; CI is the decisive run for them.

## Gates (head)

- `npm run typecheck` clean · `npm run lint:arch` clean · `npm run lint:nav` clean (0 warnings)
- `node scripts/check-game-app-size.mjs` PASS (1,238 at the 1,238 ceiling)
- `node scripts/check-test-seams.mjs` PASS, no edit to that file
- script tests 56/56 · `npm run check:provenance` PASSED on the pushed range
- `npm run build:pages` green; `check:entry-size` PASS; `check:seam-bundle` PASS
- Workers Builds does not run on PR heads.

## Source-test repoints (moved-module rule)

The bfcache pins in `src/subjects/shared/ask-age-first.test.ts` and
`src/subjects/shared/case-navigation.test.ts` read the `onPageShow`
region from the composer; they now read the handler from
`use-boot-effects.ts` and the four reset calls from the composer's
`restoreHomeOnBfcache` region. Break-probes: removing `restoreHome();`
from the hook fails both files (2 fails); removing `clearAgeAsk();`
from the composer callback fails ask-age-first (1 fail); reverted,
both files pass 38/38. The palette pin in
`src/game/palette-preference.test.ts` ("game-app wires the toggle
hosts and the boot apply") now reads the apply call from
`use-boot-effects.ts` and asserts the composer calls `useBootEffects()`;
probe: removing the apply from the hook fails it (1 fail), reverted
12/12. The ceiling pin in `scripts/check-game-app-size.test.mjs`
follows the measured count (1379 → 1238, test renamed "after
TD-06.20a" per its own convention).

## Planted failures

- P1 (+1 composer line): `check-game-app-size` FAIL — "1,239 lines, 1
  over the 1,238 ceiling — shrink it, do not raise the ceiling" →
  revert PASS.
- P2 (prefetch deps `[roundActive]` → `[run, loopOpen]`):
  use-journal-prefetch test FAIL — "run-identity churn mid-round never
  re-resolves and never aborts" → revert PASS (5/5).
- P3 (drop `{ once: true }` from both audio-gate listeners):
  use-boot-effects test FAIL — "pointerdown listener carries
  { once: true }" → revert PASS (4/4).

## Graph

No graph nodes added: the hooks are discoverable from the composer's
imports and this file. (Integrator: fold in only if a lookup need appears.)

## Next step / open questions

- Next: panel review of the PR tip, then the owner's merge word.
- Open questions: none. Default taken: the brief's ~350-line size
  target is read as the extraction size (moves+glue ≈ 250 in commit 1);
  the G3-mandated unit tests land as their own commit.
