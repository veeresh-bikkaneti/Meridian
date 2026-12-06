# Branch Status — `test/classify-sfx-and-watchdog-local-failures`

Merge base: `origin/main` at `554b0e86` (`#671`; originally branched from `248fbf8c`).
"Workers Builds does not run on PR heads."

## Classification Table

| Test | Class | Base tally (3 runs) | Head tally (3 runs) | Evidence & Cause |
| :--- | :--- | :--- | :--- | :--- |
| `tests/e2e/game-sfx.spec.ts:130` (was `:129`, `home: card tap fires on gesture-created context; toggle persists and silences`) | **stale precondition** (deterministic 0/3 on base) | 0/3 pass (`:163` `getByTestId('loop-map')` timeout 30s; `:166` click intercepted by `data-testid="age-picker"`) | **3/3 pass** | Missing `meridian.ageProfile.v1` precondition (`ask-age-first` gates `"Resume your case"` on an active profile; second tap opened `age-picker` while Home's card heading satisfied `:158`). Seeded `meridian.ageProfile.v1` in `context.addInitScript`. |
| `tests/e2e/game-sfx.spec.ts:324` (was `:307`, `streak milestone: crossing 10 plays the small cheer`) | **harness flake** (camera settle + far-side globe deal) | 0/3 pass (`:332` `tapHitsMap(page, spot!.x, spot!.y)` returned `false`) | **3/3 pass** | First random Globe deal projected before camera settle or under HUD/bubble (`tapHitsMap=false`), and `playWin` square-wave C5/E5/G5 masked a missing `smallCheer` triangle triad. Added `settledSpotViewportPoint`, filtered to `type === "triangle"` and polled for the triad, and switched to the flat Country edition (`startCountryRun(page, "France")`) per `[owner]` ruling so deals never land on the far side of the globe. |
| `tests/e2e/crash-watchdog.spec.ts:165` (was `:164`, `stale build: the app's refresh UI wins, the watchdog stands down, and a first-time chunk error emits recovery_outcome stood_down only`) | **stale spec assertion** (intended `#532` behaviour) | 0/3 pass (`:211` `expect(ingested).toHaveLength(2)` received `1`: `[recovery_outcome(stood_down)]`, no `js_error`) | **3/3 pass** | `#532` (`5ae217c9`, carried into `src/components/use-run-controller.ts:244-258`) keeps a first-time chunk failure silent for `js_error` via `shouldReportChunkFailure` (`src/lib/chunk-recovery.ts:245-270`), emitting only `recovery_outcome: "stood_down"`. Per `[owner]` ruling, updated the spec to expect no `js_error` and one `recovery_outcome: "stood_down"`, and renamed the test title to match (`src/` untouched). |

## Before → After Numbers

- `game-sfx` full project (`--workers=1`): base **5/7 pass** (`:129` and `:307` failed) → head **7/7 pass** (`:324` is **3/3** on `--repeat-each=3`).
- `crash-watchdog` full project (`--workers=1`): base **4/5 pass** (`:164` failed) → head **5/5 pass** (`:165` is **3/3** on `--repeat-each=3`).
- Assertion counts: `tests/e2e/game-sfx.spec.ts` `51 → 51`; `tests/e2e/crash-watchdog.spec.ts` `43 → 43`.
- Entry JS gzip: `322,221 B` (limit `323,865 B`, `0 B` production JS delta vs merge base `554b0e86`).
- `eslint/layer-baseline.json`: `noUpwardImport = 0`, `noRawIo = 0` (unchanged).
- `src/routes/-game-app.tsx` diff vs `origin/main`: empty (`0` lines).

## Gate Results

- `npm run typecheck`: PASS
- `npm run lint:arch`: PASS (0 warnings)
- `npm run lint:nav`: PASS (0 warnings)
- `node --test scripts/layer-rule.test.mjs scripts/layer-baseline.test.mjs scripts/test-regression-wave.test.mjs scripts/check-game-app-size.test.mjs`: PASS (`56/56`)
- `node --test scripts/e2e-telemetry-guard.test.mjs`: PASS (`6/6`)
- `npm run check:provenance`: PASS
- `npm run build:pages && npm run check:entry-size && npm run check:seam-bundle`: PASS (`322,221 B`)
- Product-break check (`src/routes/-game-app.tsx:929` `playCelebrationSound("smallCheer")` disabled temporarily, then reverted): `game-sfx` milestone test FAILED (`BROKEN_EXIT=1`, `Timeout 10000ms exceeded while waiting on the predicate`).

## Open Owner Questions

1. **CI workflow inclusion:** Should `game-sfx` and/or `crash-watchdog` be added to `.github/workflows/node.js.yml` in a follow-up PR?
