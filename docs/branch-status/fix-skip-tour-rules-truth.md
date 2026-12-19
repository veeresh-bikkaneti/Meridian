# fix/skip-tour-rules-truth

[chrome] FW-09.19 Skip-tour + rules truth (owner tap 2026-12-18,
council 80/20 fix 1).

- [x] Skip pill below header token; menu geometry clear.
- [x] One detectiveRulesLine(config) shelf + case; lock notes true.
- [x] Unit per band, sabotage red->green; arch/nav/provenance.
- [ ] Third-party review exact head; merge owner word.

- Opera REQUEST CHANGES cure: build CI red was board bookkeeping (FW-09 rollup total 16 vs 17 subtasks; planning map missing FW-09.19). Both cured; no game code change.

- Opera RC cure (ce558920): hamburger negative test was not executed in CI. Added dedicated e2e-grandpa-tour job (Ko-fi build env, grandpa-tour project, hamburger test only).
- Opera RC cure 2 (949254e5 e2e-grandpa-tour red): tour never reached walk — first-run tutorial invite interactives in measurement. Hamburger test seeds meridian.tutorialSeen=1 (dismissed-invite state) + measured diagnostic on walk timeout.
- Opera RC cure attempt 2 (2eab1dd0 e2e-grandpa-tour red, job 155347753105): diagnostic mode=seated, failure screenshot = read-aloud modal covering page (tutorialSeen seed unmasked next first-run ask). Hamburger test seeds full returning-player state (tutorial + age 7-10 + read-aloud sometimes), clears walked-session/tour-date flags, diagnostic names stage/reduced-motion/flags/modal. Assertions unchanged.
- Opera RC cure attempt 3 (3ffb8e89 e2e-grandpa-tour red, job 155359655244): root = BootSplash shared-footer scene claimed meridian.grandpa.walkedSession before Home mounted, Home tour seated unwalked. Cure recreated in fresh clean worktree lane (opera decision 7853095418; flagged tree untouched): claimWalk opt-out — splash footer grandpaClaimWalk={false}, scene renders unchanged, writes no flag; every real page still claims. Negative unit test (splash mount no flag, next mount walks) + shared-shell splash assertion. Sync: merged main 72af1b01 (#762), board union FW-09.18+FW-09.19, rollup 11/19, 105 subtasks.
- Detective cure (43ce5e55: e2e-grandpa-tour green, detective+gate red 78 pass/1 fail/6 skip): sole failure detective-sound (k) #478 at spec:959 — poll waited 60s for first trail clip `ended`. Root: splash claimWalk cure made the session walk real; trail quips rotate every 7s, clips run 9-13s at the recorder's 0.25x, so each clip is stopped (paused, never ended) by the next — predicate unsatisfiable, channel never free. Cure test-only: (k) seeds returning-player walkedSession=1 (same class as its tutorial/age/read-aloud seeds; Grandpa walk is not (k)'s subject), asserts every grandpa scene seated, and the free-channel poll now checks no trail clip sounding instead of first-clip-ended. Watson/greeting assertions unchanged.
- Detective cure 2 (5e2fba82: e2e-grandpa-tour green, detective+gate red 78 pass/1 fail/6 skip, run 50395103135): (k) seated poll timed out at spec:960. Root [CI artifact error-context + screenshot]: poll ran on the Map Games shelf, whose footer carries no Grandpa scene — modes list empty, predicate unsatisfiable regardless of seed. Cure test-only: seated poll moved to Home before openMapGames, where the scene mounts; same predicate/assertions, seed regression still fails there. Trail free-channel poll unchanged.
- Detective cure 3 / owner ruling option (a) (26af9e12: detective+gate red, (k) seated poll spec:937 timeout on Home; rock [review] 7857995054, Veeresh 2026-12-18 19:03 CST): Home footer Grandpa scene is a lazy chunk below the fold, not yet mounted when the poll ran — empty modes list. Cure test-only: scroll `.grandpa-band` into view before the seated poll so the lazy scene mounts; same predicate/assertions unchanged, nothing weakened. Clean lane only, flagged tree untouched.
