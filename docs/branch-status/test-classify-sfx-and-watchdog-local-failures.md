# Branch Status — `test/classify-sfx-and-watchdog-local-failures`

Base: `origin/main` at `248fbf8c` (`#667`, after `#664` and `#666`).
"Workers Builds does not run on PR heads."

## Classification Table

| Test | Class | Base tally (3 runs) | Head tally (3 runs) | Evidence & Cause |
| :--- | :--- | :--- | :--- | :--- |
| `tests/e2e/game-sfx.spec.ts:129` (`home: card tap fires on gesture-created context; toggle persists and silences`) | **harness flake** | 0/3 pass (`:163` `getByTestId('loop-map')` timeout 30s; `:166` click intercepted by `data-testid="age-picker"`) | **3/3 pass** | Missing `meridian.ageProfile.v1` precondition (`ask-age-first` gates `"Resume your case"` on an active profile; second tap opened `age-picker` while Home's card heading satisfied `:158`). Seeded `meridian.ageProfile.v1` in `context.addInitScript`. |
| `tests/e2e/game-sfx.spec.ts:307` (`streak milestone: crossing 10 plays the small cheer`) | **harness flake** | 0/3 pass (`:332` `tapHitsMap(page, spot!.x, spot!.y)` returned `false`) | **3/3 pass** | First random Globe deal (`Mogtédo, Plateau-Central, Burkina Faso`) projected under HUD/question bubble, and `spotViewportPoint` did not wait for camera settle. Added `settledSpotViewportPoint` + occluded-deal skip loop before seeding `streak = 9` and reloading. |
| `tests/e2e/crash-watchdog.spec.ts:164` (`stale build: the app's refresh UI wins, the watchdog stands down, and the chunk error emits one js_error`) | **real regression** (product-spec divergence) | 0/3 pass (`:211` `expect(ingested).toHaveLength(2)` received `1`: `[recovery_outcome(stood_down)]`, no `js_error`) | 0/3 pass (untouched) | `src/components/use-run-controller.ts:244-258` gates `js_error` on `shouldReportChunkFailure(...)` (`src/lib/chunk-recovery.ts:245-270`), introduced in `5ae217c9` (`#532`). Without a prior `meridian.chunkReloadNotice` in `sessionStorage`, `shouldReportChunkFailure` returns `false`, suppressing `js_error` on the first chunk failure. `src/` and `crash-watchdog.spec.ts` left untouched. |

## Product-Bug / Divergence Repro (`crash-watchdog.spec.ts:164`)

- **Steps:**
  1. Stub `**/flags.json*` with `observabilityEndpoint`, abort `**/assets/globe-*.js`, and stub `**/build-meta.json` with `buildId: "e2e-different-build"`.
  2. Navigate to `APP_NO_IDLE` (`http://127.0.0.1:4123/Meridian/?idle-ms=3600000`) and click `"Play the globe"`.
  3. Wait for `"A new version of Meridian is available."` and `Refresh` button, then wait 8 s.
- **Expected (per spec `:201-219`):** `ingested` has 2 events: `js_error` (`"Could not load places for Globe..."`) and `recovery_outcome` (`"stood_down"`).
- **Actual:** `ingested` has 1 event: `recovery_outcome` (`recoveryOutcome: "stood_down"`, `whyKey: "recovery_stood_down"`). No `js_error` is emitted.
- **First bad commit:** `5ae217c9` (`#532`, carried into `use-run-controller.ts` in `f5448d85` / `#620`).

## Before → After Numbers

- `game-sfx` full project (`--workers=1`): base **5/7 pass** (`:129` and `:307` failed) → head **7/7 pass**.
- `crash-watchdog` full project (`--workers=1`): base **4/5 pass** (`:164` failed) → head **4/5 pass** (unchanged).
- Assertion counts: `tests/e2e/game-sfx.spec.ts` `51 → 52` (no original assertion removed); `tests/e2e/crash-watchdog.spec.ts` `43 → 43`.
- Entry JS gzip: `321,350 B` (limit `323,865 B`, delta `0 B` vs base).
- `eslint/layer-baseline.json`: `noUpwardImport = 0`, `noRawIo = 0` (unchanged).
- `src/routes/-game-app.tsx` diff vs `origin/main`: empty (`0` lines).

## Gate Results

- `npm run typecheck`: PASS
- `npm run lint:arch`: PASS (0 warnings)
- `npm run lint:nav`: PASS (0 warnings)
- `node scripts/check-game-app-size.mjs`: PASS (`1,238` lines, at ceiling `1,238`)
- `node --test scripts/layer-rule.test.mjs scripts/layer-baseline.test.mjs scripts/test-regression-wave.test.mjs scripts/check-game-app-size.test.mjs`: PASS (`56/56`)
- `node --test scripts/e2e-telemetry-guard.test.mjs`: PASS (`6/6`)
- `npm run check:provenance`: PASS
- `npm run build:pages && npm run check:entry-size && npm run check:seam-bundle`: PASS (`321,350 B`)
- `npm test`: `3698/3700` pass (`2` pre-existing failures in `src/platform/storage/storage.contract.test.ts:423,436` on unchanged `main` in this Node environment).
- `node scripts/check-test-seams.mjs`: pre-existing `57` unlisted seams in `src/` on unchanged `main` (none in this PR's files).

## Planted-Failure Transcripts

- **P1 (old precondition absent):** On unchanged base (`248fbf8c`), removing the `ageProfile` seed (`game-sfx:129`) failed 3/3 at `:163` (`getByTestId('loop-map')` not found, `age-picker` modal intercepting pointer events), and omitting the `settledSpotViewportPoint` + occluded-deal loop (`game-sfx:307`) failed 3/3 at `:332` (`tapHitsMap` returned `false`). After restoring the fixes, both passed 3/3 (`6/6`).
- **P2 (delete one original assertion):** Temporarily replacing `expect(tap.type).toBe("triangle");` in `tests/e2e/game-sfx.spec.ts` reduced `expect(` count from `52` to `51` (`P2_ASSERT_COUNT=51`); restored to `52`.

## Open Owner Questions

1. **PR title / tracking:** No issue or TD id exists for this work. Confirm PR title `test(e2e): classify and stabilise the game-sfx and crash-watchdog local failures` (and whether to file an issue).
2. **`crash-watchdog.spec.ts:164` disposition:** Should `openRun` (`src/components/use-run-controller.ts:244-258`) still emit `js_error` on a first-time `staleBuild` chunk failure, or should `crash-watchdog.spec.ts:164` be updated to expect only `recovery_outcome: "stood_down"` per `#532`?
3. **CI workflow inclusion:** Should `game-sfx` and/or `crash-watchdog` be added to `.github/workflows/node.js.yml` in a follow-up PR?
