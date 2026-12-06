# Branch status — refactor/characters-pair3d-takes-rigs

Story: the 3D figure renderer can take a character rig (Holmes and
Watson plug-in migration, renderer half). Base: origin/main 248fbf8c
(#667). No TD id: the migration card is arch-imports.detective-pair-down,
which is not on the locked board.

## Outcome

`pose3dFor` / `mountFigure` accept an optional loaded `CharacterRig`;
`HolmesRig` / `WatsonRig` accept an optional `rig` prop and forward it.
No host passes a rig yet, so nothing on screen changes: with no rig,
every lookup returns the same built-in table objects as before
(asserted by identity in the new tests and by the untouched
pair3d.test.ts).

## Before → after

| Measure | Base | Head |
| :--- | :--- | :--- |
| `src/game/loop/detective/pair3d.ts` | 432 lines | 472 (+45/−5) |
| `src/components/ui/DetectivePair.tsx` | 682 lines | 691 (+16/−7) |
| `src/game/loop/detective/pair3d-rig.test.ts` | — | 111 (new, 8 tests) |
| Named unit tests (pair3d, pair3d-rig, moved-components, registry) | 14 pass | 22 pass |
| `npm test` (head) | — | scripts 1,339 (1,328 pass, 11 skipped, 0 fail); src 3,708 pass, 0 fail |
| Layer baseline rows (noUpwardImport / noRawIo) | 0 / 0 | 0 / 0 |
| `src/routes/-game-app.tsx` | 1,238 lines | 1,238, diff empty |
| Entry JS gzip | 321,357 B | 321,348 B (−9 B; limit 323,865 B) |
| check:seam-bundle | PASS | PASS (unchanged) |

Diff vs base lists only the allowed files: pair3d.ts,
pair3d-rig.test.ts (new), DetectivePair.tsx, and this file.

## Design decisions

- One narrowing spot: `narrowPose3D` in pair3d.ts validates a rig's
  opaque pose data (vec3 joint triples, numeric elbows, known anim)
  and throws on malformed data. It is the only place `object` becomes
  `Pose3D`; anglesOf/pose() consume the already-typed result.
- Loud rejection: with a rig, a pose miss falls back to
  `rig.poses[rig.restPose]`; if that is missing too, pose3dFor throws
  naming who, the pose and the restPose. A pose the rig does carry is
  served even if restPose dangles — rejection fires when the fallback
  is actually needed and absent.
- mountFigure captures the rig in the handle closure, so update()
  (including its reduced-motion recompute) resolves against the same
  rig for the figure's life.
- Rig3DCanvas's mount effect deps are `[who, rig]` (was `[who]`): a
  new rig identity re-mounts the figure; an undefined rig compares
  equal to itself, so hosts without a rig re-mount exactly as before.
  withRig3D is unchanged — its props object now carries rig and the
  existing spread forwards it.
- Nothing was moved or renamed, so no test stub or source pin needed
  repointing.

## Gates (head, all run locally)

- `npm run typecheck` clean; `npm run lint:arch` and `npm run lint:nav`
  clean (max-warnings 0).
- `npm test` green (counts above); script suites 56/56
  (layer-rule, layer-baseline, test-regression-wave, check-game-app-size).
- `node scripts/check-game-app-size.mjs` PASS unchanged (1,238 at the
  1,238 ceiling); `node scripts/check-test-seams.mjs` PASS.
- `npm run check:provenance` PASSED on the branch range before every push.
- `npm run build:pages` + `check:entry-size` + `check:seam-bundle`:
  PASS (entry numbers above).
- Narrow e2e smoke `npx playwright test --project=detective-visibility`:
  base 4 passed, head 4 passed — identical. No other e2e is required:
  no host passes a rig, so there is no behaviour change to observe.
  mountFigure's real WebGL path cannot run in node unit tests; it is
  covered by the source pin in pair3d-rig.test.ts plus this smoke.
- Workers Builds does not run on PR heads.

## Planted failures (plant → FAIL → revert → PASS)

- P1 rig fallback hardcoded to `rig.poses["dock"]` instead of
  `rig.poses[rig.restPose]`: FAIL — "with a rig, an unknown pose falls
  back to the rig's rest pose" and "malformed rig pose data throws
  instead of reaching the joints" (2 of 8). Reverted: PASS.
- P2 update() drops the rig (`pose3dFor(who, next.pose)`): FAIL —
  "mountFigure takes the rig and update() resolves poses against it"
  (1 of 8). Reverted: PASS.
- P3 HolmesRig/WatsonRig stop putting `rig` in the object handed to
  withRig3D: FAIL — "HolmesRig and WatsonRig accept a rig and hand it
  to withRig3D" (1 of 8). Reverted: PASS.
- After all reverts: pair3d + pair3d-rig suites 11/11 PASS.

## Open owner question

- The PR title carries no TD id (the migration card is not on the
  locked board). Owner to confirm the title/id treatment.
