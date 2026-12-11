# feat/TD-LINT-2-feature-boundary-lint

Base: `6ee3c280b860acbeb9a8d497e179d2aeab5a4a21` (main at branch; TD-LINT-1 #708 merged). PR TBD, draft.

Goal (TD-LINT-2 slice 2a): a feature is reachable from outside only
through its public entry (`index.ts`). New rule `feature/public-entry`
in `eslint/feature-boundary-rule.mjs`, wired into `eslint.arch.config.mjs`,
enforced on 9 features with zero deep imports; Cold Trail gains an
`index.ts` (STORE API only) and its 5 outside callers move to the entry.

## Re-measured on this base (node script resolving @/ and relative imports)

Totals: 181 cross-feature imports (brief: 183 on 18cfd75); 31 through an
entry (brief: 31); 150 deep (brief: 152) — prod 80 (brief: 84), test 70
(brief: 68). Main moved 18cfd75 -> 6ee3c28 (#706, #709, #707, #710, #711)
between the brief and this branch; the slice-2a numbers are unchanged.

| Target feature | Has index.ts? | Deep prod | Deep test | Slice |
|---|---|---|---|---|
| src/subjects/chemistry, general-knowledge, journals, mental-math, physics, social-studies | yes | 0 | 3, 3, 2, 0, 3, 3 | 2a enable |
| src/game/characters/holmes, watson | yes | 0 | 0 | 2a enable |
| src/game/coldtrail | NO -> added | 5 | 5 | 2a add index + fix 5 |
| src/map | NO | 4 (brief: 8) | 6 | 2b |
| src/subjects/math | yes | 12 (all 12 sibling items.ts -> math/items.ts; brief: 10) | 10 | 2c |
| src/game/age-profile | yes | 26 | 22 | 2d |
| src/game/loop | NO | 33 | 13 | 2e |

The 5 coldtrail callers (prod): `components/frame-home.tsx`,
`components/use-shell-router.ts`, `game/reset-history.ts`,
`lib/persisted-screen.ts`, `routes/-game-app/use-home-actions.ts` —
all into `store.ts`. They use two names: `writeColdTrailOpen` (4) and
`clearColdtrailStore` (reset-history). The index exports exactly those
two; no `ColdTrailHost`, `TrailScreen`, `screen-module` or React/maplibre.

## Deviations from the brief (both forced by the local toolchain)

1. `reset-history.ts` and `persisted-screen.ts` import the explicit
   `./coldtrail/index.ts` / `../game/coldtrail/index.ts`, not the
   directory form. Node's ESM loader (`node --test`) rejects directory
   imports (`ERR_UNSUPPORTED_DIR_IMPORT`), and these two files are
   runtime-imported by node tests. The three `@/` callers use
   `@/game/coldtrail` as briefed. Precedent: `generated-places.ts`
   imports `./age-profile/index.ts` the same way.
2. `use-home-actions.test.ts`: the esbuild stub map key
   `"@/game/coldtrail/store"` -> `"@/game/coldtrail"`. The stub body and
   all assertions are untouched; the map is keyed on the import
   specifier, so it had to follow the moved import or the
   `writeColdTrailOpen:false` assertion could not fire.

Criterion 4 (`grep -rn "game/coldtrail/"`) literally matches 5
pre-existing non-import mentions (comments in `pack-shelf-data.ts`,
`use-boot-effects.ts`, a registry string in `shell-registry.ts`) plus
the explicit `../game/coldtrail/index.ts` entry import above. Zero
deep import edges remain — `lint:arch` (the enforcer) is green.

## Gates (on the final head, before push)

- `node --test scripts/feature-boundary-rule.test.mjs scripts/layer-rule.test.mjs scripts/layer-baseline.test.mjs`: 43 pass, 0 fail (8 new).
- `npm run typecheck`: exit 0. `npm run lint:arch`: exit 0.
  `npm run lint:nav`: exit 0. `npm run check:provenance`: PASSED.
- Narrow tests (5 files): 68 pass, 0 fail.
- Build + entry size: `build:pages` exit 0 (postbuild fingerprint-sw
  skipped, already stamped); `check:entry-size` entry JS gzip
  **323,262 B**, limit 323,865 B (**603 B to spare**). Note: plain
  `npm run build` outputs to `.vercel/output/static`, which has no
  `_shell.html`, so bare `check:entry-size` (default `dist/client`)
  cannot measure it — the number above is from the pages build output.

## Proof it fails

- `frame-home.tsx` reverted to `@/game/coldtrail/store.ts`: `lint:arch`
  fails with the `feature/public-entry` message naming the fix; reverted
  (re-applied the entry import by hand — `git checkout` on uncommitted
  work discards the fix, so the plant revert used a targeted edit).
- `import "@/subjects/physics/items.ts";` added to `choose.tsx`:
  `lint:arch` fails with the physics entry message; reverted, diff clean.
- Rule-test red proof: `src/game/coldtrail` dropped from
  `ENFORCED_FEATURES` -> 2 of 8 rule tests fail; restored, 8/8 green.

## Open (not fixed here)

- Slices 2b map, 2c math, 2d age-profile (move to the shared layer with
  one public entry — shared vocabulary, not a feature index), 2e game
  loop last (the hub; may need splitting). Owner-ruled order, Dec 10.
- The `use-boot-effects.ts:53` comment still names
  `@/game/coldtrail/store` as the home of `readColdTrailOpen` (true: it
  is defined there, just reached through the entry now). Prose only.
