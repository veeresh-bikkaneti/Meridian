# TD-06.19c — session screens fill the frame from their own module

Branch: `refactor/TD-06.19c-session-frame-registry` · Base: `42c013bd` (TD-06.19b merged, PR #649) · Merged origin/main `e83d24a` (#650 + #651) at `2ef8780`, clean, no conflicts; re-measured below.

## Done

The five session branches of the composer (Play, GeoDetective, Cold Trail,
Subjects, starting — composer :1204-1422 on base) moved verbatim into
`fillSessionFrame(frame, ctx)` in `src/components/frame-sessions.tsx`
(`components/root`, 443 lines). The composer keeps the frame, the menu /
Home branches, and the screen-registry discovery state:

- The composer discovers the screen modules once at boot
  (`discoverScreens()` in an effect) and passes them in `SessionFrameCtx`;
  the boot gate also waits for `screens !== null`, so a slow glob never
  flashes Home. A discovery failure fails loud (a state updater that
  rethrows on the next render) instead of silently dropping a screen.
- Play, Subjects, and starting stay a verbatim move. GeoDetective and
  Cold Trail claim themselves: each module's `wants` reads
  `state.open`, and `pickScreen` (`src/game/screens/pick-screen.ts`)
  keeps today's priority (run > loopOpen > coldTrailOpen >
  subjectsOpen > starting). An open flag with no claimant throws
  instead of falling through to Home. Leave clears only the flag that
  module names (`releaseFlag`), so a GeoDetective leave while Cold
  Trail is also open still reveals Cold Trail.
- Cold Trail and GeoDetective plug in via the screen registry
  (`src/routes/-game-app/screen-registry.ts`): `discoverScreens()` loads
  the filtered entries concurrently (nit 4), the fixture filter drops
  `__fixtures__` paths before loading (nit 2), and the dead `.test.tsx`
  branch is gone (nit 3). The third-module plug-in proof is the
  fake-map sort test (a `demo` id at priority 30). No proof module
  ships: the production glob discovers exactly
  `["geodetective", "coldtrail"]`, the fixture module is absent, and
  no host entry has been loaded (`ssrModule` null).
- No new `HEADER_BASELINE` row: the helper imports same-area
  components (`Play`, `ClearedCelebrationDialog`, `StartingView`,
  `MapErrorBoundary`), the domain `pick-screen` helper, assets (the
  verdict Grandpa URLs), and types.
  Shell / cross-area pieces (SubjectsHost, SatelliteMapHost, the age
  host, the notice elements) arrive in `SessionFrameCtx` from the
  composer, which already imports them. The helper renders no main
  element — the composer keeps the one main — so the shell registry's
  `pageLocalMain` baseline (`["src/routes/-game-app.tsx"]`) is unchanged.
- The contract (`src/game/screens/contract.ts`) still cannot name
  `CelebrationSpec` (shared-ui, level 4; the layer rule has no
  `import type` exemption), so callbacks reach screens through optional
  props plus one documented cast at the helper's render site. It does
  gain an optional `open` bag and optional `surface` / `loadingLabel` /
  `releaseFlag` strings. Discovery does not require those strings;
  render fails loud when a claimed screen omits them. The helper does
  not invent a screen id.
- Lazy components are cached per screen id in the helper's module scope
  (`Map<string, LazyExoticComponent>`) — creating `lazy()` during render
  would remount and re-suspend every render.
- #649 nit 1: the unused `autoScoutNotice` binding is dropped from the
  composer's `buildShellNotices` destructure (the module's return keeps
  it — `shell-notices.test.ts` pins the return).
- #649 nit 2: the mc2 welcome JSDoc in `-shell-notices.tsx` is indented
  with its surrounding statements (comment only).
- #649 nit 3: the F8 Try-again pin tightened to the Button's own content
  (`/>\s*Try again\s*<\/Button>/`) — the old loose pin passed on the F8
  comment alone (see the break-probe below).
- `docs/architecture/game-app-map.md` gains the 19c row next to 19b.

## Numbers (before → after)

| Measure | Base | Head |
| :--- | :--- | :--- |
| Composer lines / ceiling | 1,670 / 1670 | 1,550 / 1550 |
| noUpwardImport rows | 0 | 0 |
| noRawIo rows | 0 | 0 |
| Shell-ban rows | 1 | 1 |
| Entry gzip | 321,240 B (measured on this base) | 323,195 B at `ed59f4e` (+1,955 vs base, limit 323,865; 670 B spare) |
| `npm test` | 3,604 src + 1,325 scripts | 3,621 src + 1,341 scripts, 0 fail (full run at `ed59f4e`) |

## Gates

- `npx tsc --noEmit` clean; `npm test` green; `npm run lint:arch` and
  `npm run lint:nav` exit 0 (max-warnings 0).
- Script suites green: layer-rule, layer-baseline, test-regression-wave,
  check-game-app-size; `node scripts/check-game-app-size.mjs` at the
  ceiling; `node scripts/check-test-seams.mjs` PASS;
  `npm run check:provenance` PASSED.
- Build: `build:pages` green; `check:entry-size` 323,195 B ≤ 323,865 B
  at `ed59f4e` (322,464 B before the main merge; #650's header change
  adds 183 B; the `ed59f4e` residual fix accounts for the rest);
  `check:seam-bundle` PASS; `git diff src/routeTree.gen.ts` empty.
  The new #651 check `scripts/check-stub-specifiers.mjs` passes
  ("9 resolve-hook stubs, all resolve").
- Source-pin repoints, each repointed (never weakened) after the move:
  `game-app-lazy-boundary.test.ts` (5 pins + 1 new composer-call pin),
  `map-error-boundary.test.ts` (#210 surface ternary),
  `map-switched-notice-lifecycle.test.ts` (#188 segments),
  `shell-registry.test.ts` (helper comments must not contain the literal
  `<main>` — the detector reads file text, comments included),
  `ask-age-first.test.ts` (gate / inert / settings counts across composer
  + helper, `ctx.` spellings), `case-navigation.test.ts` (4 branch pins,
  `ctx.` spellings).
- `no-composer-import.test.ts` green; `HEADER_BASELINE` unchanged.

## Planted failures (plant → exact result → revert → PASS)

- P1: append one line to `src/routes/-game-app.tsx` →
  `node scripts/check-game-app-size.mjs` FAIL: "game-app.tsx has 1,551
  lines, 1 over the 1,550 ceiling — shrink it, do not raise the ceiling".
  Revert → PASS.
- P2: `GAME_APP_SIZE_CEILING` 1550 → 1551 →
  FAIL: "ceiling 1,551 is higher than the real count 1,550 — lower the
  ceiling to the real count (no silent raising)". Revert → PASS.
- P3: swap registry priorities (loop 10→20, cold 20→10) → the Vite SSR
  order test FAIL: "Expected values to be strictly deep-equal" (order
  flipped to coldtrail first). Revert → PASS.
- P4: add a static `import { LoopScreen }` to the composer →
  lazy-boundary F2 FAIL: "game-app has no static import of either
  screen" (pass 0, fail 1). Revert → PASS.
- P5: add `import { GameApp } from "@/routes/-game-app"` to the helper
  → `no-composer-import.test.ts` FAIL: "only src/routes/index.tsx
  imports the composer module" (pass 0, fail 1); `npm run lint:arch`
  still exits 0 with the plant (expected; the layer rule cannot see
  this cycle). Revert → PASS.
- P6: render `<main>` around `StartingView` in the helper →
  `shell-registry.test.ts` FAIL: "every registered screen renders its
  shell; exceptions and baseline match the frozen lists". Revert → PASS.
- Nit-3 break-probe: the loadNotice button label "Try again" → "Retry"
  → F8 FAIL (pass 0, fail 1); the F8 comment still says "Try again", so
  the old loose pin would have passed. Revert → PASS (pass 1, fail 0).

## Narrow e2e (base vs head; only differences count)

- Base: set 1 (`geodetective`, `coldtrail`, `math-subject`,
  `celebration`, `detective-flag`, `detective-summary`): 5 failed — all
  `geodetective.spec.ts` (:199 win path, :270 real deck deal, :333 map
  tap, :378 reload mid-game resume (B7), :466 leave and return) — 50
  passed (24.3m). Set 2 (`shared-shell-adoption.desktop.spec.ts`):
  3 passed (1.5m).
- Head: set 1: 4 failed — the same four `geodetective.spec.ts` tests
  (:199 win path, :270 real deck deal, :378 reload mid-game resume
  (B7), :466 leave and return) — 51 passed (17.8m). Set 2: 3 passed
  (1.1m). Difference vs base: exactly one test, :333 (map tap selects
  the nearest labeled place), failed on base and passed on head; a lone
  re-run on head passes again (22.4s) — base-side flake under the slower
  (24.3m) contended base run, not a behavior change. No regression: the
  four shared failures are identical on base and head. CI carries the
  full comparison.

## Notes

- Review fix, pre-merge: the new dynamic imports were not #209-bounded.
  `discoverScreens` races every screen-module loader against
  `withChunkTimeout` (a hung glob used to pin BootSplash forever; the
  boot gate waits on `screens === null` and only leaves it when the
  promise settles). `fillSessionFrame` races `screen.load()` the same
  way, so a hung GeoDetective / Cold Trail host chunk reaches
  MapErrorBoundary instead of spinning the session fallback. The inner
  Loop/Trail wraps do not cover that outer host import. Original
  loader rejections still pass through untouched.
- Residual, same pre-merge pass. Ruled out, not coded: rewriting the
  boot gate so Home does not wait on discovery (the gate pin stays);
  replacing `loopOpen` / `coldTrailOpen` with one `openScreenId`
  (persistence and the boot-retry marker would both move); deleting
  `|| loopOpen` from `ageSettings(run !== null || loopOpen)` in the
  composer (source-pinned on purpose, item 17, pre-existing). A new
  shell flag still needs composer state plus one `releaseOpenFlag`
  entry; TypeScript does not exhaust the string against that map, so
  a typo throws at render. `subjectsHost: ComponentType<any>` still
  drops prop checking (`no-explicit-any` is off). Discovery of the two
  real screen-module chunks still gates boot, on purpose, so a
  retry-marker GeoDetective or Cold Trail boot cannot flash Home.
- Merged origin/main through `b4553c6` (#654) and `a3440bf` (#652)
  at `5bd8aba`, clean, no conflicts. The earlier duplicate merge
  commits `054e8a0` / `27d4a52` were left as-is.

## Correct (rule, where it lives, what proves it)

| Mistake | Fix level | Enforcer |
| :--- | :--- | :--- |
| A gameplay chunk loaded with no timeout. Happened again on the new screen-module and host imports after Loop, Trail, map, and subjects were already wrapped. | Architecture: one wrap in `discoverScreens`, one in `screenComponentFor`. A new screen module cannot forget it. | Hung-loader test in `screen-registry.test.ts` (names the path; an original `Failed to fetch dynamically imported module` still passes through) and the lazy-boundary pin `withChunkTimeout(screen.load(), \`${screen.id} host\`)`. |
| A proof module shipped inside the production glob. `__fixtures__` was filtered, then `src/game/demo/` was committed and discovered at boot. | Delete the file. The plug-in shape stays as a fake map. | Vite SSR test expects exactly `["geodetective", "coldtrail"]` and `id !== "demo"`. That assertion failed on the shipped file (actual three ids) before the delete. |
| The helper copied screen ids (`screenId === "geodetective"`, surface ternary) that can drift from the module. | One owner: `wants` plus `pickScreen`. Card name, fallback label, and leave flag live on the module. | `pick-screen.test.ts` (both flags, a closed flag, a priority swap, a bare module) and source pins that fail if `screenId === "geodetective"` or the surface ternary returns. |

- Workers Builds does not run on PR heads.
- Deferred, named in the PR: TD-06.19d (menu / Home branches stay in
  the composer until the frame helper takes them); the chunk-reload
  toast and its hook stay in the composer until TD-06.20.
- Open questions: none. Next step: siloed review of the draft PR.
- Review cures (panel pass on `ed59f4e`, records + pins only): the
  Numbers table above was restamped with values measured at
  `ed59f4e` (entry 323,195 B; full `npm test` 3,621 src + 1,341
  scripts, 0 fail). The two fail-loud throws (an open flag with no
  claimant in `fillSessionFrame`, and the discovery rethrow in the
  composer) land on the router's `defaultErrorComponent`
  (`AppErrorComponent`, `src/router.tsx`), which renders the shared
  ErrorScreen — a recoverable card, never a white screen; the boot
  wait itself renders `BootSplash`. A new pin
  (`src/game/screens/screen-callbacks.test.ts`) covers every claimed
  production screen: its face fields are present and its adapter
  forwards `onLeave` to its host, so a module cannot silently drop
  the leave callback into the `?? noop` default.

## Graph

- Nodes added: `src/components/frame-sessions.tsx` (feature, components/root),
  `src/game/loop/screen-module.tsx`, `src/game/coldtrail/screen-module.tsx`
  (feature, game areas loop/coldtrail),
  `src/game/screens/pick-screen.ts` (domain).
- Edges: frame-sessions `documents` the five session branches and
  `depend-on` `pick-screen`; the screen modules `depend-on`
  `src/game/screens/contract.ts`. `src/game/demo/screen-module.tsx`
  was removed before merge — it is not a node.
