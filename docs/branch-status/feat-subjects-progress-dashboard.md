# feat/subjects-progress-dashboard — branch status

**Task:** Slice 4 of the Why Learn programme (issue #696): the "Your progress" dashboard, scoped to the globally-set age band only. Draft PR only — the owner merges. Base: main `de6104c14d4a712c40c0d8adca2381c5cd12d101` (re-measured at build start; main had not moved).

**What changed, per unit:**
- **Unit 1 — dashboard derivation + screen + picker entry:** new pure derivation `src/subjects/shared/progress-dashboard.ts` (`dashboardBlocks`: one block per picker row in the picker's fixed order, numbers from the shared `bandProgress` — the same derivation the picker cards use, so the dashboard's "N of M solved" and "Resume · Case K of M" cannot disagree with the card's). New screen `src/subjects/shared/ProgressDashboard.tsx`: current band only, per subject "N of M solved" beside a progress bar (the text is the bar's equivalent, kept adjacent; the bar also carries role/aria values), Resume only while the band has progress (opens the subject's case through the picker's own open path, which deals the first unsolved case — the case the label names), Start over only while the band has progress via the shared `BandStartOverControl` scoped confirm, clearing only this band for this subject via `clearBandSubjectProgress`; no progress reads "Not started" with no controls. No cross-band totals, no other-band rows, no subject-level aggregates, no new stored data. `SubjectPicker.tsx`: a "Your progress" pill in the hero row beside the age-picker cluster opens the dashboard as a screen inside the subjects flow; a band change re-scopes it in place, as it re-scopes the cards. Touch targets ≥44px (`min-h-11` on the entry, Back, and Resume controls), visible focus via the shared Button, labelled controls, arrival focus on the dashboard heading.
- **Unit 2 — tests:** unit pins in `src/subjects/shared/progress-dashboard.test.ts` (negative first) and the hermetic e2e spec `tests/e2e/subject-progress-dashboard.desktop.spec.ts`.

**Verification (built tip, hermetic recipe):**
- Gates: `npm run typecheck` clean; `lint:arch` clean; `lint:nav` clean; `lint:subjects` GATE PASSED; `lint-cards` GATE PASSED; full unit suite 3,789 pass / 0 fail.
- Entry size: base (clean build of `de6104c1`) 322,587 B gzip; head 322,585 B gzip — the dashboard rides the lazy subjects chunk; cap 323,865 B, 1,280 B to spare on head.
- E2E (build:pages, flock, --workers=1): new dashboard spec PASS (seed two bands → only band A numbers → Resume lands on the named case → Start over clears band A only, band B and Physics intact → switch band → band B numbers). Neighbours: subject-card-crud, subject-progress-resume, subjects-picker all PASS; subject-case-navigation 1 failure = the documented console-watch sandbox quirk (`ERR_TUNNEL_CONNECTION_FAILED` in the detective flow, identical on unmodified main) — adjudicated, not chased. Totals: 18 passed, 1 failed (the quirk).
- Plant proof: breaking the band scoping in `dashboardBlocks` (aggregating across bands) made 3 of 5 dashboard unit tests FAIL; reverted, 5 of 5 PASS.

**Interpretations (flagged for review):**
- A subject with no cases in the current band (picker "Coming soon") shows "Coming soon" on the dashboard rather than "Not started"; released subjects with no progress in the band read "Not started" with no controls, per the issue.

**Still open:**
- Owner's review and merge word. Nothing else is owed.
