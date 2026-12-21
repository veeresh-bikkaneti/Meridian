# fix/bench-behind-pair

Bench behind the pair, mugs deleted (TD-24.4, firefox claim).
Owner 2026-12-21: mugs flying, bench should be behind them.
Council Option B (architect binding): standing clear.

- Layer back to front: bench backdrop SVG, Holmes 128 px left,
  Watson 96 px (0.75x) right, muted badge. Nothing in front of
  the figures; slot stays 132 px; feet share the ground line
  (bottom: 0); background invisible, no halo or shadow ellipse.
- Bench redrawn as backdrop: width min(320px, 92%), height
  84 px, legs to the ground line, two backrest slats with tops
  ~72 px above ground (waist height, never neck/head), seat
  plank 35-44 px above ground (knee height, behind knees),
  transparent gaps, no armrests, existing wood tones, thinner
  strokes. `data-testid="detective-bench-board"` and class
  `detective-bench` unchanged; pair-guards untouched (frozen).
- Mugs deleted entirely: cupSvg, detective-coffee-* nodes,
  .detective-bench-cup* CSS, sip keyframes. No relocated mugs.
- Motion: bench watch dip deleted (it suppressed Holmes's speak
  bob); only the speaker's finite whole-figure bob runs.
  Reduced motion: bench/board transition none, figure bob none
  (pair-drawing rule), static read correct.
- Copy: CASE_OPEN duet lines carry no sit/coffee/sip wording —
  no copy change. The pair-host film transcript describes the
  film (bench + mugs) and is left as-is.
- Board: prod-live.bench-cups (FW-09.8, Done, PR #738) checked,
  no drift. New firefox claim TD-24.4 In progress, owner
  firefox, branch fix/bench-behind-pair; pr-number-map row
  added once the draft PR number exists.
- Tests: detective-staging.spec.ts cup/sip/watch assertions now
  assert coffee count 0, board paints before figures, and no
  sip/bench-watch animation; board/height/geometry assertions
  unedited.
- Pin note: pair-guards finite-motion count floor 15 -> 14,
  named in-file: deleting bench-watch + both sip animations
  took the shipped count 17 -> 14, floor tracks it exactly.
  No other guard touched.

- Cure 2026-12-21 (owner, supersedes bench-behind): "since they
  are standing no need for bench" — bench backdrop SVG and
  .detective-bench-board/-faded CSS deleted entirely. Standing
  pair only, no bench, no mugs, background invisible; slot stays
  132 px, feet on the ground line, speaker bob and reduced-motion
  rules intact. detective-staging now asserts bench-board count
  0 (stronger than board-visible/behind). Historical "bench"
  stage/class/testid names retained to avoid churn; pair-guards
  untouched (frozen, no pin change this cure).
