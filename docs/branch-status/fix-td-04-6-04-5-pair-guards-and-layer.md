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

Base: origin/main `f8c3db1e` at build start; cure round 1
merged main `6f43f54b` (#916) in, no conflicts.

## State

- AC-1 PairHost layer cleanliness: deps injection in
  `pair-host.tsx` + `pair-host-line.ts`; shared wiring once in
  `src/hooks/pair-host-deps.ts`, injected by `play-loaded.tsx`
  and `flags/pick-flag-screen.tsx`.
- AC-2 god-test split: 4,959-line file split into 21 focused
  modules, each < 1,000 lines (max 845); 13 tests became 17
  (focus-pin fixtures chunked), assertions 151 -> 160 with
  duplicated setup, 628 sabotage fixtures preserved.
- AC-3 loader/CSS guard hardening: non-import loaders fail
  closed, pair-adjacent modules allowlisted, escaped/
  case-insensitive CSS+HTML scan incl. public/, custom
  animate-*/arbitrary/split-string ban, camelCase inline
  timing ban, cross-selector pair rules scanned.
- AC-4 a11y/focus: summary + video carry explicit
  `:focus-visible` rings; video is `tabIndex={-1}` (ring, no
  Tab stop — Play/seek/sound/transcript/Close are the cycle);
  Watch no longer advertises `aria-expanded`
  while inert; unmount-while-open restores focus and un-inerts,
  proved by a render-level behavioural test (mutation-checked:
  focus restore, fallback, and un-inert removal each turn red).
- AC-5 cross-selector motion co-match: duration x count
  compounded across co-matching selectors bounded by the
  4.8s budget; per-selector span bound tightened <5s -> 4.8s.
- AC-6 regression + board: entry JS gzip 320,707 B
  (limit 323,865 B); board cards In progress in PR #952.

## Open (live-browser / third-party proof)

- Computed-outline / activeElement journey, screen-reader pass,
  Tailwind generated CSS, WAAPI/keyframe outline animation,
  shadow DOM, forced-colors: need executed browser proof, listed
  for owner sign-off rather than claimed closed statically.
