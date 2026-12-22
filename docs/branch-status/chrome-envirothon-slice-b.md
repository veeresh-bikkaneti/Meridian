# Branch status — chrome/envirothon-slice-b

Owner: chrome. Slice B dark, owner-approved 2026-12-21, stacked on
#916 (`chrome/mental-math-envirothon-slice-a`, restacked by merge
onto head `16a8d665`).
Rock is the reviewer for this feature (owner ruling 2026-12-21).

- [x] Certificate on the end screen for the 8 dark stations:
  name typed on-device, kept in component state only, drawn into
  the saved PNG; never stored or sent
- [x] Learner Read-more after the answer: official citations
  (USDA-NRCS, USGS, USFWS, USFS, EPA, NCF-Envirothon) pinned in
  `src/subjects/kit/coursework.ts`
- [x] Video poster tap-to-load (WV Conservation Agency Envirothon
  training videos): nocookie embed, captions on, nothing loads
  before the tap
- [x] Current Issue rotating-theme seed: 10 records (3/5/2),
  runoff/watershed theme, no year in kid text, 4 close choices
  at 10–18/18+, dark `released: false`
- [x] Field Plan: 8 records (2/4/2), labelled oral practice
  substitute everywhere it names itself, dark
- [x] Plate gap fixes redrawn answer-blind by construction:
  wildlife claw-print (exactly 4 toes + claw marks), skull-teeth
  (flat ridged molars, no fangs), Mental Math ten-percent
  (exactly ten equal shell groups), soil triangle ×2 (labelled
  CLAY/SAND/SILT corners, grid, no digits), forest basal-one-trunk
  (cut disc with rings + bark rim), field azimuth-dial (N only,
  no numerals — needle does not state the keyed heading),
  compass-four (N/E/S/W rose)
- [x] Validators wired in prebuild: current-issue, field-plan
- [x] Rock RC cure (comment 7925454575): shared helpers, live
  official read-more URLs, distinct plates, Field Plan title
- [ ] Rock re-review + blackbox on exact head
- [ ] Educator queue before any flip: verify each video is
  human-spoken with working captions (flagged `educatorVerify`
  in coursework.ts — scripted check was SSL-blocked), sign off
  all UNVERIFIED records (Current Issue 10 + Field Plan 8 + the
  slice A 88), plate accuracy at full size
- [x] #916 merged 2026-12-21 (6f43f54b); this PR retargeted to
  main and synced by merge after #943 reverted #839 (d9701ef3) —
  sole conflict package.json union (slice-B validators kept,
  live-board snapshot step dropped with the revert); board files
  equal main, no in-repo #936 card yet (issue #940 was the live
  board card, reverted with #839)
- [ ] Flip: owner word only, one station first

- Rock fixes cured: read-more video external link (no CSP widening), correct-choice positions varied + test, cost-share/monitor-first plates redrawn to scenes, certificate/read-more render test. Dark, educator gate stands.
