# fix/header-nav-overlap — branch status

## Done
Home (and every shell) header: the seven-item inline nav can no longer
slide under the JOIN THE JOURNEY pill when the page column caps the
header row. The fit is measured from the nav's own box at every width:
inside the 820–1364.5px band the More split still answers an overflow;
above it the nav reports the overflow and SiteHeader sets
`data-nav-collapsed`, whose styles hide the inline row, show the
existing Menu button and let the existing menu panel open (Join stays
on the actions row at every width — owner ruling 2026-11-28).
Re-probes: window resize (+ one trailing re-probe two frames later),
every font batch (`loadingdone`, not just `fonts.ready`), and any
change in the nav's own box size (`observeResize`, full row only).

## Numbers (base b7401dd1 → head)
- Entry gzip: 320,667 B → 320,878 B (+211; limit 323,865 B)
- noUpwardImport 0 → 0; noRawIo 0 → 0; shell-ban entries 1 → 1
- npm test: 3,589 pass / 0 fail on head (base count 3,588 + 1 new
  source pin in shared-shell.test.ts)
- Composer untouched (1,880 lines, at ceiling); `git diff
  src/routeTree.gen.ts` empty; src/routes/-game-app.tsx untouched.

## Measured bug (base, built app)
Row is 1208px at every viewport ≥1280 (column cap 80rem − 72px
padding). At 1920/2400: nav clientWidth 684 vs scrollWidth 805;
GET INVOLVED right edge 1448 vs actions left edge 1361 (~87px under
the Join pill); Menu button display:none. At 1280 the compact band
fits (589/589) and is unchanged by this branch.

## Gates (head)
- typecheck PASS · lint:arch PASS · lint:nav PASS (max-warnings 0)
- scripts suite (layer-rule, layer-baseline, test-regression-wave,
  check-game-app-size): 55 pass
- check-game-app-size PASS · check-test-seams PASS ·
  check:provenance PASS (before publish)
- build:pages PASS · check:entry-size PASS · check:seam-bundle PASS
- E2E (layout-overflow.desktop.spec.ts, --project=desktop):
  base 5 passed / head 6 passed (the new case is the 6th); the file
  passed 12 consecutive full runs on the final two builds locally.
- Workers Builds does not run on PR heads.

## Planted failures (final head; plant → FAIL → revert → PASS)
- P1 — fit check made a no-op at innerWidth ≥1365 (today's bug):
  `npx playwright test tests/e2e/layout-overflow.desktop.spec.ts
  --project=desktop -g "never slides under Join"` →
  FAIL: `1920 "GET INVOLVED" right edge vs actions left 1361 —
  Expected: <= 1361.65625, Received: 1447.796875`. Revert → PASS.
- P2 — `.site-header-row, .site-header-nav { flex-wrap: wrap; }`:
  same command → FAIL: `1920 nav/actions on one row —
  Expected: <= 2, Received: 79.375`. Revert → PASS.

## Found while testing (fixed in this branch, commits 3–5)
The resize measurement can run a frame before layout settles: at
1920px it read the 1280px compact geometry (scrollWidth 589) while
matchMedia already reported the wide band, and no event fires when
the full spacing lands — the row stayed overflowing (or, in-band,
stuck in More mode) until a manual resize. Cures: `loadingdone`
re-probe, the nav-box ResizeObserver re-probe, and one trailing
re-probe two frames after each resize. All three are one-shot or
gated, so none can loop.

## Open questions
- PR title carries no TD ID: there is no finished card for this
  header bug and CI does not require one. Owner to assign an ID or
  accept the unnumbered title.
- Default taken: collapse behind the Menu button when the full row
  does not fit (no typography squeeze at full spacing). At 1280 the
  row still fits inline under the existing compact band, unchanged.

## Graph
No new nodes or edges: the change is inside the existing SiteHeader /
SiteHeaderNav components and styles.css shell rules.

## Next step
Siloed reviewer pass on the draft PR; only Veeresh merges.
