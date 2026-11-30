# fix/header-nav-wide-inline — branch status

Base: origin/main `f584cbaf` (contains #650, "fix(ui): collapse the site
header nav when it cannot fit the capped row").

## Done

- The Home header keeps all seven nav links inline at 1280, 1366, 1600,
  1920 and 2400. From 1365px the full spacing is tried first; if the row
  overflows, the compact spacing (the band's values) is applied through
  `data-nav-compact` on `header.site-header`; only if that still overflows
  does the row collapse behind Menu (`data-nav-collapsed`, unchanged).
- The row is re-probed from the `.site-header-row` inline size, not the nav's
  own box, so a container that widens with no window resize unfolds the nav.
- Unfolding the nav while the menu is open closes the menu.
- Attribute-driven styles reach the nav and the Menu button two to three
  animation frames late in the browser. Every header attribute change goes
  through a settle step: the nav is hidden (visibility only) until the
  computed styles match the state, then one re-probe runs. A fixed frame
  count was not enough (a Menu button still shown widened the actions block
  and re-collapsed a row that fits), so settle waits on the styles, with a
  12-frame guard.
- Comment fixes at the Menu-button rule and the layout-overflow spec timeout.
- The CSS-text container-fit pin in `shared-shell.test.ts` is deleted; the
  e2e cases A–C prove the collapsed CSS behaviourally.

## Next

- Owner: PR title (no TD ID was minted; see open questions).
- Owner: confirm the 10px compact nav gap (see below).

## Open questions

- PR title: `fix(ui): keep the header nav inline on wide windows at the capped
  row`, no TD ID. Owner decides whether a TD ID is wanted.
- Compact nav gap is 10px, not the 14px the build brief lists. The More band
  rule sets `.site-header-nav { gap: 10px }` for the whole 820–1364.5 band, so
  10px is the geometry 1280 renders today; 14px at 1920 measured 24px wider
  (613px vs 589px), which does not fit at 1366. The compact block in
  `styles.css` documents this.
- Focus on unfold: focus inside the panel moves to the first inline nav link
  (after the row renders); otherwise focus is untouched.
- Resizing (or a font load) while the menu is open in the collapsed state
  closes the menu. The unfold path closes it; the transient unfold during the
  re-probe is the cause. Accepted: the menu closes on resize.

## Ruled out

- Watching the nav's own box for re-probes: loops (compact → full → overflow
  → compact). The row observer does not depend on the nav's state.
- Putting the compact rules on the nav's own class or on custom properties:
  both read the stale value in the same task as the attribute change.
- Measuring compact straight after the attribute change: reads full-spacing
  geometry (the lag above).
- A fixed two-frame settle: the Menu button lags three frames, so a stale
  Menu button can re-collapse a fitting row with no re-probe to recover.

## Graph

No nodes or edges added or changed on this branch.
