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

## [2026-12-27] ingest | Wildlife station beta (FW-11.4)

Recorded the Wildlife beta: 70 puzzles and 7 teach-first
lessons across habitat, signs, identification, food webs,
populations, migration and management; educator packet with
background verification under the owner beta waiver; films
missing; station dark. Added [[entities/envirothon-wildlife]]
and updated [[index]].
(source: raw/envirothon-wildlife/BETA-NOTE.md)

## [2026-12-27] update | Wildlife CI cure (FW-11.4)

Cured the review items on draft PR #976: Safari 15-safe
sentence splitting, readable flow-diagram nodes, board card
FW-11.4 in review with the parent rollup back in progress,
and the approved records-test update to the 70-record beta
shape. Station stays dark; films and human educator sign-off
still owed.

## [2026-12-27] ingest | Wildlife R13 inventory update

Owner approved updating the stale 14-record inventory assertions to the 70-record beta (bands 28/35/7, structured provenance); board card corrected to FW-11.4 In review. Station remains dark; films still missing.
(source: raw/envirothon-wildlife/BETA-NOTE.md)

## [2026-12-27] update | Wildlife Chunk-2 cure (FW-11.4)

Cured rock's REQUIRED FIXES on draft PR #976 in-fence:
revisit preserves tier/question/answers with no repeat
streak credit; progress persists on-device under the
reserved Envirothon key via the platform storage port
(validated, corrupt/blocked fallback, resume); trail is
the only play surface via the stage slot; quiz renders
the actual plate; flyways, population density and
threatened taught before quizzing, flyways/endangered
citations fixed; narration through an injected voice
port (no raw browser speech, speed handled); tracks,
skull-teeth and otter/kelp plates redrawn diagnostic.
Still owed, honestly: 7 films (0/7, AC-3 incomplete),
distinct plates for the remaining 67, platform speech
adapter + storage-key registration (integrator), human
educator sign-off. Station stays dark.

## [2026-12-28] update | Wildlife round-2 cure (FW-11.4)

Cured the round-2 REQUIRED FIXES on draft PR #976 in-fence:
a failed tier now retries fresh on return or reload (only
that tier's answers clear, its streak resets, other tiers
and topics keep theirs; mid-tier revisit/reload still keeps
answers with no repeat credit; sabotage-verified);
narration speaks again through an in-fence device speech
adapter on the shared voice channel (en-US voice, sentence
highlight, speed, cancel/stale-callback guard; moving it to
the platform layer is an integrator follow-up);
items.ts split by topic into seven files under 1,000 lines
with records, order and hashes unchanged; all 70 plates
redrawn as distinct layered storybook SVG scenes matching
their alt text, identification features large (toes, teeth,
beak, webbed feet, claw marks), distinctness pinned by test
with a sabotage check, contact sheet viewed at 390/1280.
Still owed, honestly: 7 films (0/7, AC-3 partial; lesson
scripts in the packet, captions/transcript with the films),
shell header count hook, storage-key registration and the
platform speech adapter (integrator), human educator
sign-off. Station stays dark, card In review.

## [2026-12-28] update | Wildlife films + narration (FW-11.4)

Wired 2 of 7 true-motion lesson clips on draft PR #976
(habitat 12 s, populations 15 s; compressed under the
1.16 MB cap with silent 4 s card loops under 160 KB,
tap-to-play only) and recorded narration for all 7 topics
(natural-tone US male Kokoro am_michael voiceover from the
lesson prose, Opus + WebVTT captions + transcript +
word-timing manifest, follow-along highlighting).
Still owed, honestly: 5 films (signs, id, food-webs,
migration, management — generation hit the 6-video/request
limit and model overload), full-length films for the two
clipped topics, human educator sign-off. AC-3 incomplete,
station stays dark, card In review.

## 2026-12-28 — Wildlife films 7/7 clips (FW-11.4, PR #976)
Generated the five missing true-motion lesson clips (signs, id,
food-webs, migration, management; 14 s each, mouths closed, no
text in frame), compressed to ≤1.16 MB with silent 4 s card loops
≤160 KB, ffprobe + volumedetect verified audible, frames viewed.
Manifest/media/test/packet/board updated in the same push.
Clips are opening beats, not full 75-90 s films; AC-3 partial on
length. Dark, released:false, educator UNVERIFIED.

## 2026-12-28 — Wildlife film narration muxed in (FW-11.4, PR #976)
Owner feedback: review video had "no tts". Root cause verified:
film MP4s carried only generated ambient audio (correlation with
the narration Opus ~0.00) at 12-15 s while narration lived in
separate 39.8-68.5 s Opus files. Fix: muxed the Kokoro
am_michael narration into each of the 7 film MP4s, true-motion
opening scene looping forward under the full narration, films
now 39.8-68.5 s, each <=1.16 MB, card loops unchanged silent
<=160 KB, captions/word timings unchanged. Speech verified per
film: ffprobe AAC stream + volumedetect (mean about -21 dB) +
narration-envelope correlation >=0.993 against the source Opus;
frames viewed, mouths closed, no text in frame. Honest partial:
no new generated scenes this pass (no video-generation allowance
available to this seat), so scenes repeat and full 75-90 s
multi-scene Wonder/Discover/Try It films remain owed; AC-3
partial. Dark, released:false, educator UNVERIFIED.

## 2026-12-29 — Wildlife dark previews + resumable narration (FW-11.4, PR #976)
Rock required-fix cure: the 7 MP4s are labelled dark
previews everywhere (UI, media, manifest, packet, board,
wiki) — opening scene loops under the narration, not
finished films, and no video quota spent on new scenes
pending the owner's film decision. habitat/id/populations
restored to native 854x480 from the pre-mux git sources
(7321892e), re-muxed with the same Kokoro narration
(mean -21 dB, speech correlation >=0.95); other four
native 640x360. Single mastery threshold constant; film
preview and narration pause each other (claimVoice, one
source). Resumable narration player: labelled keyboard
play/pause, on-device position per topic with resume,
read from any paragraph, +10 s fast-forward, word
highlighting from measured timings (forced alignment of
the approved audio, 797/814 words matched directly, 17
interpolated between measured neighbours; audio not
re-recorded), current paragraph marked; 7 Kokoro files
kept. Retry/playback extracted from WildlifeTrail.tsx
into a hook (480 -> 318 lines). Blocked: device-voice
platform move and shared-player adoption until #975
lands (integrator; this seat does not edit src/platform).
Dark, released:false, educator UNVERIFIED.

2026-12-29 — FW-11.4 rock cure: the 17 interpolated word
timings replaced with measured spans, audio not re-recorded,
7 Kokoro files kept. Compounds the aligner split (Hand-like,
sky-roads, decomposers, and mark-recapture, whose capture
span had sat on the following dash) carry the union of their
measured sub-token spans; reconnect/it. split at the boundary
measured by prompted segment alignment (57.28 s). The 13
em-dash tokens are punctuation, not spoken words: each now
carries the pause measured from the waveform between its
neighbours (longest run of 10 ms frames below -45 dBFS;
zero-width where speech is continuous). All 801 spoken words
measured, 0 interpolated; manifest and narration-timings.ts
pinned by test. Dark, released:false, educator UNVERIFIED.

2026-12-29 — FW-11.4 Remotion diagram prep (owner direction
via rock): per-topic step data for all 7 topics in
src/subjects/wildlife/lesson/diagram-steps.ts — order, label,
nodes, text equivalent, motion description and the narration
paragraph each step follows, derived from the verified lesson
prose. No new dependency or second component from this seat;
the current FlowDiagram keeps working until the shared
component lands on #975 and its data shape is matched.
Dark, released:false, educator UNVERIFIED.
(source: raw/envirothon-wildlife/BETA-NOTE.md)

2026-12-29 — FW-11.4 Migration film pilot (owner-chosen,
stop after pilot for owner quality approval): five
generated true-motion scenes — dawn departure with the
child and biologist walking the boardwalk, stopover
wetlands, four flyways, road-cut/corridor planting,
succession/recap — cut to the 61.2 s narration with the
US male TTS muxed into the film (854x480, 1.10 MB; card
loop 144 KB). Mouths closed, no text in frame, frames
viewed at eight timestamps, speech envelope correlation
0.88 against the TTS source. Labelled dark preview until
the owner approves the pilot; other topics not built.
Dark, released:false, educator UNVERIFIED.
(source: raw/envirothon-wildlife/BETA-NOTE.md)

- 2026-12-29 Wildlife Migration pilot: female casting-match narration (af_heart) muxed in; quality cap tradeoff recorded.

- 2026-12-30 Wildlife Migration Google Flow screenplay pack: 10 scenes x 8s, copy-paste prompts with character/style lock, exact dialogue, lip-sync notes, camera moves, assembly + captions (src/subjects/wildlife/film/MIGRATION-GOOGLE-FLOW-SCRIPTS.md). Owner direction: raise film cap for quality, lip sync required.

2026-12-30 — FW-11.4 film cap raised to 8 MB, lip sync required; Wan/MuseTalk fallback tested, anonymous ZeroGPU calls error, signed-in free quota needed. Dark preview, not done.

- 2026-12-30 rock cure (#976): short ADHD default + Read more full, measured Migration timings + guard, Chrome-shape animated workflow diagrams, 28 original pictures (14 motion), @verify sidecar, Kokoro voice map. Dark previews; video open.

- 2026-12-30 FW-11.4 CI cure: connector dot renders only on the current step (pair-guard opacity rule), no hidden/faded subject.
