# TD-06.19d — menu, region lists and Home fill the frame from their own module

Branch: `refactor/TD-06.19d-home-frame-out` · Base: `190b62be6a3bb186cc4bd40867a2a2ba466814a8` (#658 on origin/main). Workers Builds does not run on PR heads.

## Done

The challenge menu, the three region lists, and Home moved verbatim into
`fillHomeFrame(frame, ctx)` in `src/components/frame-home.tsx`
(`components/root`, 367 lines). The composer keeps the frame, the session
call, discovery state, the `if (!ready)` boot gate, and the one `<main>`.

Home (and the menu and region lists) paint as soon as `ready`. Discovery
still starts at mount; the glob in `screen-registry.ts` is unchanged.
While `loopOpen` or `coldTrailOpen` and `screens` is still null,
`fillSessionFrame` shows `SessionLoadingFallback` (`role="status"`,
`data-testid="session-loading"`) and returns true. A discovery failure is
stored and thrown only from that session branch, into the error boundary,
when a registry flag is open. No flag and null screens returns false, so
Home paints. The decision is the pure helper
`pendingDiscovery` in `src/game/screens/pending-discovery.ts` (the unit
runner cannot import `.tsx`).

No new `HEADER_BASELINE`, `HEADER_EXCEPTIONS`, or `SHELL_REGISTRY` row.
The helper renders no `<main>`. Shell `Menu` is restated as `HomeMenu`.
`EarnedBadgeRow` arrives as a node on `HomeFrameCtx`. The home registry
row's `footerFile` is `src/components/frame-home.tsx` (that file owns
`<SiteFooter`, still after `</main>`). The challenge-menu registry row
stays on `src/routes/-game-app.tsx` so every route file remains registered.

The Home nit and the move are one commit. The ceiling must equal the
measured line count, and the working tree after the move is 1,379 lines.
A nit-only commit would have to restore the 1,556-line composer first.

## Numbers (before → after)

| Measure | Base | Head |
| :--- | :--- | :--- |
| Composer lines / ceiling | 1,556 / 1556 | 1,379 / 1379 |
| noUpwardImport rows | 0 | 0 |
| noRawIo rows | 0 | 0 |
| Shell-ban (`pageLocalMain`) | 1 (`src/routes/-game-app.tsx`) | 1, unchanged |
| Entry gzip | 320,914 B measured on this base (story cited 320,882 B) | 321,090 B (+176 B vs measured base, +208 B vs the cited 320,882; limit 323,865; 2,775 B spare) |
| `npm test` | 3,655 src + 1,341 scripts, 11 skip | 3,663 src pass / 0 fail; scripts 1,341, 1,330 pass, 11 skip |

## Gates

- `npx tsc --noEmit` clean. `npm test` green. `npm run lint:arch` and `npm run lint:nav` exit 0.
- `node --test` of layer-rule, layer-baseline, test-regression-wave, check-game-app-size: 56 pass.
- `node scripts/check-game-app-size.mjs` at the 1,379 ceiling. `check-test-seams` PASS. `check:provenance` PASS on the committed range (re-run before push).
- `npm run build:pages` then `check:entry-size` 321,090 B. `check:seam-bundle` PASS.
- `node scripts/test-regression-wave.mjs`: 13/14 PASS. Playwright smoke row FAIL locally (no `/opt/meta-chromium/chrome`; chrome-headless-shell 156 used instead). Not a product diff.

## Narrow e2e

Browser: `PLAYWRIGHT_CHROMIUM_EXECUTABLE` = chrome-headless-shell 156 (Playwright 1.63 expects Chromium 153; `/opt/meta-chromium/chrome` is absent).

Head, four projects (`difficulty-picker`, `cleared-mode`, `drilldown`, `tutorial`): 25 pass, 4 fail. The same 4 fail on base:

- `difficulty-picker.spec.ts:158` — stored value `"\"hard\""` vs `"hard"`.
- `difficulty-picker.spec.ts:213` — `commitMiss: found no tappable map point`.
- `difficulty-picker.spec.ts:273` — click timeout waiting for `Meridian home`.
- `tutorial.spec.ts:127` — `first-visit-modal-backdrop` intercepts `Play the globe`.

`home-hero-trekker` 5/5 pass on base and head. `shared-shell-adoption` 3/3 pass on base; on head the 2560 viewport failed once (Home control offset 16.39px vs ≤2) and passed on the immediate rerun. `footer-links-visible` fails on both: base is a strict-mode hit (two `footer.agep-footer`), head is `scrollIntoViewIfNeeded` reporting the footer not visible / detached. The head snapshot still has one `contentinfo` footer. Local-only, red on both.

New spec `home-paints-without-session-chunks.desktop.spec.ts`:

- Head: 2 pass. Home heading visible within 5s while descriptor chunks are stalled; `main` count 1; footer is not inside `main`. GeoDetective then shows `[data-testid="session-loading"][role="status"]` and the heading count is 0.
- Base (`190b62be` build, same spec): 2 fail. `getByTestId('home-heading')` not found within 5,000 ms (`element(s) not found`).

`page.route("**/screen-module*")` does not see the descriptor fetches: they are made by the service worker, and Playwright does not apply `page.route` to those. An empty `() => {}` on `context.route`, registered after `serveBuiltArtifact`, does stall them (2 requests, heading stays absent on base). The spec uses that context route.

## Pin break-probes

Each edit was reverted and the same test then passed.

| Pin | Break | Fail |
| :--- | :--- | :--- |
| `game-app-lazy-boundary.test.ts:325` | restore `if (!ready \|\| screens === null) {` | `the boot !ready gate keeps the BootSplash` (expected true, actual false) |
| `ask-age-first.test.ts:110` | delete `frame.wrapInert = true;` | `the inert wrapper stays mounted for Home and Subjects` (expected true, actual false) |
| `first-visit-queue-wiring.test.ts` | `placement="overlay"` → `flow` | queue JSX regex did not match |
| `case-navigation.test.ts` | rename the mystery `withCardTap` id | `Home's card routes to the shared tap-in` |
| `challenge-menu.test.ts:45` | `<ChallengeMenu` → `<RegionMenu` | `frameHomeSource.includes("<ChallengeMenu")` falsy |
| `shared-shell.test.ts:410` | both `onHome={() => ctx.setMenu(null)}` | regex did not match |
| `card-media-band-variants.test.ts` | name `WHY_LEARN_FILM` in frame-home | `no direct record in the home frame` |
| `shell-registry.test.ts` | `footerFile` back to `game-app.tsx` | `home: footer is "shell" but src/routes/-game-app.tsx does not render <SiteFooter` |

## Planted failures

Reverted after each. The tree and the head `dist/client` were restored. The spec then passed again (2 passed).

- **P1** Append one line to `src/routes/-game-app.tsx` → `node scripts/check-game-app-size.mjs` FAIL: `game-app.tsx has 1,380 lines, 1 over the 1,379 ceiling — shrink it, do not raise the ceiling`. Revert → PASS (`1,379 lines, at the 1,379 ceiling`).
- **P2** `GAME_APP_SIZE_CEILING = 1380` → FAIL: `ceiling 1,380 is higher than the real count 1,379 — lower the ceiling to the real count`. Revert → PASS.
- **P3** Restore `if (!ready || screens === null) {`. Unit pin FAIL: `the boot !ready gate keeps the BootSplash` (expected true, actual false) at `game-app-lazy-boundary.test.ts`. After `build:pages`, the new spec FAIL: `getByTestId('home-heading')` element(s) not found within 5,000 ms. Revert source and restore the head artifact → unit PASS, spec 2 passed.
- **P4** `SiteFooter` moved into `frame.content`, `frame.footerAfterMain = null`. Spec FAIL: `expect(footerInsideMain).toBe(false)` received `true`. Revert → spec 2 passed.
- **P5** Delete `frame.wrapInert = true;` → `ask-age-first.test.ts` FAIL: `the inert wrapper stays mounted for Home and Subjects`. Revert → 19 pass.
- **P6** `import { useState }` and `const [probe] = useState(0)` inside `fillHomeFrame` → `frame-home.test.ts` FAIL: `fillHomeFrame must stay a plain function`. Revert → 5 pass.
- **P7** `import { GameApp } from "@/routes/-game-app";` → `no-composer-import.test.ts` FAIL: `components/frame-home.tsx imports "@/routes/-game-app"`. Revert → 1 pass. (`lint:arch` is not the proof; shell→shell is layer-legal.)
- **P8** Wrap Home `<Choose>` in `<main>` → `npm run lint:nav` FAIL: `frame-home.tsx:235` `shell/no-page-local-main` — `Page-local <main> in a file with no shell-registry entry`. Revert → `lint:nav` exit 0.

## Deferred

No hook or notice-state moves (TD-06.20). The composer's `<main>` stays (TD-06.20d). GeoDetective and Cold Trail still render 0 `<main>`. `screen-registry.ts` glob, `CHUNK_LOAD_TIMEOUT_MS`, copy, `role`, and `testid` are unchanged. No baseline or cap was raised.

## Rollback

`git revert 30f1d8f3f79611f3828bfa4fed0ab259a2c7ca08` on this branch. The ceiling and the composer move together, so a partial revert of only the helper will fail `check-game-app-size`.
