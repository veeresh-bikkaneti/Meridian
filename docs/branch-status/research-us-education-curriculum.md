# Branch status — research/us-education-curriculum

## Done
- US education curriculum research pack added as the first ingest of
  the repo knowledge base (AGENTS.md §13): the immutable pack lives
  in `raw/us-education-curriculum/`, with its summary at
  `wiki/sources/us-education-curriculum.md`, the concept page
  `wiki/concepts/why-learn-tiers.md`, and index + log updated.
  (Owner's instruction, 2026-11-24: "push all the research into a
  feature branch labeled research on US education curriculum";
  "Everything has to live in remote Gits".)
- Contents: CURRICULUM-DESIGN.md (district sample justification table
  for both cohorts, 4-tier structure + collapse-to-3 note, 6x4
  curriculum matrix, 96 case-file prompts, gap & priority
  recommendations, Data-not-available register), SOURCES.md (128
  deduplicated sources), evidence/ (5 research lanes + 4 council
  memos).
- Research only: no code, no content records, no behaviour change.
- Revision 2026-11-25 (owner's decision documents of 2026-11-25;
  owner's word "Fix it" 2026-11-26): added
  `raw/us-education-curriculum/REVISION-2026-11-25-living-world.md`
  and `raw/us-education-curriculum/evidence/lane6-life-science.md`;
  wiki summary, concept page, index, and log updated.
  - Living World adopted: Biology/Life Science is a protected
    first-class strand inside General Knowledge (id `life-science`,
    one-third T1–T2 GK planning target). Options A (7th category)
    and C (unprotected distribution) rejected, with triggers for
    revisiting a 7th category recorded.
  - Confidence standard replaced (High = 2+ independent primary
    sources, narrow-fact single-source exception). Audit of 475
    tags ruled 10 corrections, stated in the revision document
    because the original raw files are immutable.
  - Inventory audit: 78 items classified, 0 Primary Living World,
    0 cross-tagged, 0 of 8 domains represented. Every Living World
    item must be authored new.
  - Lane 6: 13 structured NGSS evidence records (LS-001 to LS-013).
    LS1/LS2 anchored T1–T3; LS3/LS4 anchored at T1 only; T4 has no
    national standard (Data not available).

- Revision 2026-11-26 (owner's required curriculum direction, 2026-11-26; responds to the external audit `meridian-audit-vs-plan-2026-11-26.md` of this branch @ 447ff41): competition-anchored rebuild of the five pillars on the existing T1-T4 tiers. Added `raw/us-education-curriculum/REVISION-2026-11-26-competition-anchored-rebuild.md` plus evidence lanes 7-10 (olympiads; young scientist + environmental competitions; safety/situational/riddles; district pacing-guide pass with the NCES CCD federal layer). Audit gaps A1-A5 and P1-P5 each mapped to a closing lane; 5 pillars x T1-T4 x competition benchmarks; depth rule = base anchor + competition ceiling anchor per cell. Competition eligibility verified on organizer official pages 2026-11-26; revised confidence standard (2026-11-25) applied. Wiki (us-education-curriculum, why-learn-tiers, index, log) updated; no existing raw file edited; research only, no code, no content records.
- Gap-closure pass 2026-11-26 (5 tasks + review pushback fixes):
  1. Promoted Biology to standalone 7th subject card (`src/subjects/biology/index.ts`, `items.ts`, `BiologyCase.tsx`, `src/subjects/shared/picker-rows.ts`, `SubjectPicker.tsx`), superseding the interim Living World strand decision (`raw/us-education-curriculum/REVISION-2026-11-26-biology-7th-card.md`, verbatim owner words recorded in `REVISION-2026-11-26-review-pushback-fixes.md` §5).
  2. Finished Biology Lane 6 Pass 2 (`raw/us-education-curriculum/evidence/lane6-pass2-heredity-evolution.md`): added 12 NGSS records (LS-014 to LS-025) for MS-LS3, MS-LS4, HS-LS3, HS-LS4 with TX/FL/CA corroboration and USABO as T3 ceiling.
  3. Added NCF-Envirothon & Kansas Envirothon benchmark (`raw/us-education-curriculum/evidence/lane11-envirothon-benchmark.md`) + pushback corrections (`REVISION-2026-11-26-review-pushback-fixes.md` §3): Kansas core 5 incl. Rangeland PLUS Current Issue & Oral Presentation; St. John's Catholic School (Beloit, KS) 2024 Geneva NY, 2025 Calgary 24th/51, 2026 Mississippi State Team #2640 (`499.00`), `"12th place"` downgraded to `[Moderate]`.
  4. Split `69` `10-18` items (`60` pre-existing: `35` T2 / `25` T3; `9` Biology: `5` T2 / `4` T3; total `40` T2 / `29` T3) and tagged `math-number:fractions:compare-unlike` to Grade 5 in `src/subjects/shared/tier-tags.ts` (data-only at runtime); `H01–H03` promoted in research pack while `docs/scaling/humanities/screened-topics.md:49` still reads `UNVERIFIED`.
  5. Verified primary citations (`g = 9.8 m/s²`, CCSS 6–8, Eanes ISD on TEA), authored Wave 1–4 Biology content (`src/subjects/biology/items.ts`), and added `biology` to `scripts/lint-subject-leads.mjs`. Updated `wiki/` pages and `wiki/log.md`.
  - Measured gates (`2026-11-26`): `src/subjects/*/*.test.ts` `342/342` PASS (`tier-tags.test.ts` `2/2`); `lint:nav` PASS; `lint-cards.mjs` PASS; `build:pages` PASS; `lint:subjects` exits 1 (`GATE FAILED (8)` on pre-existing `journals` mismatches; `biology` has `0` findings across `leads=1021`); Playwright E2E NOT RUN.
- Curriculum authoring & runtime wiring W1–W5 (`2026-11-26`):
  - **W1** (`4a296eec`): authored 10 Wave A GK Pillars 3–5 items (road/bike/GDL safety H01–H03, situational awareness, competition riddles; 6 at `10-18`).
  - **W2** (`2a1acde4`): authored 14 Wave B GK Environmental Studies items (NGSS ESS/LS2 at T1–T2 + NCF-Envirothon 5 stations, Oral Presentation, and Kansas Rangeland at T3; 11 at `10-18`) and cured Wave A leads.
  - **W3** (`20d9b12f`): authored 6 Wave C quantitative T3 Olympiad-ceiling `10-18` items (2 Physics `F=ma`/USAPhO, 2 Chemistry USNCO, 2 Social Studies C3 9–12).
  - **W4** (`bfa390ce`): added Biology record validator, unit tests, and educator review packet.
  - **W5** (`85983b8d`): tagged all 23 new `10-18` items in `src/subjects/shared/tier-tags.ts` (92 total: 47 T2, 45 T3), added `sequenceByCurriculumTier(items, group)` (T2 before T3 for `10-18`, unchanged for `7-10`/`18+`), wired it in `src/subjects/shared/SubjectCase.tsx`, and added the 7-card picker + Biology case test in `tests/e2e/subjects-picker.desktop.spec.ts`.
  - Measured gates W5 (`2026-11-26`): `src/subjects/*/*.test.ts` `354/354` PASS (`tier-tags.test.ts` `4/4`); `npm run lint:nav` PASS; `node scripts/lint-cards.mjs` GATE PASSED; `npm run build:pages` PASS; `npx tsc --noEmit` 0 errors in touched files (pre-existing `.stories.tsx` and `src/play-lab/components/ScaledHomeMockup.tsx` errors only); Playwright (`--workers=1`): `tests/e2e/subjects-picker.desktop.spec.ts` `7/7` PASS, `tests/e2e/home-layout.desktop.spec.ts` `6/14` PASS / `8` pre-existing FAIL (`credits-link` strict mode 2 elements across 6 viewports; `review on spot cards` 1 card in 3 columns at `768x1024` and `1280x800`).
- Review record (2026-11-26): Councilor C adversary review of the
  pushback-fixes tip (`6a6258b8`, rewritten as `4531ea1f` on 2026-11-30 with identical content) ended with the verdict `NO OBJECTION`
  (reported by the owner in the 2026-11-26 session; written into this
  file per AGENTS.md section 5 because the review run did not record it
  here itself).
- Owner decision, verbatim, 2026-11-26, Biology 7th card (Option A),
  confirmed as the owner's own words in the 2026-11-26 session; also
  quoted in `raw/us-education-curriculum/REVISION-2026-11-26-review-pushback-fixes.md` section 5:

  > "1. Promote Biology to its own 7th subject card:
  > - Update `src/subjects/registry.ts` to add `biology` (`Biology`) as a standalone subject card alongside Math, Physics, Chemistry, Social Studies, Journals, and General Knowledge (keeping the 3 age bands: `7-10`, `10-18`, `18+`).
  > - Update the research/wiki decision docs to record that Option A (7th category) is now approved, superseding the interim General Knowledge strand decision."

  > "Biology (New Standalone 7th Card): Promoted out of General Knowledge so life sciences are clearly visible and never buried."

- Merge-ready pass (`2026-11-30`, owner's choice "Make it merge-ready"; PR: "No, push only"):
  - Merged `origin/main` (39 commits) into the branch: no textual conflicts. Main's subject-kit refactor moved `registry`/`answer`/`years` into `src/subjects/kit/` and replaced each `*Case.tsx` with `case-config.tsx`; Biology ported to match (`biology/case-config.tsx` added, `BiologyCase.tsx` removed, imports in `biology/index.ts`, `items.ts`, `records.test.ts`, `shared/tier-tags.ts` repointed). T2->T3 sequencing in `SubjectCase.tsx` survived the merge.
  - Measured gates (`2026-11-30`): `npx tsc --noEmit` 0 errors; `npm test` PASS; `npm run test:worker` PASS; `node scripts/lint-cards.mjs` GATE PASSED; `npm run lint:subjects` GATE PASSED (7 subjects, `leads=1244`; the earlier Journals failures are gone after the merge); `lint:nav` PASS; `lint:arch` PASS; `build:pages` PASS. Playwright `--workers=1`, `desktop` project: `subjects-picker.desktop.spec.ts` `7/7` PASS (incl. 7-card picker + Biology case); `home-layout.desktop.spec.ts` `7` FAIL / `7` PASS, all failures `credits-link` strict-mode (2 footer links) or the Review grid. The branch touches nothing under `src/` outside `src/subjects/`, so these are inferred to come from main. Not re-run on a main build; CI on main settles it.
  - Web spot-check of outside facts used by the curriculum (2026-11-30): USABO Open Exam is open to grades 9-12 via a registered school (usabo-trc.org); F=ma is the first USAPhO qualifying round, 25 multiple-choice mechanics questions (aapt.org); USNCO starts with an ACS local-section exam (acs.org); NCF-Envirothon = 5 station tests + current issue + oral presentation (state guides only, envirothon.org rules not reached); NGSS MS-LS3/MS-LS4/HS-LS3/HS-LS4 codes confirmed, full PE wording only from state/unofficial copies. No item content changed by this pass.

- Provenance fix (`2026-11-30`, owner: "Fix the two provenance commits, force-push approved"): removed the `Co-authored-by: veeresh-bikkaneti <…>` trailer from `c60158d` and `6cb8436`; every branch commit after `447ff41` got a new hash (tree byte-identical, messages differ only by the two trailer lines). Force-pushed with lease from `4b04c55` to `d5f6bad`. Hashes in this file now cite the rewritten commits. `check:provenance` PASSED.

- Item verification pass (`2026-11-30`, owner: "i need the currculum verfied" and "go" on the recommended plan): ledger at `raw/us-education-curriculum/REVISION-2026-11-30-item-verification.md`, summary at `wiki/analyses/item-verification-2026-11-30.md`. 45 items in scope (Wave A was 11, not 10). Results: 2 block (#1 seed-in-dark keyed answer wrong; #3 woodpecker shock-absorber claim contradicted by Van Wassenbergh et al. 2022), 10 fixes proposed, 3 imprecise codes, 1 partly verified, 17 confirmed, 12 not checked this pass. All 13 computed answers recompute [Tested]. No item content changed; nothing flipped from `UNVERIFIED`. Item `derivation` fields were not pointed at the ledger, because that would edit items (ruled out: corrections are proposals only).

- Math-tricks cluster recorded (`2026-12-08`, owner rulings of
  2026-12-08: the cluster belongs in Why Learn `#why-learn`;
  curriculum records live in this pack, the production port is
  built separately on `main`; production lose path wins): added
  `raw/us-education-curriculum/REVISION-2026-12-08-math-tricks-cluster.md`
  (9 gesture game cases for Math: percent cross-out + Ticket
  Method; standards mapping with 6.RP.A.3c / 7.RP.A.3 verified at
  thecorestandards.org, Ticket Method and T4 cases `UNVERIFIED`;
  25-misconception catalogue; Teacher/Student wrong-answer
  dialogue format; educator-review queue Q1-Q6). Wiki summary,
  index and log updated per AGENTS.md section 13. Research record
  only: no code, no content records, no existing `raw/` file
  edited. Next: educator review Q1-Q6; the port slices run on
  `main`, not on this branch.

## Next step
- Corrections applied (`2026-11-30`, owner: "approve all corrections, apply the fixes"): record at `raw/us-education-curriculum/REVISION-2026-11-30-corrections-applied.md`. 15 items edited across `biology/items.ts`, `general-knowledge/items.ts`, `social-studies/items.ts`; all gates PASS, incl. `lint:subjects` and `subjects-picker.desktop.spec.ts` 7/7. Still open: #44 C3 indicator (www.socialstudies.org unreachable from this environment), #40, and the 12 items not checked.
- Before merge: subject-expert and age-band educator review of these content changes (AGENTS.md §4); human educator sign-off before any item leaves `UNVERIFIED`.
- Next verification pass: the 12 items not checked this pass, then the 132 items already on `main`, one subject per pass.
- Owner: decide whether to open the PR (panel review of the final tip) and whether to split it into one-slice PRs (Constitution rule 3: research docs / Biology card / Waves A-C / T2->T3 wiring are four slices).
- Owner: the confidence scale given on 2026-11-30 (High = 3+ agreeing primary sources) differs from the pack's 2026-11-25 standard (High = 2+ independent primary sources); re-scoring the pack's tags is an owner-reserved change, not done.
- Human educator review of `src/subjects/biology/educator-review-packet.md` (14 `UNVERIFIED` Biology items) and `docs/scaling/humanities/screened-topics.md` (`educator-gate-rubric.md` sign-off).
- Ingest `meridian-audit-vs-plan-2026-11-26.md` into `raw/us-education-curriculum/` once supplied by the owner.
- Add Biology ClueScene kinds in `src/subjects/shared/` in a dedicated UI/scene slice if desired.

## Open questions
- National T4 Life Science standard: none exists (Lane 6 LS-013); T4 remains application-oriented biological literacy.
- **Blocked:** `meridian-audit-vs-plan-2026-11-26.md` is not present in this repository (`Data not available.` per `raw/us-education-curriculum/REVISION-2026-11-26-review-pushback-fixes.md` §4); ingest into `raw/` is blocked until the owner supplies the file.

## Ruled out
- No PR opened: the owner's instruction was to push the branch.
- No in-place edits to existing `raw/` files: corrections live in
  the dated revision document per AGENTS.md §13.

## Graph
- Add node: `raw/us-education-curriculum/CURRICULUM-DESIGN.md`
  (research pack) — documents the Why Learn curriculum design;
  decided-by the owner's research brief of 2026-11-24.
- Add node: `raw/us-education-curriculum/REVISION-2026-11-25-living-world.md`
  (revision) — adopts the Living World strand and the replaced
  confidence standard; decided-by the owner's decision documents of
  2026-11-25; documents
  `raw/us-education-curriculum/CURRICULUM-DESIGN.md`.
- Add node: `raw/us-education-curriculum/evidence/lane6-life-science.md`
  (evidence lane) — NGSS Life Science anchors for the Living World
  strand; documents the revision node above.
- Add node: `raw/us-education-curriculum/REVISION-2026-11-26-competition-anchored-rebuild.md` (revision) - rebuilds the plan on five pillars anchored in the six ESSA-verified districts plus national competition benchmarks; decided-by the owner's required curriculum direction of 2026-11-26; documents `raw/us-education-curriculum/CURRICULUM-DESIGN.md` and `raw/us-education-curriculum/REVISION-2026-11-25-living-world.md`.
- Add nodes: `raw/us-education-curriculum/evidence/lane7-competitions-olympiads.md`, `lane8-young-scientist-environmental.md`, `lane9-safety-situational-logic.md`, `lane10-district-pacing-pass.md` (evidence lanes) - competition/safety benchmarks and the district pacing-guide pass; document the 2026-11-26 revision node above.
- Add node: `raw/us-education-curriculum/REVISION-2026-11-26-review-pushback-fixes.md` (revision addendum) - pushback corrections, council finalization, and the owner-decision record; decided-by the owner's review pushback of 2026-11-26; documents the 2026-11-26 revision nodes above.
- Add node: `raw/us-education-curriculum/REVISION-2026-11-26-wave-closure.md` (revision) - records Waves A-C authoring, Biology hardening, runtime T2->T3 wiring (`92` `10-18` tags), and synchronized `wiki/` + `docs/scaling/` planning updates; documents `raw/us-education-curriculum/REVISION-2026-11-26-review-pushback-fixes.md`.
- Add node: `raw/us-education-curriculum/REVISION-2026-12-08-math-tricks-cluster.md` (revision addendum) - records the 9-case math-tricks cluster (cases, RP standards mapping, 25-misconception catalogue, Teacher/Student dialogue format, educator queue Q1-Q6); decided-by the owner's rulings of 2026-12-08 (cluster belongs in Why Learn; records in this pack, port on `main`; production lose path wins); documents `raw/us-education-curriculum/CURRICULUM-DESIGN.md`.
- Add node: `raw/us-education-curriculum/REVISION-2026-12-11-replacement-speed-tricks.md` (revision addendum) - records the three replacement speed tricks for Mental Math 10-18 (overlap check, rounds, standards posture, 8-misconception catalogue, educator queue Q7-Q10); decided-by the owner's rulings of 2026-12-10 (sort) and 2026-12-11 (replacement tricks); documents `raw/us-education-curriculum/CURRICULUM-DESIGN.md` and the 2026-12-08 math-tricks addendum.
