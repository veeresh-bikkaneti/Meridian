# fix/scout-upgrade-natural-break-and-focus — #332, #334

## Before → after

- `shouldFireScoutUpgrade` production callers: **0 → 1** (the new timer module; `rg -n shouldFireScoutUpgrade src --glob '!*.test.*'`).
- Raw soak `setTimeout` in `satellite-map.tsx`: **1 → 0** (no `SCOUT_UPGRADE_SOAK_MS` left in the file; the gate owns the soak).
- Upgrade fire mid-reveal: **possible → deferred** to the next natural break (reveal over), fires exactly once.
- Focus after an upgrade remount: **lost → restored** to the new map wrapper, only when focus was on the old wrapper / body / nowhere.
- Entry gzip: **321,237 B (base 0c00dfd6) → 321,310 B (+73)**, limit 323,865 B.
- Layer baselines: **0 / 0 → 0 / 0** (noUpwardImport / noRawIo). Composer diff vs main: **0 lines**. Game-app size check passes unchanged (1,379 at the 1,379 ceiling).
- Tests: targeted suites 78 pass / 0 fail; full `npm test` 3,684 pass / 0 fail (run before the G4 split below; targeted suites re-run green after it; CI carries the full suite on the final head).

## What changed

- **New `src/map/scout-upgrade-timer.ts`**: `createScoutUpgradeTimer` records the scout-ready timestamp at first idle and evaluates the real `shouldFireScoutUpgrade` at fire time (option (a) for #334 — the gate already encodes every condition; the timer was the one place re-implementing its soak half in prose, so routing through it makes the tested code the shipped code). Static gate fields are passed explicitly at the map site, where they hold by construction (the owner passes an upgrade callback only for the armed unknown-memory trial). Plus the pure focus predicate `shouldRestoreMapFocus`.
- **`src/map/satellite-map.tsx`** (upgrade sites only): the construction effect builds the timer (gate base, break test = controller `beatKind !== "reveal"` and no drag/zoom gesture in flight, fire body unchanged apart from the focus decision); `markScoutReady()` at first idle replaces the raw timeout; the three existing cancel sites (render error, WebGL context loss, teardown) call `timer.cancel()`; `reveal-done`, `moveend` and `dragend` notify natural breaks. Focus: the fire path records the restore decision in a module flag; the next full-mode mount consumes it by focusing its wrapper (the retry path's pattern), a scout mount clears it.
- **Tests**: new `src/map/scout-upgrade-timer.test.ts` (fake clock/scheduler: soak-through-gate, hard-block never fires, deferral fires once at the break, cancel kills armed + deferred, focus predicate) and new pins in `src/components/scout-upgrade-lifecycle.test.ts`.

## Natural-break definition

The break the deferred switch note already uses — the reveal is over. Map-side form: the controller emits `reveal-done` (which sets Play's `revealDone`) and no reveal beat is in flight; a player drag/zoom gesture also closes the break until it ends.

## Split (size target)

G4 — the #343 item 1 fire-time `isEnabled("scoutUpgradeTrial")` re-check plus the `trialArmed` comment fix — was built, gated green, and then **split off** to stay near the size target: it is the named follow-up, in the brief's priority order (G1 → G2 → G3 → G4). This PR is G1–G3 only; the diff is ~515 changed lines including 269 lines of new tests the goal checks require.

## Gates (head, before commit)

- `npm run typecheck` clean · `npm test` 3,684 pass / 0 fail (pre-split; targeted suites 78 / 0 after) · `lint:arch` and `lint:nav` clean (max-warnings 0)
- Script suites (`layer-rule`, `layer-baseline`, `test-regression-wave`, `check-game-app-size`) pass · `check-game-app-size.mjs` passes unchanged · `check-test-seams.mjs` PASS
- Build: `build:pages` + `check:entry-size` (321,310 B) + `check:seam-bundle` PASS
- Narrow e2e smoke (only permitted spec): `shared-shell-adoption.desktop.spec.ts --project=desktop` — base 3 passed, head 3 passed, no differences. (Head run predates the G4 split; the split removes a guard the spec does not exercise, and CI e2e covers the final head.) No Scout Playwright project exists, so the remount itself is not observable in e2e — the pure-function tests plus the lifecycle pins are the gate, as the brief allows.
- Workers Builds does not run on PR heads.

## Planted failures (plant → FAIL → revert → PASS)

- P1 phase guard removed (`isAtNaturalBreak` bypassed): timer tests FAIL (2 — deferral + deferred-cancel) → revert PASS 9/9.
- P2 refocus removed from the consuming mount effect: lifecycle test FAIL (1) → revert PASS. First attempt passed vacuously — a file-wide `includes` matched the retry path's identical focus call; the pin was strengthened to the mount-effect segment before the plant was re-run.
- P3 gate bypassed in the timer (inline soak check): lifecycle test FAIL (1 — "the timer module evaluates the real gate") → revert PASS 25/25 combined.

## Decisions and open questions

- #334 option (a) taken (above). `applyScoutUpgrade` signature untouched; Scout start timing and `qualifyMapMode` precedence untouched. Nothing moved or renamed, so no stale-specifier sweep was needed.
- Deferred-fire lifetime: a deferred upgrade belongs to its mount; teardown cancels it and the next Scout mount re-arms its own soak (a fresh stability proof, never a stale fire).
- Open for the owner: G4 as the follow-up PR (one guard in `handleScoutUpgrade`, the `trialArmed` comment, one flags-doc line — all measured and ready to re-apply).

## Graph

- Adds: node for `src/map/scout-upgrade-timer.ts` (module, layer src/map), edge `satellite-map.tsx —depends-on→ scout-upgrade-timer.ts`, edge `scout-upgrade-timer.ts —depends-on→ capability.ts (shouldFireScoutUpgrade)`. Integrator folds in on merge.
