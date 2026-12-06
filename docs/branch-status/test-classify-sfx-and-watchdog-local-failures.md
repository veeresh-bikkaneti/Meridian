# Branch Status — `test/classify-sfx-and-watchdog-local-failures`

Merge base: `origin/main` at `554b0e86` (`#671`; originally branched from `248fbf8c`).
"Workers Builds does not run on PR heads."

## Classification Table

| Test | Class | Base tally (3 runs) | Head tally (3 runs) | Evidence & Cause |
| :--- | :--- | :--- | :--- | :--- |
| `tests/e2e/game-sfx.spec.ts:131` (was `:129`, `home: card tap fires on gesture-created context; toggle persists and silences`) | **stale precondition** (deterministic 0/3 on base) | 0/3 pass (`:163` `getByTestId('loop-map')` timeout 30s; `:166` click intercepted by `data-testid="age-picker"`) | **3/3 pass** | Missing `meridian.ageProfile.v1` precondition (`ask-age-first` gates `"Resume your case"` on an active profile; second tap opened `age-picker` while Home's card heading satisfied `:158`). Seeded `meridian.ageProfile.v1` in `context.addInitScript`. |
| `tests/e2e/game-sfx.spec.ts:323` (was `:307`, `streak milestone: crossing 10 plays the small cheer`) | **harness flake** (camera settle + far-side globe deal) | 0/3 pass (`:332` `tapHitsMap(page, spot!.x, spot!.y)` returned `false`) | **2/3 pass** (with `settledSpotViewportPoint` alone; loop removed per review) | First random Globe deal projected before camera settle or under HUD/bubble (`tapHitsMap=false`), and `playWin` square-wave C5/E5/G5 masked missing `smallCheer` triangle triad. Added `settledSpotViewportPoint`, filtered to `type === "triangle"`, and polled for the triad. Without a deal-selection loop (removed pending owner ruling), 1/3 runs hit a far-side Globe deal (`Kampung Bukit Baharu, Melaka, Malaysia`, `4,519 km` miss, `9-place streak reset`). |
| `tests/e2e/crash-watchdog.spec.ts:164` (`stale build: the app's refresh UI wins, the watchdog stands down, and the chunk error emits one js_error`) | **intended behaviour change waiting on an owner ruling** | 0/3 pass (`:211` `expect(ingested).toHaveLength(2)` received `1`: `[recovery_outcome(stood_down)]`, no `js_error`) | 0/3 pass (untouched) | `#532` (`5ae217c9`, carried into `src/components/use-run-controller.ts:244-258`) states on purpose that "a first failure stays silent" via `shouldReportChunkFailure` (`src/lib/chunk-recovery.ts:245-270`), while the spec pin rests on the 2026-10-26 owner word. `src/` and `crash-watchdog.spec.ts` left untouched. |

## Stale-Build Divergence Repro (`crash-watchdog.spec.ts:164`)

- **Steps:**
  1. Stub `**/flags.json*` with `observabilityEndpoint`, abort `**/assets/globe-*.js`, and stub `**/build-meta.json` with `buildId: "e2e-different-build"`.
  2. Navigate to `APP_NO_IDLE` (`http://127.0.0.1:4123/Meridian/?idle-ms=3600000`) and click `"Play the globe"`.
  3. Wait for `"A new version of Meridian is available."` and `Refresh` button, then wait 8 s.
- **Expected (per spec `:201-219`):** `ingested` has 2 events: `js_error` (`"Could not load places for Globe..."`) and `recovery_outcome` (`"stood_down"`).
- **Actual:** `ingested` has 1 event: `recovery_outcome` (`recoveryOutcome: "stood_down"`, `whyKey: "recovery_stood_down"`). No `js_error` is emitted.
- **Originating commit:** `5ae217c9` (`#532`, carried into `use-run-controller.ts` in `f5448d85` / `#620`).

## Before → After Numbers

- `game-sfx` full project (`--workers=1`): base **5/7 pass** (`:129` and `:307` failed) → head **7/7 pass** (1/1 full-project run; `:323` is **2/3** in repeat-each=3 when a random Globe deal lands on the far side of the globe).
- `crash-watchdog` full project (`--workers=1`): base **4/5 pass** (`:164` failed) → head **4/5 pass** (unchanged).
- Assertion counts: `tests/e2e/game-sfx.spec.ts` `51 → 51` (triad `for` loop replaced with `expect.poll` over `triad.every(...)`); `tests/e2e/crash-watchdog.spec.ts` `43 → 43`.
- Entry JS gzip: `322,221 B` (measured on `a8fce8d0`, limit `323,865 B`, `0 B` production JS delta vs merge base `554b0e86`).
- `eslint/layer-baseline.json`: `noUpwardImport = 0`, `noRawIo = 0` (unchanged).
- `src/routes/-game-app.tsx` diff vs `origin/main`: empty (`0` lines).

## Gate Results

- `npm run typecheck`: PASS
- `npm run lint:arch`: PASS (0 warnings)
- `npm run lint:nav`: PASS (0 warnings)
- `node --test scripts/layer-rule.test.mjs scripts/layer-baseline.test.mjs scripts/test-regression-wave.test.mjs scripts/check-game-app-size.test.mjs`: PASS (`56/56`)
- `node --test scripts/e2e-telemetry-guard.test.mjs`: PASS (`6/6`)
- `npm run check:provenance`: PASS
- `npm run build:pages && npm run check:entry-size && npm run check:seam-bundle`: PASS (`322,221 B` on `a8fce8d0`)
- Product-break check (`src/routes/-game-app.tsx:929` `playCelebrationSound("smallCheer")` disabled temporarily, then reverted): `game-sfx:323` FAILED (`BROKEN_EXIT=1`, `Timeout 10000ms exceeded while waiting on the predicate` at `:371`).

## Planted-Failure Transcripts

- **P1 (old precondition absent):** On unchanged base (`248fbf8c`), removing the `ageProfile` seed (`game-sfx:129`) failed 3/3 at `:163` (`getByTestId('loop-map')` not found, `age-picker` modal intercepting pointer events), and using `spotViewportPoint` (`game-sfx:307`) failed 3/3 at `:332` (`tapHitsMap` returned `false`). With `settledSpotViewportPoint` alone, `[2/3]` failed at `:371` on a far-side Globe deal (`Pin dropped. 4,519 km. Kampung Bukit Baharu, Melaka, Malaysia missed.`, `9-place streak reset`).
- **P2 (delete one original assertion):** Temporarily replacing `expect(tap.type).toBe("triangle");` in `tests/e2e/game-sfx.spec.ts` reduced `expect(` count by 1 (`52 → 51` before the `expect.poll` refactor); restored.

## Open Owner Questions

1. **PR title / tracking:** No issue or TD id exists for this work. Confirm PR title `test(e2e): classify and stabilise the game-sfx and crash-watchdog local failures` (and whether to file an issue).
2. **`game-sfx.spec.ts:323` far-side Globe deals:** `settledSpotViewportPoint` alone failed 1/3 (`Kampung Bukit Baharu, Melaka, Malaysia`, `4,519 km` miss). Approve either a `commitHit`-style deal loop (burn far-side/occluded deals before seeding `streak = 9`) or switching to a flat/front-hemisphere edition?
3. **`crash-watchdog.spec.ts:164` disposition:** Should `openRun` (`src/components/use-run-controller.ts:244-258`) still emit `js_error` on a first-time `staleBuild` chunk failure, or should `crash-watchdog.spec.ts:164` be updated to expect only `recovery_outcome: "stood_down"` per `#532`?
4. **CI workflow inclusion:** Should `game-sfx` and/or `crash-watchdog` be added to `.github/workflows/node.js.yml` in a follow-up PR?
