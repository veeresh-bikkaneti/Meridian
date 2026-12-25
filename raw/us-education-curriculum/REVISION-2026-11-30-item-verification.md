# Revision 2026-11-30 - Item verification ledger (this branch's 45 items)

Owner's instruction, 2026-11-30: "i need the currculum verfied", and
"go" on the recommended plan: scope = the items this branch adds;
the owner's confidence scale for this ledger (with a single-issuer
exception, below); items plus the design facts they lean on;
corrections proposed, not applied; AI checks facts, a human educator
signs off; nothing flips `UNVERIFIED`.

Scope. Research only. No item, record or `raw/` file is changed by
this document. It records evidence and proposed corrections.

## 1. Method

- **Scope (45 items) [Tested].** Every unit id added under
  `src/subjects/*/items.ts` between `origin/main` and this branch:
  Biology 14, General Knowledge 25 (Wave A 11, Wave B 14),
  Chemistry 2, Physics 2, Social Studies 2 (Wave C). Count method:
  `git diff origin/main...HEAD -- src/subjects/*/items.ts`, added
  `id` lines, de-duplicated, then each id resolved against the
  subject's live `units` (45 of 45 resolved).
- **Four checks per item.** (F) facts in the prompt, keyed answer,
  `why` lead and `derivation`; (A) the cited standard or source is
  real and says what the item claims; (T) the age band and T2/T3 tag
  fit the difficulty dial (CURRICULUM-DESIGN.md §A.3); (R) the
  content rules (AGENTS.md §11) and lint gates.
- **Confidence scale (owner, 2026-11-30).** High = 3+ agreeing
  primary sources; Moderate = 2 agreeing sources, or 1 primary;
  Low = 1 secondary or conflicting sources; None = omitted.
  Exception adopted on "go": a fact only one body can issue (for
  example the wording of an NGSS performance expectation) may be
  High from that issuer alone. Several pages from one publisher, or
  press stories about one study, count as one source. Tags read
  `[Level agreeing/checked]`.
- **[Tested]** = recomputed or read in the repo. **[Inferred]** =
  this pass's own judgement. Where a check was not run this pass the
  cell says **not checked this pass**; nothing was assumed to pass.

## 2. Gate and computation results [Tested]

- All 13 calculation or logic answers recompute to the keyed answer
  (script run 2026-11-30): #12 T-A-G-C; #14 1 in 5,000
  (2/10,000 = 1/5,000); #15 66 g (min(32/16, (96/32)/2) x 44);
  #16 0.30 M (0.50 x 0.030 / 2 / 0.025); #24 day 8 (simulated
  climb); #25 'Mixed' crate (case analysis in derivation);
  #26 Alex (exactly 1 true statement only when Alex is the
  culprit; Blair and Casey each give 2); #27 126 (127 - 1);
  #42 2 m/s^2 ((6-4) x 10 / (6+4)); #43 5 m (v_f = 2x20/4 = 10;
  h = 10^2 / (2x10)); #44 $17.60 (20 x 1.10 / 1.25); #45 72 million
  L (400,000 x 1.5 x 150 x 0.8); #10 is reasoning, see §3.
- Tier tags are consistent with the cited codes: every item citing
  an MS-/6-8 code is tagged T2 and every HS-/9-12 code is tagged T3
  (`src/subjects/shared/tier-tags.ts`).
- `npm run lint:subjects` GATE PASSED on 2026-11-30 (biology,
  chemistry, general-knowledge, physics, social-studies included;
  `leads=1244`).
- 22 of 45 items carry `standard: "UNVERIFIED"` in the record
  itself (#14, #17-#23, #25-#27, #34-#41): they cite no standard
  code. For #14, #23 and #27 (18+, T4) this is by design: T4 has no
  national standard (CURRICULUM-DESIGN.md §A.2).

## 3. Findings needing a change (proposed, not applied)

Ordered most serious first. "Block" = the keyed answer is wrong or
contested, so the item should not ship as written.

1. **#1 `biology:life-matter:seed-diary` - Block (fact).** The
   prompt places a bean seed in a dark cupboard and keys "From air
   and water". A dark-grown seedling cannot photosynthesise; it grows
   from food stored in the seed (cotyledons), etiolates, and dies
   when the store runs out
   ([LibreTexts, Kimball](https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/16%3A_The_Anatomy_and_Physiology_of_Plants/16.04%3A_Plant_Development_-_Fundamentals/16.4C%3A_Etiolation);
   [seedling-development paper](https://core.ac.uk/download/322409062.pdf))
   [Moderate 2/2]. NGSS 5-LS1-1's "air and water" claim is about a
   plant growing in light. Proposed fix: move the scenario into light
   (a potted plant gains much mass while the soil barely changes) and
   keep the 5-LS1-1 anchor. Any historical example used (such as van
   Helmont's willow) must be verified at fix time: not checked this
   pass.
2. **#3 `biology:life-structure:built-for-job` - Block (sources
   conflict).** It keys "Its skull has spongy bone that absorbs
   shock". Van Wassenbergh et al. 2022 (Current Biology 32,
   3189-3194, doi 10.1016/j.cub.2022.05.052) measured pecking in
   three species and found the head works as a stiff hammer, not a
   shock absorber; the spongy-bone cushion was the earlier hypothesis
   ([UBC Zoology](https://zoology.ubc.ca/article/woodpeckers-minimize-cranial-absorption-shocks-wassenbergh-et-al-current-biology);
   [Audubon](https://www.audubon.org/magazine/new-study-shakes-long-held-belief-woodpecker-hammering);
   both report the same study, so 1 source) [Low 1/2: the newer study
   conflicts with the older hypothesis]. A child would be taught a
   contested claim as fact. Proposed fix: replace the example with a
   settled structure-and-job case for 4-LS1-1; owner/educator picks
   the case.
3. **#8 `biology:life-heredity:family-resemblance` - anchor
   mismatch.** It cites MS-LS3-1, which is about mutations changing
   proteins. Its content (siblings differ because each inherits a
   different combination of alleles) is MS-LS3-2: "why asexual
   reproduction results in offspring with identical genetic
   information and sexual reproduction results in offspring with
   genetic variation"
   ([NGSS MS-LS3](https://www.nextgenscience.org/dci-arrangement/ms-ls3-heredity-inheritance-and-variation-traits);
   [MS-LS3-2 evidence statement](https://www.nextgenscience.org/sites/default/files/evidence_statement/black_white/MS-LS3-2%20Evidence%20Statements%20June%202015%20asterisks.pdf))
   [High 1/1, single issuer]. Proposed fix: code to MS-LS3-2 and
   reword the derivation. The keyed answer itself stands.
4. **#10 `biology:life-ecosystems:valley-wolves` - answer in the
   prompt [Inferred].** The prompt says "A valley's prey supported
   about 30 wolves" and then asks for the carrying capacity; the
   keyed answer is "About 30 wolves". The GIVEAWAY lint checks only
   the lead, so it does not catch this. Proposed fix: give a short
   population series that levels off near 30 before the overshoot,
   and ask the learner to read the carrying capacity from it.
5. **#44 `social-studies:economics:real-purchasing-power` - anchor
   mismatch.** It cites D2.Eco.1.9-12, which the pack records as
   "analyse how incentives influence choices that may result in
   policies with a range of costs/benefits for different groups"
   (`evidence/lane1-national-standards.md`, line 156) [Low 1/1, as
   tagged in the pack]. The item is about deflating wages by a price
   index (inflation), not incentives. The web search this pass did
   not return the C3 text: the correct 9-12 indicator is
   Data not available. Proposed fix: re-anchor once the C3 PDF is
   read.
6. **#45 `social-studies:region:water-demand-projection` - weak
   anchor.** D2.Geo.11.9-12 is recorded in the pack as evaluating how
   globalisation and scarce resources drive conflict and cooperation
   (`evidence/lane1-national-standards.md`, line 173;
   `evidence/council-t3-highschool.md`, line 75) [Low 1/1]. The item
   is a demand calculation with no conflict/cooperation element
   [Inferred]. Proposed fix: add the decision the numbers inform
   (for example two towns sharing one reservoir) or re-anchor.
7. **#18 `general-knowledge:safety:bicycle-traffic-rules` -
   attribution.** The keyed rule (ride on the right, with traffic) is
   confirmed ([NHTSA bicycle safety](https://www.nhtsa.gov/road-safety/bicycle-safety);
   [Virginia DMV](https://dmv.virginia.gov/node/6586)) [Moderate 2/2].
   But the prompt says the rule comes from "NHTSA Bicycle Safer Journey
   and MUTCD traffic rules". The MUTCD governs traffic-control
   devices; riding position is set by state vehicle law, which NHTSA
   describes ("Many State laws define a bicycle on the road as a
   vehicle") [Inferred from those sources]. Proposed fix: drop
   "MUTCD" from the prompt and derivation.
8. **#23 `general-knowledge:awareness:storm-road-triage` - wrong
   source named.** The keyed answer (do not drive into water of
   unknown depth; turn around) is the National Weather Service's
   flood guidance: road depth and washouts cannot be judged by eye,
   and 12 inches of moving water can carry off a small car
   ([NWS flood safety](https://www.weather.gov/safety/flood-during);
   [NWS Turn Around Don't Drown](https://www.weather.gov/ffc/flood_awareness_tadd))
   [Moderate 1/1, one publisher]. The derivation credits "NHTSA
   hazard-anticipation principles". Proposed fix: cite NWS.
9. **#28, #30, #31, #32 - imprecise codes.** #28 cites the core idea
   "ESS1.C" and #30 "ESS2.C"; #31 and #32 cite only the topic
   "MS-ESS2". These are not performance expectations. #28 matches
   4-ESS1-1 closely, and its fish-below-fern scenario mirrors that
   PE's own clarification example (marine fossils above plant
   fossils, the reverse order)
   ([NGSS 4-ESS1-1](https://www.nextgenscience.org/pe/4-ess1-1-earths-place-universe))
   [High 1/1, single issuer]. Proposed fix: #28 to 4-ESS1-1; the
   exact PEs for #30-#32 are Data not available from this pass.
10. **#38 `general-knowledge:envirothon:current-issue-station` -
    unverified examples.** The scoring is confirmed: five 100-point
    station tests plus a 200-point oral presentation, 700 total
    (NCF page cited in `evidence/lane11-envirothon-benchmark.md`,
    line 38; [Louisiana 2024 guidelines](https://www.deq.louisiana.gov/assets/docs/Envirothon/2024OralPresentationGuidelines.pdf))
    [Moderate 2/2]. The lead's example topics ("Sustainable
    Agriculture or Water Resources") were not found with a year:
    Data not available. Verified examples instead: 2026 "Non-Point
    Source Pollution: It Begins at Home!"
    ([Louisiana](https://www.deq.louisiana.gov/assets/docs/Envirothon/AdvisorGuide.pdf);
    [KACEE](https://www.kacee.org/kansas-envirothon);
    [Texas Envirothon](https://www.uhcl.edu/environmental-institute/texas-envirothon/resources/current-issue))
    [High 3/3]. Proposed fix: use the 2026 topic.
11. **#39 `general-knowledge:envirothon:oral-presentation` -
    inference stated as fact.** The 200-point weight is confirmed
    (as in #10). The prompt asks *why* the oral round carries double
    points and keys a reason; no source found states NCF's reason
    [Inferred]. Proposed fix: ask what the oral round requires
    (a plan for the current issue, defended before judges:
    [NCF Oral Presentations](https://envirothon.org/the-competition/oral-presentations/))
    instead of why it is weighted.
12. **#40 and #41 (Kansas) - partly verified.** KACEE lists five core
    content areas including Rangeland Management, plus an annual
    current issue, and works with KACD
    ([KACEE](https://www.kacee.org/kansas-envirothon)) [Moderate 1/1,
    primary]. That Kansas also runs the Oral Presentation was not
    re-confirmed this pass. #41's attribution to "KACD Kansas
    Rangeland Management principles" has no source found:
    Data not available. Proposed fix: cite a found range-management
    source at fix time, or drop the KACD attribution.

## 4. Items with no change needed this pass

Confirmed facts (sources and tags as shown):

- **#17** pedestrian crossing: children under 10 should not cross
  alone ([CHOP](https://www.chop.edu/centers-programs/injury-prevention-program/pedestrian-safety);
  Safe Kids/NHTSA sheet in [NHTSA 811027](https://www.nhtsa.gov/DOT/NHTSA/Traffic%20Injury%20Control/Articles/Associated%20Files/811027.pdf))
  [Moderate 2/2]; wait for a complete stop and make eye contact
  ([NHTSA pedestrian safety](https://www.nhtsa.gov/road-safety/pedestrian-safety))
  [Moderate 1/1, adult-facing tip].
- **#19** Yield sign R1-2: downward red-and-white triangle that assigns
  right-of-way ([FHWA MUTCD 11th ed. ch. 2B](https://mutcd-dr.fhwa.dot.gov/pdfs/11th_Edition/Chapter2b.pdf);
  [Delaware adopted MUTCD 2B.08](https://regulations.justia.com/states/delaware/title-2/2000/2400/2402/part-2/chapter-2b/section-2b-08))
  [Moderate 2/2]. Section is 2B.05 in the 11th edition.
- **#20** GDL: crash risk is highest in the first months of licensure
  ([IIHS](https://www.iihs.org/topics/teenagers);
  [PMC3088306](https://pmc.ncbi.nlm.nih.gov/articles/PMC3088306);
  [CDC MMWR](https://www.cdc.gov/mmwr/volumes/65/wr/mm6529a1.htm))
  [High 3/3]; night and passenger limits reduce fatal crashes
  ([PMC3251518](https://pmc.ncbi.nlm.nih.gov/articles/PMC3251518);
  [IIHS research](https://www.iihs.org/research-areas/teenagers))
  [Moderate 2/2]. The derivation credits NHTSA; IIHS/CDC are the
  sources found.
- **#21** parking-lot scan: NHTSA's K-5 curriculum includes Parking
  Lot Safety as Lesson 4
  ([NHTSA curriculum](https://www.nhtsa.gov/pedestrian-safety/child-pedestrian-safety-curriculum);
  [teacher's guide](https://www.nhtsa.gov/sites/nhtsa.gov/files/cpsc-teachersguide.pdf))
  [Moderate 1/1, one publisher].
- **#22** multiple-threat crash is an FHWA crash type in which a
  stopped vehicle hides the pedestrian from the next lane
  ([FHWA](https://highways.dot.gov/safety/pedestrian/newspaper-article-7-multiple-threat);
  [PBIC webinar](https://www.pedbikeinfo.org/pdf/Webinar_PBIC_080918.pdf))
  [Moderate 2/2].
- **#34** soil horizons A over E (eluvial loss) over B (illuvial
  accumulation)
  ([NRCS Soil Survey Manual ch. 3](https://Nrcs.usda.gov/sites/default/files/2022-09/SSM-ch3.pdf);
  [FAO](https://www.fao.org/4/w8594e/w8594e0g.htm);
  [SSSA glossary](https://agronomy.org/files/publications/soils-glossary/appendix-2.pdf))
  [High 3/3].
- **#35** EPT taxa are pollution-sensitive indicators of good water
  ([UNH StreamKey](https://cfb.unh.edu/StreamKey/html/biotic_indicators/indices/EPT.html);
  [ECCC CABIN guide](https://www.canada.ca/en/environment-climate-change/services/canadian-aquatic-biomonitoring-network/resources/benthic-macroinvertebrate-metric-reference-guide.html);
  [WA Ecology](https://ecology.wa.gov/blog/july-2024/high-quality-insects))
  [High 3/3]. Leeches and bloodworms as tolerant taxa:
  not checked this pass.
- **#12, #14, #15, #16, #24-#27, #42, #43** recompute correctly
  (§2) [Tested]. #2's 3-LS1-1 wording and #29's 5-LS2-1 were not
  re-read this pass.

Not checked this pass (facts and anchors stand as authored,
neither confirmed nor refuted): #2, #4, #5, #6, #7, #9, #11, #13,
#29, #33, #36, #37. #11's HS-LS2-3 code may belong to HS-LS2-5
(carbon cycling) [Inferred]; not confirmed.

## 5. Coverage of the five pillars by this branch's items [Tested]

Counts of the 45 items by pillar and tier (the two Social Studies
items are base layer, not a pillar):

| Pillar | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| STEM (Biology, Chemistry, Physics) | 4 | 5 | 8 | 1 |
| Environmental Studies | 3 | 3 | 8 | **0** |
| Traffic & Road Rules | 1 | 2 | 1 | **0** |
| Situational Awareness | 1 | 1 | **0** | 1 |
| Educational Riddles | 1 | 1 | 1 | 1 |

Empty cells: Environmental T4, Traffic T4 (the plan names
braking distance, KE proportional to v^2), Situational Awareness T3
(the plan names hazard anticipation). The 132 items already on
`main` were not mapped, so these cells may be filled there.

## 6. Totals

- 45 items: 2 block (#1, #3); 10 need an anchor, attribution or
  wording fix (#8, #10, #18, #23, #28, #38, #39, #44, #45, #41); 3
  imprecise codes to resolve (#30, #31, #32); 1 partly verified
  (#40); 17 confirmed by source or recomputation; 12 not checked
  this pass.
- None of the 45 is ready to flip `UNVERIFIED`. That flip needs a
  human educator's sign-off after the fixes land.

Sources: inline above; pack evidence cited by file and line.
