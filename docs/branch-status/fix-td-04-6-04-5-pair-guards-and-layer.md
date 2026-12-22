# Branch status — fix/td-04-6-04-5-pair-guards-and-layer

## Capsule

Outcome: TD-04.5 + TD-04.6. PairHost stops importing game-domain
code (script catalogue, voice channel, sound toggle, read-aloud
pref are injected by the mounting screens through a typed deps
prop), and the pair-guard suite is split into focused modules
with its loader/CSS/motion/a11y residuals closed or listed open.
Player-visible pair behaviour is unchanged: one voice at a time,
answer-blind shown text only, captions show the spoken words,
finite motion inside the 4.8s budget, reduced-motion stills.

Base: origin/main `f8c3db1e20b143bbd167aa1936e18cf53e89b2c8`
(live-verified 2026-12-21; main had not moved at build start).

## State

- AC-1 PairHost layer cleanliness: deps injection in
  `pair-host.tsx` + `pair-host-line.ts`; wiring in
  `play-loaded.tsx` and `flags/pick-flag-screen.tsx`.
- AC-2 god-test split: pending.
- AC-3 loader/CSS guard hardening: pending.
- AC-4 a11y/focus: Watch no longer advertises `aria-expanded`
  while inert; unmount-while-open restores focus and un-inerts.
- AC-5 cross-selector motion co-match: pending.
- AC-6 regression + board: pending.

## Open (live-browser / third-party proof)

- Computed-outline / activeElement journey, screen-reader pass,
  Tailwind generated CSS, WAAPI/keyframe outline animation,
  shadow DOM, forced-colors: need executed browser proof, listed
  for owner sign-off rather than claimed closed statically.
