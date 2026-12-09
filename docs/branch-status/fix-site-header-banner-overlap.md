# Branch status — fix/site-header-banner-overlap

**Goal:** the site header must never sit on a screen's banner. Owner
report, repeated (2026-12-09): "fix the header navbar, it is
overlapping on the banner."

## Measured root cause

- At rest (scroll 0) the geometry is clean on every route screen:
  picker world band top 109 vs header bottom 93 (16px clear); Home
  hero top 124.8 vs header bottom 118.8 (6px clear); case opening
  content top 237 vs 93. The header is sticky, in flow, opaque.
- The shell router resets scroll only on ITS screen changes
  (`use-shell-router.ts`, `useLayoutEffect` on `inAppScreen`).
  Why Learn swaps sub-screens inside one host (`SubjectPicker`:
  picker / case / dashboard) without changing the shell screen, so
  no reset fired. The picker is scrolled to reach a card; the case
  swapped in at that scroll plus anchoring shift — measured: a case
  opened at scrollY 714 (1280x800) / 781 (390x844), the sticky
  header (z-30) sitting on the case's opening content, the pair
  scrolled off. The IA shelf staging shows the same class: shelf
  opened at scrollY 274 / 618, its banner band hidden above the
  viewport, header overlapping the band's remainder by 37.5px.
- Full-page screenshot stitches made this easy to miss: they show
  the header once at the top after a manual scroll to 0, never the
  entry state a player actually gets.

## The fix (one shared place)

- `src/subjects/shared/SubjectPicker.tsx`: a `useLayoutEffect`
  keyed on the sub-screen (picker / case / dashboard) calls
  `window.scrollTo(0, 0)` — the shell router's own reset mechanism,
  applied in the one host every Why Learn sub-screen renders
  through. No per-screen patches; the header's look is untouched.
- Regression pin: `tests/e2e/subject-case-navigation.spec.ts` —
  "a case opens at the top: its opening content rests fully below
  the header" (scrollY settles to 0; the detective pair's top is at
  or below the header's bottom edge). Proven red on the pre-fix
  build (scroll never settled to 0), green after.

## Evidence

- Before/after entry measurements + viewport captures:
  `~/workspace/header-overlap-evidence/` (before/, after/).

## Open

- SubjectDetectiveHost is a speech wrapper, not a screen-swap
  host — checked, not affected.
- The IA shelf/dashboard designs (staging only) inherit this fix
  when they land on this host; the staging copy carries the same
  host reset for its mock captures.
