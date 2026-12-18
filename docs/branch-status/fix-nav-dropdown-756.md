# fix/nav-dropdown-756

[chrome] FW-09.16 navbar dropdown cure for issue #756 (owner-approved
overlay mockup 2026-12-18): one NavBar config + NavDropdown overlay
(src/components/ui/nav-bar.ts) for Home, default pages and the mobile
drawer; bespoke home nav and the plain-link default nav deleted;
dead #map-games destinations fixed to #home-map-games; panels keyed,
CSS-anchored, zero hero movement. Board card FW-09.16 (owner chrome)
rides this branch. Ready for review only — firefox blackbox on the
exact head owed; merge is the owner's word.

Consistency cure (owner defect 2026-12-18): header breaks out of the
page column to one centred 1240px bar on every page (was 536-1240px;
nav ran under JOIN on narrow pages, panel width changed per page);
back slot ordered after nav; home JOIN is the shared pill; unknown
routes get the shared error screen with navbar. Route-geometry e2e
pins identical header/nav/JOIN/panel across 8 routes.

E2E cure (CI red on b8c6b109): fit-ladder B/C narrowed the page
column, which no longer narrows the breakout bar — spec now pins
column-narrow stays inline (owner consistency) and narrows the bar
to prove the fold; GeoDetective 360 overflow (scrollWidth 370) was
the back slot double-counting row gap (extra 18px margin) plus a
non-shrinkable slot — margin removed, slot min-width 0.
