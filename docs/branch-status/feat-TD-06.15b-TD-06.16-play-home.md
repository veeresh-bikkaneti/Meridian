# feat/TD-06.15b-TD-06.16-play-home

## Branch

`feat/TD-06.15b-TD-06.16-play-home`

## Base

`origin/main` at `1a3191ae` (includes #634, #635, #633).

## PR

Draft PR #636 — https://github.com/veeresh-bikkaneti/Meridian/pull/636 — remote head `d426f92e` (the 4 owner-ruling follow-up commits are `4bbd6551`, `4c9bc509`, `f7f20ae8`, `6ceb74ad`; the Polish round adds 3 more: `bd50efda`, `6554fa7a`, `d426f92e`), base main `1a3191ae`. Review verdict FAIL at c6f3ee1e (gates all green, DOM changed); fix round below, then the owner-approved Home header add-on as 3 commits, then the CI fix round (head 5cfabb64, CI all 4 green), then the owner-ruling follow-up (4 commits, below), then the Polish round (3 commits, below). Do not merge, do not mark ready. Merge only on Veeresh's word.

## Goal

Extract Play, PlayLoaded, ChallengeCompleteShell (TD-06.15b) and Home, Choose, heroes (TD-06.16) out of `src/components/game-app.tsx` under Veeresh's ruling (2026-11-27): the shared page shell owns the only `<main>`; screens render sections; the pageLocalMain allowlist is NOT grown; lint:nav no-page-local-main stays strict.

## Done (iteration 1)

- TD-06.15b: Play, PlayLoaded and ChallengeCompleteShell extracted to `src/components/play.tsx`, `play-loaded.tsx`, `challenge-complete-shell.tsx`; the lazy SatelliteMap lives in `src/map/satellite-map-host.tsx` and arrives as a `mapHost` slot. The extracted files render `<section>` carrying the branch classes; game-app.tsx wraps the `<Play>` call site in a plain `<main>`. The pageLocalMain allowlist is untouched. game-app.tsx 6,174 → 3,737 lines, ceiling lowered to 3,737. Map step 20 done.
- Test retargets: lazy-boundary #209 (satellite map now asserted in satellite-map-host.tsx), shared-shell 3.7 (challenge-done in play-loaded.tsx) and 3.8 (pool error in play.tsx), palette-preference in-game toggle host (play-loaded.tsx).
- G3 proven: the lazy guard test now also catches the `@/subjects/shared/SubjectPicker` alias spelling. Planted alias import fails the test; restore passes (20/20).
- Gates: tsc PASS, lint:arch PASS, lint:nav PASS (max-warnings 0), lazy-boundary + shared-shell + palette-preference 74/74, size check 3,737/3,737, build:pages PASS, entry 310,454 B vs 323,865.

## Done (iteration 2 — TD-06.16)

- TD-06.16: `Choose` extracted to `src/components/choose.tsx` (1,010 lines: lazy `StorytellerHomeHost` / `JournalPlayer` / `HomeGlobe` factories, territory prefetch, `DIFFICULTY_HINTS`, the full Choose screen); `HeroTrailOverlay`, `HeroTrekkerOverlay` and `AtlasBackdrop` extracted to `src/components/hero-overlays.tsx` (441 lines). Choose renders a `<section className="atlas-home home-v5 ...">` (was `<main>`); game-app.tsx wraps the `<Choose>` call site in a plain `<main>` (the iteration-1 Play pattern). The pageLocalMain allowlist is untouched. game-app.tsx 3,737 → 2,250 lines, ceiling lowered to 2,250. Map step 21 done. The picker block stays as-is (PR C removes it); `begin-exploring` and `tour-stop-difficulty` testids kept; Passport and `@/assets/**` stay as composer slots.
- Test retargets: home-journal-lazy-boundary (loader kick now asserted in choose.tsx), home-journal-heading (source read now choose.tsx), motionmaxxing navigation onClick rows + M7 RISE_DELAY/rise (choose.tsx), game-app-lazy-boundary prefetch buttons + #209 HomeGlobe + F4 JournalBoundary + F4 GlobeChunkFallback (choose.tsx). Shell-registry `home` row retargeted to choose.tsx.
- Import cleanup: game-app.tsx drops ~50 imports now used only by the extracted files (incl. the whole review-deck / challenge-verdict / learning imports); trims sfx, react, home-journal, age-profile, tier-filter to the names GameApp still uses. `peekLoopProgress` stays (used in GameApp too); `@/game/session` stays whole (all its names are used in GameApp).
- Media slots (layer rule): choose.tsx may not import `@/assets/**` or `./passport/*` directly, so game-app.tsx keeps those imports (baseline-covered) and passes them as props — `heroMountainUrl`, a `cardMedia` object (3 films + 3 band resolvers), and `earnedBadgeRow` (`<EarnedBadgeRow />`). `GlobeChunkFallback` moved to home-globe.tsx (which already imports the fallback URL and carries the baseline entry); choose.tsx imports the component. Consequence: the game-app.tsx baseline entry for `globe-fallback.webp` went stale and was removed from `eslint/layer-baseline.json` (shrink-only direction; home-globe.tsx keeps its own entry). Registry `pool-error` row retargeted to play.tsx (iteration-1 miss: `<ErrorScreen>` renders in Play, game-app.tsx only imported it) and the now-unused ErrorScreen import dropped from game-app.tsx.
- Gates: tsc PASS, lint:arch PASS, lint:nav PASS (max-warnings 0), check-game-app-size PASS (2,250/2,250), touched unit tests PASS (68 + 54 + 17 retargeted files, then full npm test 1,293 + 3,532 pass, 0 fail), build:pages PASS, entry 318,949 B vs 323,865 (4,916 B spare), provenance PASS (to confirm at commit).

## Still unmet

- **Final review PASS at `d426f92e`, waiting on the owner's merge word.** CI all 4 green on `d426f92e` (GitGuardian, build, e2e, e2e-friend-challenge). No merge, no ready.
- The Home header add-on (3 commits: cream-bar contrast, responsive nav + hamburger, auto-loop compass logo) is done; the owner-ruling follow-up and Polish rounds below refine it.
- Ceiling `2,277` is **approved by the owner 2026-11-28** (see Polish below). No other cap, baseline, or allowlist raised.

## Done (fix round — review FAIL at c6f3ee1e, B1/B2/B3/S1)

- B1: the composer's single `<main>` now carries the active screen's class + data attributes, so the DOM matches main. Home: `<main className={CHOOSE_MAIN_CLASSNAME}>` (`atlas-home home-v5 …`, exported from choose.tsx). Play: `use-play-main-props.ts` (new hook) derives the branch (loading / review-complete / verdict / map) from `run` + the pool, exactly as PlayLoaded does; Play reports its loaded places via `onPlacesChange` (loadKey-gated, so a run change reads as "loading" synchronously). The verdict settle flags are lifted to the hook, so `<main>` carries `data-verdict-settled` and the settle gesture handlers (`onClick`/`onKeyDown`) only when `challengeWinner != null`; the flags reset when the verdict branch deactivates, so a second challenge starts unsettled. `ChallengeCompleteShell` / `PlayLoaded` / `Play` render fragments now (no wrapper `<section>`). One deliberate deviation: main rendered NO `<main>` for the pool-error branch, but the shell owns exactly one, so the loading `<main>` stands in for it.
- B2: `SiteFooter` sits after `</main>` again, in the composer (game-app.tsx), inside the inert `<div>` — the same DOM nesting as main (Choose rendered `<main>` + `<SiteFooter>` as siblings inside the inert div). Choose no longer renders SiteFooter or takes `onTakeTour` / `footerLead`. The registry `home` row now carries `footerFile: "src/components/game-app.tsx"` (new `footerFile` field: the header lives in choose.tsx, the footer in the composer).
- B3: the 4 e2e specs pass, specs untouched — mobile-home-overlap, kofi-persistent-cloud.mobile, grandpa-tasting-tour, friend-challenge-mc3-verdict (30 passed, 2 skipped, 0 failed, 27.2 min, built artifact, `--workers=1`). Friend-challenge confirmed alone: 14 passed, 1 skipped, 0 failed (10.9 min). Note (Polish round): the e2e evidence cited for the follow-up/polish is the narrow `layout-overflow` + `grownups-privacy-contact` run (10/10 PASS); the 4-spec set, when run locally, shows the same failures as main (pre-existing, not a PR B regression).
- S1: the lazy guard now also fails on `export … from "./SubjectPicker"` and the aliased re-export (`export … from "@/subjects/shared/SubjectPicker"`). Planted-fail proofs (both reverted): each plant fails the new test `SubjectPicker is not re-exported, by either spelling` with "SubjectPicker must not be re-exported (a re-export statically pulls the subjects chunk in)".
- S3: entry gzip 319,477 B (Ko-fi build; 319,315 B without) vs 323,865 cap — 4,388 B spare (was 4,903 B). Header add-on must stay lean.
- Size ceiling: game-app.tsx 2,277 lines (was 2,250). The B1 derivation lives in `use-play-main-props.ts`, so the composer carries only the hook call, the Play props and the footer JSX — but that is still +27 lines the shrink-only ceiling cannot absorb. The ceiling was raised 2,250 → 2,277 in `scripts/check-game-app-size.mjs` + its test, set to the real count in this reviewed change (the script's own process: a raised ceiling is set to the real count, in its own reviewed change). Brief gate (≤ 6,174) still passes with large headroom.
- Gates (fix round): tsc PASS, lint:arch PASS, lint:nav PASS (max-warnings 0), check-game-app-size PASS (2,277/2,277), full npm test 3,533/3,533 0 fail, build:pages PASS, entry 319,477 B vs 323,865, check:provenance (to confirm at commit).

## DOM equivalence note (B1/B2)

- Home: `<main class="atlas-home home-v5 relative mx-auto flex min-h-dvh w-full max-w-(--page-wide) flex-col px-5 pt-8 md:px-9">` + `<SiteFooter>` after `</main>` inside the inert div — byte-equivalent to main. `grandpa-coffee-run.tsx:755,766` (`document.querySelector("main.home-v5")`) finds it again.
- Play: loading / review / verdict / map `<main>` classes + `data-verdict-settled` match main's per-branch `<main>`s exactly; the verdict `<main>` carries the settle gesture handlers. Pool-error branch: loading `<main>` stands in (see deviation above).
- Exactly one `<main>` in the shell; the pageLocalMain allowlist is untouched (game-app.tsx, SubjectCase.tsx, SubjectPicker.tsx).

## 1:1 layer-baseline key moves (vs main 1a3191ae)

- `src/components/game-app.tsx|@/assets/home-v5/globe-fallback.webp` removed — the fallback lives in home-globe.tsx now, which keeps its own entry (`src/components/home-globe.tsx|@/assets/home-v5/globe-fallback.webp`).
- `src/components/game-app.tsx|@/map/satellite-map` → `src/components/game-app.tsx|@/map/satellite-map-host` — the satellite map loads through its host.

## S4 — Workers Builds note

- Workers Builds did not run on the PR #636 head (c6f3ee1e). Note in the PR body when updating it; CI on the final head is the G4 re-score.

## Graph

- Node: `use-play-main-props` (hook, `src/components/use-play-main-props.ts`) — derives the Play branch `<main>` props for the composer. Edge: `use-play-main-props` `depends-on` `Play` (places via `onPlacesChange`), `depends-on` `PlayLoaded` (branch order mirror).
- Node: `home-footer-placement` (decision) — SiteFooter after `</main>` in the composer, inside the inert div (B2). Edge: `home-footer-placement` `decided-by` the #636 review (FAIL at c6f3ee1e).

## Ruled out / deferred

- Growing the pageLocalMain allowlist: forbidden by Veeresh's ruling. The section + shell-`<main>` pattern is the redesign.
- The sweep's stashed commit-7 work was reference only (it renders `<main>` in extracted files) and was NOT applied as-is; the extraction was rebuilt from main with sections.

## Open questions

- Owner rulings Q3–Q5 (parallel to this PR): Q3 delete SubjectPicker's allowlist entry when it moves? Q4 router renders shell + `<main>` once above lazy screens? Q5 downward imports only + lint:arch ban on game-app.tsx re-exports?
- Kanban cards FW-11, FW-11.1 and TD-05.4 still need an owner ruling.

## CI e2e fix iteration (head aec59b07 → fix commit; 5 failures, 22 passed locally)

- #1 layout-overflow (320x568 scrollWidth 345 vs 320) — REGRESSION, header commit 2: removing `exitInMenuOnSmallScreens` left the ~203px Join pill in the actions row beside the 44px Menu button (row 333px > 280px header). Fix: restored `exitInMenuOnSmallScreens` on Home's SiteHeader (choose.tsx). This corrects the header brief's item 4 ("Join stays in the bar at every width") — it is physically impossible at 320px and contradicts the spec, which expects Join in the panel below 640px. Verified by probe: scrollWidth 320.
- #2 grownups-privacy-contact (768x1024, Menu button timeout) — REGRESSION, header commit 2's More split: at 768px only EXPEDITIONS + CASES + More fit (nav 240px), so CONTACT (4th) fell behind More with no Menu button to reach it (Menu hidden ≥768px). Fix: moved the Menu/More handoff from 768px to 820px — Menu button owns the nav below 820px, More split at 820–1023px (at 820px three links + More fit, 296px vs ~306px nav). Changed `MORE_BAND` (site-header-nav.ts), the menu-button hide / nav hide / icon-form / compact-band / More-band media queries (styles.css), and a stale comment (shared-shell.test.ts). Nav order untouched (CONTACT stays right after ABOUT, per the spec comment). Verified by probe at 768px: Menu visible, CONTACT :visible count 1 after open (678×44), panel count 0 after close.
  - Follow-up (same spec, newly unmasked): at 1024x768 the test then failed on nav overlap (3850: GET INVOLVED × Join). Root cause: the squeezed full nav (613px) does not fit its 510px box at 1024px, and the `min-width: 0` from the More-split fit fix lets the last link overlap Join. The full row needs 1365px of viewport, so the More split must cover 1024–1364px too. Fix: extended `MORE_BAND` to 820–1364.5px (and the More-band CSS gap rule to match). The split is adaptive — it only splits where the row overflows, so 1280px+ stays full. Verified by probe at 1024px: nav 366px (4 links + More, scrollWidth = clientWidth), CONTACT visible inline, zero overlap.
- #3/#4 endgame-share (both) — ENVIRONMENTAL, not a regression: the console gate caught 2× `ERR_TUNNEL_CONNECTION_FAILED` for pre-existing external requests (journal mp4s on `veeresh-bikkaneti.github.io/meridian-media`, crash-beacon POST to `meridian-crash-report.knowledgetest.workers.dev/ingest`). Both exist on main; PR B adds no external fetch. The sandbox proxy blocks external egress; CI runners have real egress. The share assertions themselves passed. No code fix; re-run to confirm.
- #5 round-loop-a11y 3D(a) — ENVIRONMENTAL/flaky, not a regression: all 8 attempts missed the 1200ms return beat (offsets 1789–3314ms, only 2–3 rAF frames) on this 1.5-CPU VM. The beat logic (`src/map/zoom-space.ts`, `satellite-map.tsx`) is untouched by PR B. No code fix; re-run to confirm.
- Gates (this iteration): tsc PASS, lint:arch PASS, lint:nav PASS (max-warnings 0), check-game-app-size PASS (2,277/2,277), site-header-nav unit 7/7, shared-shell + drawer 48/48, lazy-boundary pass, build:pages PASS, entry 320,430 B vs 323,865 (3,435 B spare), check:provenance (to confirm at commit).

## Owner ruling follow-up (2026-11-28) — header site-wide, Option A, Join pill in the bar

Owner ruling 2026-11-28 (supersedes the CI e2e fix's Join-in-drawer approach): the header stays **site-wide**; keep Option A breakpoints as built (☰ <820px, More ▾ 820–1364px adaptive, full row ≥1365px); **Join stays in the bar at every width as a compact pill next to ☰** — drop `exitInMenuOnSmallScreens` on Home. The 320px overflow is solved by the compact pill, not by moving Join to the drawer. `GAME_APP_SIZE_CEILING` 2,277 is **not** ruled — leave the ceiling as-is and flag `2,250 → 2,277` in the PR body for an owner ruling. Do not raise any other cap, baseline, or allowlist. game-app.tsx gets **zero new lines** (stay at 2,277).

- **Commit 1 — `fix(home): keep Join pill in header bar on phones (TD-06.16)` (remote `4bbd6551`).** Dropped `exitInMenuOnSmallScreens` on Home (choose.tsx:441) and removed the prop entirely from SiteHeader (type, destructuring, `data-exit-menu` attribute, drawer rendering) + the dead `data-exit-menu="sm"` CSS and `.site-header-panel-exit` rule — no screen uses the mechanism anymore, so Join can never be menu-trapped. The Join button now carries two labels: the full "JOIN THE JOURNEY" and a short "Join", toggled by CSS below `--bp-sm` (640px) — the long label is `display:none` at phone widths, so "Join" is the button's accessible name there. Synced `--bp-menu` in styles.css:148 from 1024px to the real 820px handoff. The `layout-overflow.desktop.spec.ts` expectation was updated to the ruling (it asserted Join-in-panel below 640px; it now asserts Join on the actions row at every width and NOT in the panel) — a spec update to match an owner-directed behavior change, not a weakening. Measured in the browser (probe): no overflow at 320/360/390 (scrollWidth == innerWidth), no overlap (logo / Join / Menu), Join 47px tall (≥44px), Join NOT in the drawer, label "Join" at 320 and "JOIN THE JOURNEY" at 640/820. Join contrast 6.06:1 (AA, above the 4.5:1 floor; the existing brown/cream combination does not reach AAA 7:1 — darkening the brown would change the shared `hv5-btn-brown` design, flagged for the owner). Gates: tsc PASS, lint:arch PASS, lint:nav PASS, unit (shared-shell + site-header-nav + drawer) 55/55, build:pages PASS, entry 320,405 B (3,460 spare), layout-overflow + grownups e2e 10/10 PASS, provenance PASS.
- **Commit 2 — `test(play): unit test use-play-main-props branches against PlayLoaded (TD-06.16)` (remote `4c9bc509`).** New `src/components/use-play-main-props.test.ts` (11 tests): renders the REAL hook (esbuild bundle, react-test-renderer) and asserts its branch order matches PlayLoaded's render order — loading (no places, incl. key mismatch) → review (review run past the end, PlayLoaded:1742) → verdict (challenge run past the end, or in summary phase, PlayLoaded:1753) → map (normal run mid-pool). Covers `data-verdict-settled` on verdict (false initially, true after `settleVerdict`; absent/undefined with no winner block; no settle handlers without a winner), and the settle-flag reset when the verdict branch deactivates. Note: async `act()` hangs under node:test — the test uses sync `act()` throughout. Gates: tsc PASS, lint:arch PASS, lint:nav PASS, new tests 11/11, build:pages PASS, entry 320,419 B (3,446 spare), provenance PASS.
- **Commit 3 — `fix(lint): lazy guard catches any path ending in SubjectPicker (TD-06.16)` (remote `f7f20ae8`).** Generalized the three guard regexes in `game-app-lazy-boundary.test.ts` from the two spellings (`./` and `@/subjects/shared/`) to ANY specifier ending in `SubjectPicker` (`(?:[^"']*\/)?SubjectPicker`). The dynamic `import("./SubjectPicker")` still passes (no `from`, no whitespace after `import`); type-only re-exports stay allowed. Planted-fail proof (each plant reverted, clean tree passes 21/21 after each revert): `export * from "../shared/SubjectPicker"` → FAIL (re-export test); `import { SubjectPicker } from "../shared/SubjectPicker"` → FAIL (static-import test); `export { SubjectPicker } from "@/subjects/SubjectPicker"` → FAIL (re-export test); `import SubjectPicker from "./deep/nested/SubjectPicker"` → FAIL (static-import test). Gates: tsc PASS, lint:arch PASS, lint:nav PASS, lazy-boundary 21/21, full `npm test` 3,559/3,559 (src; +11 from Commit 2), build:pages PASS, entry 320,418 B (3,447 spare), provenance PASS.
- **Commit 4 — `docs(branch-status): refresh #636 record for site-wide header and Option A (TD-06.16)` (remote `6ceb74ad`).** Refreshed this doc + the PR body file (gzip per commit, ceiling flag, Workers Builds note, lazy-guard proof).

## Gzip per commit (owner-ruling follow-up)

| Commit | Entry gzip | Spare (cap 323,865 B) |
|--------|-----------|----------------------|
| Base `5cfabb64` | 320,451 B | 3,414 B |
| 1 — Join pill in bar (`4bbd6551`) | 320,405 B | 3,460 B |
| 2 — use-play-main-props test (`4c9bc509`) | 320,419 B | 3,446 B |
| 3 — lazy guard any path (`f7f20ae8`) | 320,418 B | 3,447 B |
| 4 — docs refresh (`6ceb74ad`) | 320,419 B | 3,446 B |

## Ceiling — approved by the owner 2026-11-28

- `GAME_APP_SIZE_CEILING` went `2,250 → 2,277` in the fix round (B1 added ~27 composer lines to thread the `<main>` attributes). The ceiling was raised to the real count in that reviewed change. The owner **approved 2,277 on 2026-11-28** — the ceiling stays at 2,277 and game-app.tsx stays at 2,277 with zero new lines. No other cap, baseline, or allowlist raised.

## Polish (owner rulings 2026-11-28) — Join AAA + ceiling approved

Owner rulings 2026-11-28: (1) darken Join for AAA, scoped only — `.home-v5 .hv5-btn-brown` background `#6b4f18` (7.11:1 on `#fbf7ea`); do NOT change the shared `--hv5-brown-deep` token or other uses; hover `#5f4418` as-is (already 8.42:1). (2) The `GAME_APP_SIZE_CEILING` `2,250 → 2,277` raise is **approved** — ceiling stays at 2,277, game-app.tsx still zero new lines.

- **Commit 1 — `fix(home): darken Join pill for AAA contrast (TD-06.16)` (remote `bd50efda`).** `.home-v5 .hv5-btn-brown` background `var(--hv5-brown-deep)` → `#6b4f18` (1 line, `src/components/home-v5.css`). Hover `#5f4418` untouched; the `--hv5-brown-deep` token and all other uses untouched. Join contrast, browser-measured (computed styles, bg `rgb(107, 79, 24)` on fg `rgb(251, 247, 234)`): **light 7.11:1, dark 7.11:1** — both ≥7:1 (AAA). Gates: tsc PASS, lint:arch PASS, lint:nav PASS, unit (shared-shell + site-header-nav + drawer) 55/55, build:pages PASS, entry 320,412 B (3,453 spare), provenance PASS.
- **Commit 2 — `test(play): pin hook test to PlayLoaded and catch SubjectPicker.tsx (TD-06.16)` (remote `6554fa7a`).** (a) The lazy guard regexes now also allow an optional `.tsx` suffix, so ANY specifier ending in `SubjectPicker.tsx` fails. Planted-fail proof (each plant reverted; clean tree passes 21/21 after each revert): `import X from "./SubjectPicker.tsx"` → FAIL (static-import test); `import X from "@/subjects/shared/SubjectPicker.tsx"` → FAIL (static-import test); `export * from "../shared/SubjectPicker.tsx"` → FAIL (re-export test). The dynamic `import("./SubjectPicker")` still passes. (b) `use-play-main-props.test.ts` is now pinned to PlayLoaded's source (4 new tests, 15 total): PlayLoaded still contains `if (review && run.index >= pool.length)` → `<ReviewComplete` and `if (challenge && (run.index >= pool.length || run.phase === "summary"))` → `<ChallengeCompleteShell`, with review checked BEFORE verdict, and the hook still carries the three `<main>` class strings. Mutation proof: renaming `review` in the condition fails the pin test; reverted, 15/15 pass. Gates: tsc PASS, lint:arch PASS, lint:nav PASS, full `npm test` 3,563/3,563 (src; +4 pin tests), build:pages PASS, entry 320,419 B (3,446 spare), provenance PASS.
- **Commit 3 — `docs(branch-status): record owner rulings and real remote SHAs (TD-06.16)` (remote `d426f92e`).** Refreshes this doc + the PR body file (real remote SHAs, ceiling approved, e2e line, gzip table, Workers Builds note, lazy-guard `.tsx` proof, Join AAA ratios).

## Gzip per commit (Polish)

| Commit | Entry gzip | Spare (cap 323,865 B) |
|--------|-----------|----------------------|
| Base `6ceb74ad` | 320,419 B | 3,446 B |
| 1 — Join darken AAA (`bd50efda`) | 320,412 B | 3,453 B |
| 2 — hook pin + `.tsx` guard (`6554fa7a`) | 320,419 B | 3,446 B |
| 3 — docs refresh (`d426f92e`) | 320,420 B | 3,445 B |

## Next step

Final review PASS at `d426f92e`, waiting on the owner's merge word. No merge, no ready. The 5 header screenshots are stale (head aec59b07, Join-in-drawer) and must not be linked; awaiting Dinesh's plain-words go-ahead.
