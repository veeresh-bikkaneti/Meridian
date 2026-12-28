# Wiki log

Append-only record of what happened and when. Each entry starts with a
consistent prefix so the timeline is easy to scan.

## [2026-11-24] init | Wiki scaffold

Created the `raw/` and `wiki/` folder layout, including empty
`sources/`, `entities/`, `concepts/`, and `analyses/` folders. No
sources have been ingested yet beyond the `raw/` README, which states
that files in `raw/` are never modified. (source: raw/README.md)

## [2026-11-24] ingest | U.S. education curriculum research pack

First ingest. Added the dual-cohort curriculum research pack to
`raw/us-education-curriculum/` (design document, source index, 5
evidence lanes, 4 council memos), wrote the summary at
[[us-education-curriculum]], and added the concept page
[[why-learn-tiers]]. No entity pages were created: the sampled
districts and standards bodies are catalogued in the pack's sample
justification table, and no reader needs them as standalone pages
yet. (source: raw/us-education-curriculum/CURRICULUM-DESIGN.md)

## [2026-11-25] ingest | Living World revision of the U.S. curriculum pack

Revision ingest. Added the dated revision document and the Lane 6
Life Science evidence file to `raw/us-education-curriculum/`, and
updated [[us-education-curriculum]] and [[why-learn-tiers]]. The
revision adopts the Living World strand inside General Knowledge,
replaces the confidence standard, records the inventory audit (78
items, 0 Living World), and rules 10 confidence corrections. The
corrections are stated in the revision document rather than edited
into the original raw files, which stay immutable.
(source: raw/us-education-curriculum/REVISION-2026-11-25-living-world.md)

## [2026-11-26] ingest | Competition-anchored five-pillar rebuild of the U.S. curriculum pack

Revision ingest responding to the external audit
(`meridian-audit-vs-plan-2026-11-26.md`) of this branch @ 447ff41.
Added `REVISION-2026-11-26-competition-anchored-rebuild.md` and four
new evidence lanes under `raw/us-education-curriculum/evidence/`
(lane7 competitions/olympiads, lane8 young-scientist + environmental
competitions, lane9 safety/situational-awareness/riddles, lane10
district pacing-guide pass with the NCES CCD federal layer). Every
audit gap A1-A5 and P1-P5 is mapped to its closing lane; the five
pillars are mapped to T1-T4 tiers with official competition
eligibility rules (MAA AMC 8/10/12, MATHCOUNTS, Science Olympiad
Div A/B/C, USAPhO, USNCO, USABO, 3M Young Scientist, Thermo Fisher
JIC, Regeneron ISEF, NCF-Envirothon, NOSB) and to NHTSA/MUTCD/state
DMV safety sources. Updated [[us-education-curriculum]] and
[[why-learn-tiers]]. No existing raw file was edited.
(source: raw/us-education-curriculum/REVISION-2026-11-26-competition-anchored-rebuild.md)

## [2026-11-26] decision | Biology promoted to 7th subject card (Option A)

Owner decision: Biology is promoted from the interim Living World
strand inside General Knowledge to its own standalone 7th subject
card. The six-category UI becomes seven. Option A (rejected on
2026-11-25) is now approved, superseding the interim strand decision.
Biology subject module created at `src/subjects/biology/` with 14
records across 4 waves (4 T1 + 5 T2 + 4 T3 + 1 T4). Picker updated
with Leaf icon and one-liner.
(source: raw/us-education-curriculum/REVISION-2026-11-26-biology-7th-card.md)

## [2026-11-26] ingest | Lane 6 Pass 2 — Heredity (LS3) and Evolution (LS4) at T2/T3

Closes the LS3/LS4 gap identified in Lane 6 Pass 1. Added 12 new
evidence records (LS-014 to LS-025) covering MS-LS3, MS-LS4, HS-LS3,
HS-LS4 with state-standard corroboration from TX (TEKS), FL (B.E.S.T.),
and CA (NGSS-aligned). USABO confirmed as T3 competition ceiling for
Biology. NGSS coverage now spans all four Life Science DCIs at T1-T3.
(source: raw/us-education-curriculum/evidence/lane6-pass2-heredity-evolution.md)

## [2026-11-26] ingest | Lane 11 — NCF-Envirothon & Kansas Envirothon benchmark

Anchors High School Environmental Studies to NCF-Envirothon's 5 station
categories + Oral Presentation and Kansas Envirothon's 5 content areas
(Soils & Land Use, Forestry, Wildlife, Aquatic Ecology, Rangeland
Management). St. John's Catholic School (Beloit, KS) added as a
verified state-to-international benchmark: 3 consecutive Kansas state
championships (2024-2026), international representation including 12th
place at the 2026 NCF-Envirothon.
(source: raw/us-education-curriculum/evidence/lane11-envirothon-benchmark.md)

## [2026-11-26] update | Inventory re-tag and safety promotion

Split the 60 existing `10-18` items into internal T2 (42 items) vs
T3 (18 items) tier tags based on CCSS/NGSS grade-band boundaries.
Tagged `fractions:compare-unlike` to Grade 5. Promoted H01-H03 from
UNVERIFIED to sourced using NHTSA/MUTCD/DMV citations from Lane 9.
(source: raw/us-education-curriculum/REVISION-2026-11-26-inventory-retag.md)

## [2026-11-26] update | Citation verification and content authoring waves

Verified primary citations for g = 9.8 m/s² (NIST), CCSS 6-8
standard text (CCSSO ADA-Compliant PDF), and Eanes ISD on TEA
([Moderate 2/3]). Recorded 4-wave content authoring: Wave 1 (4 T1
Biology + road safety + Grade 5 fractions), Wave 2 (5 T2 Biology),
Wave 3 (4 T3 Biology + Envirothon), Wave 4 (1 T4 Biology literacy).
All open register items closed except the national T4 standard (none
exists).
(source: raw/us-education-curriculum/REVISION-2026-11-26-citations-and-authoring.md)

## [2026-11-26] correction | Review pushback fixes & council finalization

Corrected `tier-tags.ts` mechanical count (`40` T2 + `29` T3 = `69`
total; `35` T2 + `25` T3 for the 60 pre-existing items), clarified
`H01–H03` dual status (research-sourced vs runtime `screened-topics.md`),
corrected Kansas Envirothon §11.2 (5 core areas incl. Rangeland PLUS
Current Issue + Oral Presentation), downgraded 2026 NCF-Envirothon
`"12th place"` to `[Moderate]` with exact Team #2640 scoresheet
(`499.00`), flagged `meridian-audit-vs-plan-2026-11-26.md` as absent
from repo, recorded verbatim owner words for Biology 7th card, and
added `biology` to `scripts/lint-subject-leads.mjs` scope.
(source: raw/us-education-curriculum/REVISION-2026-11-26-review-pushback-fixes.md)

## [2026-11-26] update | Waves A–C closure, Biology hardening & T2→T3 runtime wiring

Recorded implementation and planning closure for Waves A–C (`11` GK
Pillars 3–5 items, `14` GK Environmental/Envirothon items, `6`
quantitative T3 Physics/Chemistry/Social Studies items), Biology
hardening (`validate.ts`, `records.test.ts`, `educator-review-packet.md`),
and runtime T2→T3 sequencing in `SubjectCase.tsx` (`92` `10-18` tags:
`47` T2, `45` T3). Updated [[us-education-curriculum]],
[[why-learn-tiers]], and [[index]].
(source: raw/us-education-curriculum/REVISION-2026-11-26-wave-closure.md)

## [2026-11-30] analysis | Item verification ledger (45 items)

Verified the 45 items this branch adds against primary sources and
by recomputation: 2 block (#1, #3), 10 fixes proposed, 17 confirmed,
12 not checked this pass; coverage gaps at Environmental T4, Traffic
T4, Situational Awareness T3. Corrections proposed only. Added
[[item-verification-2026-11-30]] and updated [[index]].
(source: raw/us-education-curriculum/REVISION-2026-11-30-item-verification.md)

## [2026-11-30] update | Ledger corrections applied

Applied the owner-approved corrections to 15 items in Biology, General
Knowledge and Social Studies: two replaced examples (#1, #3), one
de-giveaway (#10), anchor and attribution fixes, and the #44 code
removed pending the C3 text. All gates pass. Updated
[[item-verification-2026-11-30]] and [[index]].
(source: raw/us-education-curriculum/REVISION-2026-11-30-corrections-applied.md)

## [2026-12-08] ingest | Math-tricks cluster addendum

Recorded the 9-case mental-math cluster (percent cross-out + Ticket
Method) as a dated addendum: case register with gestures and
why-lines, RP standards mapping (6.RP.A.3c / 7.RP.A.3 verified;
Ticket Method and T4 cases `UNVERIFIED`), the 25-misconception
catalogue, the Teacher/Student wrong-answer dialogue format with
the owner's 2026-12-08 production lose-path ruling, and
educator-review queue Q1-Q6. Updated [[us-education-curriculum]]
and [[index]].
(source: raw/us-education-curriculum/REVISION-2026-12-08-math-tricks-cluster.md)

## [2026-12-11] ingest | Replacement speed tricks addendum

Recorded the three owner-approved replacement speed tricks for
Mental Math 10-18 (Split the Eleven, Halve It Ten It, Ends in
Five; bands 3 / 4 / 2, dark, UNVERIFIED) as a dated addendum:
first-hand overlap check against the six existing trick puzzles
(no swap needed), round register with gestures and why-lines,
standards posture (techniques, nearest content named),
8-misconception catalogue with dialogue clips, and
educator-review queue Q7-Q10. Updated [[us-education-curriculum]]
and [[index]].
(source: raw/us-education-curriculum/REVISION-2026-12-11-replacement-speed-tricks.md)

## [2026-12-27] update | Envirothon Water dark beta (FW-11.2)

Recorded the Water & Watershed station summary [[entities/envirothon-water]]:
7 teach-first topics, 70 schema-v1 records, educator packet complete
with owner beta waiver, educatorVerdict UNVERIFIED, released false,
film slots owed. Updated [[index]].
(source: src/subjects/water-watershed/EDUCATOR-PACKET.md)

## [2026-12-27] update | Envirothon Water ready for review (FW-11.2)

PR 979 cycles 1-4 landed: schema v1, packet, lesson flow, diagrams,
narration, film slots with honest fallback. Board card In review.
Updated [[entities/envirothon-water]] status remains dark UNVERIFIED.
(source: src/subjects/water-watershed/EDUCATOR-PACKET.md)

## [2026-12-27] update | Envirothon Water rock fixes (FW-11.2)

PR 979 rock required fixes cured: linear lesson lock, skip is
preview-only, reload resumes phase/tier, corrupt store never
overwritten, cleaned narration with sentence highlight, quiz clue
grid/plates, kid-friendly feedback, real guided practice, readable
diagrams with lesson plates, curation row linked to PR 979. Films
still owed (7), dark UNVERIFIED, re-review requested.
(source: src/subjects/water-watershed/EDUCATOR-PACKET.md)

## [2026-12-27] update | Envirothon Water rock round 2 fixes (FW-11.2)

PR 979 rock round 2 cured: quiz resume persists question index,
answered choice and correct count (reload cannot re-answer or farm
the streak), flow diagrams are warm illustrated SVG scene cards
with non-overlapping label pills, lesson 7 plate alt matches the
picture and packet. All 7 films still owed, honest fallback kept;
owner OK needed to merge the dark beta with films owed. Dark
UNVERIFIED, re-review requested.
(source: src/subjects/water-watershed/EDUCATOR-PACKET.md)

## [2026-12-28] update | Envirothon Water narration pushed (FW-11.2)

PR 979: 7 narration opus files (natural-tone US male narrator
voiceover over mouths-closed characters; casting conflict with the
locked Dr. Mara female / Kai youth voices recorded on the PR),
speaker-labelled WebVTT captions, transcripts and word-timing
manifest pushed to public/assets/water/. True-motion films still
owed for all 7 slugs; slots stay honest unavailable, dark
UNVERIFIED, released false.
(source: src/subjects/water-watershed/film/SCRIPTS.md)

## [2026-12-28] update | Envirothon Water kick-net film wired (FW-11.2)

PR 979: kick-net-sampling true-motion film compressed and wired
(public/assets/water/kick-net-sampling.mp4, 15s, 902664 bytes,
audible audio verified; muted 4s loop 133593 bytes). Narration
stays 7/7 pushed. The other 6 films are still needed (generation
hit the per-request video limit / 503); their slots stay honest
unavailable. Casting conflict note stands (US male narrator vs
locked Dr. Mara female / Kai youth voices). Dark UNVERIFIED,
released false.
(source: src/subjects/water-watershed/film/SCRIPTS.md)
