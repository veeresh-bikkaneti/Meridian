# Revision 2026-11-30 - Corrections applied to the item ledger

Owner's instruction, 2026-11-30: "approve all corrections, apply the
fixes". This records what was changed for each finding in
`REVISION-2026-11-30-item-verification.md` §3, and the sources
behind any new fact. Item numbers follow that ledger. Files changed:
`src/subjects/biology/items.ts`,
`src/subjects/general-knowledge/items.ts`,
`src/subjects/social-studies/items.ts`. Every item stays
`provenance: "UNVERIFIED"` pending human educator sign-off.

Confidence scale and notation: as in the ledger, §1.

## 1. Changes per finding

1. **#1 seed-diary.** The dark-cupboard scenario is replaced with van
   Helmont's willow experiment (history first, AGENTS.md §11 rule 1).
   He grew a willow from about 5 to about 169 pounds over five years,
   watered only with rain, while the soil lost about 2 ounces
   (57-60 g); he credited water alone
   ([Wikipedia](https://en.wikipedia.org/wiki/Jan_Baptist_van_Helmont);
   [CSUN Science Education](https://www.csun.edu/scied/2-longitudinal/plant_mass/index.htm);
   [CSB/SJU, Saupe](https://employees.csbsju.edu/SSAUPE/biol106/lectures/science_van_Helmont.pdf))
   [High 3/3 for the 5 to 169 lb gain over five years; the soil-loss
   figure varies between 57 and 60 g across sources, so the item says
   "about 2 ounces"]. Keyed answer unchanged ("From air and water");
   anchor 5-LS1-1 unchanged.
2. **#3 built-for-job.** The woodpecker example is replaced with a
   duck's webbed feet. Waterfowl push back and down with large webbed
   feet set far back on the body to make thrust
   ([Ducks Unlimited](https://ducks.org/conservation/waterfowl-research-science/understanding-waterfowl-masters-of-the-air-and-water));
   duck feet act like oars
   ([Scientific Reports, 2023](https://link.springer.com/10.1038/s41598-023-42784-w))
   [Moderate 2/2]. Anchor 4-LS1-1 unchanged.
3. **#8 family-resemblance.** Code MS-LS3-1 → MS-LS3-2; derivation
   reworded to that PE. Keyed answer unchanged.
4. **#10 valley-wolves.** The prompt no longer states the answer: it
   gives five winter counts (28, 31, 29, 30, 30), then an overshoot to
   45 and a fall to 27. Keyed answer still "About 30 wolves"; the
   distractor "About 18 wolves" became "About 27 wolves". Numbers are
   a worked example, not field data [Inferred].
5. **#44 real-purchasing-power.** The mismatched code D2.Eco.1.9-12 is
   removed; the standard now reads `UNVERIFIED`. The official C3 text
   could not be read: www.socialstudies.org does not resolve from this
   environment (DNS failure, 2026-11-30). Two lesson sites code
   inflation and price-index lessons to D2.Eco.12.9-12
   ([Meriden Public Schools](https://instruction.meridenk12.org/courses/437/2/4/);
   [flipeducation.ai](https://flipeducation.ai/curriculum/us/economics/grade-12/inflation-measurement-and-causes/activities))
   [Low 2/2, secondary]. Not applied: the correct indicator is
   Data not available until the C3 PDF is read.
6. **#45 water-demand-projection.** Kept D2.Geo.11.9-12 and added the
   scarce-resource cooperation the pack records for it: two example
   towns share one reservoir, and the derivation ends with the need to
   agree how to share it. Arithmetic and keyed answer unchanged
   (72 million liters).
7. **#18 bicycle-traffic-rules.** "MUTCD" removed from the objective,
   prompt and derivation; the rule is credited to state traffic law
   and NHTSA. Keyed answer unchanged.
8. **#23 storm-road-triage.** Derivation now credits the National
   Weather Service's Turn Around Don't Drown guidance instead of
   NHTSA. Keyed answer unchanged.
9. **Imprecise codes.** #28 ESS1.C → 4-ESS1-1. #30 ESS2.C → 4-ESS2-1
   (erosion rate by water, ice, wind or vegetation; amount of
   vegetation is a listed variable). #31 MS-ESS2 → MS-ESS2-6
   (regional climates vary with latitude, altitude and land
   distribution). #32 MS-ESS2 → MS-ESS3-2 (mapping hazard history with
   geologic forces forecasts future locations)
   ([NGSS 4-ESS2-1](https://www.nextgenscience.org/topic-arrangement/4earths-systems-processes-shape-earth);
   [NGSS MS-ESS2](https://www.nextgenscience.org/dci-arrangement/ms-ess2-earths-systems);
   [NGSS MS-ESS combined](https://www.nextgenscience.org/sites/default/files/MS%20ESS%20DCI%20combined%206.13.13.pdf))
   [High 1/1 each, single issuer]. #31 and #32 are the best-fitting PEs
   found, not exact restatements [Inferred]. All four keep their tier
   (T1, T1, T2, T2).
10. **#38 current-issue-station.** The undated examples are replaced
    with the confirmed current issue "Non-Point Source Pollution: It
    Begins at Home!". The year is not written into the lead, because
    `lint:subjects` forbids stored years in child-read text.
11. **#39 oral-presentation.** The question now asks what the oral
    round requires (a plan that solves an environmental problem tied
    to the Current Issue) instead of why it is weighted. Objective,
    choices, keyed answer and derivation updated.
12. **#41 rangeland-grazing-ecology.** The KACD attribution is
    replaced with USDA NRCS prescribed-grazing guidance: leave at
    least half of a plant's leaf area after each grazing ("take half,
    leave half") so photosynthesis and regrowth continue, and allow
    recovery time between grazings
    ([NRCS North Dakota fact sheet](https://efotg.sc.egov.usda.gov/references/public/ND/prescribed_grazing_fact_sheet.pdf);
    [UGA/NRCS grazing guide](https://georgiaforages.caes.uga.edu/content/dam/caes-subsite/forages/docs/2018-advanced-grazing-school/2018-AGS-notebook-opt-guide-sheet-for-developing-a-prescribed-grazing-system.pdf))
    [Moderate 2/2]. The keyed answer dropped "preventing soil
    compaction and erosion", which had no source this pass. The lead's
    overgrazing sentence was not checked this pass.

## 2. Gates after the change [Tested, 2026-11-30]

`npx tsc --noEmit` 0 errors; `npm test` PASS (0 failures);
`npm run test:worker` PASS; `node scripts/lint-cards.mjs` GATE
PASSED; `npm run lint:subjects` GATE PASSED (after removing two
stored years and one lead/answer word overlap it caught);
`lint:nav` and `lint:arch` PASS; `build:pages` PASS; Playwright
`subjects-picker.desktop.spec.ts` 7/7 PASS (`--workers=1`).

## 3. Still open

- #44 needs its C3 indicator once www.socialstudies.org is reachable.
- #40 (Kansas Oral Presentation) and the 12 items not checked in the
  ledger remain unverified.
- Subject-expert and age-band educator review of these content
  changes is required before merge (AGENTS.md §4).
