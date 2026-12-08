# Revision 2026-12-08 - Math-tricks cluster (mental-math game cases)

Records a new curriculum cluster for the Math subject: 9 game cases
built from two owner-picked short videos (the percent cross-out trick,
HOWSO reel; the Ticket Method for near-base multiplication, SCORCODE
reel), aimed at math-olympiad readiness. The cases were authored and
verified in a sandbox pack (`~/workspace/math-tricks-cases/cases.md`,
with the dialogue scripts at
`~/workspace/math-tricks-cases/playable/audio/scripts.md`); this
addendum is the cluster's record inside this pack. Research record
only: no item, record or existing `raw/` file is changed by this
document.

Owner rulings recorded with this cluster (2026-12-08):

- The cluster belongs in Meridian's Why Learn page (`#why-learn`),
  as Math subject content.
- Split of record vs build: the curriculum records live in this
  pack (this addendum); the production port (records, flag, drag
  stage) is built separately on `main` in slices.
- Lose path: the production rule wins (see section 4).

Confidence tags in this document follow the pack's 2026-11-25
standard (High = 2+ independent primary sources, with the
narrow-fact single-issuer exception; tags read
`[Level agreeing/checked]`). The owner's 2026-11-30 ledger scale
(High = 3+) is not applied here; re-scoring pack tags is an
owner-reserved change (branch status, 2026-11-30).

## 1. The 9 cases

Design law for every case: the trick's gesture is the game move;
the explanation replays the player's own winning moves; one anchor
why-line a learner can retell; predictions are committed before the
reveal wherever a pattern is the point. Bands are Meridian's three
age bands; grade labels are the pack's targeting labels inside them.

| # | Case | Band / level | Gesture move | Why-line |
|---|---|---|---|---|
| 1 | Ten-Percent Treasure | 7-10 / Gr 3-4 | Two-finger swipe crosses one zero off the percent card and one off the number card; leftover digits multiply | "Percent means out of every hundred - so each number gives up one zero to make the hundred." |
| 2 | Ticket to Twelve | 7-10 / Gr 4-5 | Drag extra chips into the right box and multiply; drag one number's extra onto the other (cross-add) for the left box; drag overflow up as a carry | "Each extra gets counted ten times - that's why one extra rides up into the tens box." |
| 3 | The Square Staircase | 7-10 / Gr 4-5 | Punch each square's ticket; drag the "next step" tile onto the staircase to lock the prediction before building | "Each bigger square adds the next odd number - the steps climb by two every time." |
| 4 | Walk the Point | 10-18 / Gr 6-7 | Cross out zeros while they last; for each zero still owed, drag the decimal point one step left | "Crossing out and walking the point are the same move - both divide by 100, the per hundred." |
| 5 | Find the Whole | 10-18 / Gr 7-8 | Drag the part backwards along the percent bar to rebuild the whole bar | "A percent problem read backwards is a division - find what the part is a percent of." |
| 6 | Up, Down, Not Home | 10-18 / Gr 7-9 | Drag the price up one percent-floor, then down one; a ghost marker stays at the start | "The second percent is taken of a different amount - percents multiply, they don't cancel." |
| 7 | Any Base, Either Side | 18+ / Gr 11-12 and adult | Stretch the ticket to the base's width; deficit chips go below the line; a negative right box borrows one base-unit from the left box | "The left box counts in bases and the right box counts in ones - the box width is just the base's zeros." |
| 8 | Chains and Undoings | 18+ / Gr 11-12 and adult | String percent beads onto the multiplier string; drag beads until the needle returns to exactly 1 for the undo | "Percents don't add - they multiply; every change is one more bead on the multiplier string." |
| 9 | Prove It, Then Race It | 18+ / Gr 11-12 and adult | Drag algebra tiles to expand the brackets until the two boxes appear; then race the estimation clock | "A trick you can prove is a tool; a trick you can't prove is a superstition." |

Competition families named per case in the sandbox pack: Cases 1-3
Math Kangaroo (Ecolier) and MOEMS-E; Cases 4-6 AMC 8, MOEMS-M,
Math Kangaroo (Benjamin/Cadet/Junior); Cases 7-9 AMC 10/12.
Eligibility for these competitions is recorded in
`evidence/lane7-competitions-olympiads.md`.

Every numeric answer in the sandbox pack was recomputed from its
underlying rule by the pack's `verify.py` (74/74 checks PASS,
recorded in the pack's `verify-output.txt`; read first-hand this
pass, not re-run here).

## 2. Standards mapping and record provenance

Two lines per case: the standards mapping (what the content answers
to) and the record provenance (what the production record carries
until a human educator signs off, per the registry model).

Verified standard texts used below, read this pass at
thecorestandards.org (the CCSSO/NGA standards site):

- **6.RP.A.3c**: "Find a percent of a quantity as a rate per 100
  (e.g., 30% of a quantity means 30/100 times the quantity); solve
  problems involving finding the whole, given a part and the
  percent." [High 1/1, single issuer]
- **7.RP.A.3**: "Use proportional relationships to solve multistep
  ratio and percent problems. Examples: simple interest, tax,
  markups and markdowns, gratuities and commissions, fees, percent
  increase and decrease, percent error." [High 1/1, single issuer]

The same CCSSO text is the pack's verified primary citation for
CCSS Grades 6-8 (`REVISION-2026-11-26-citations-and-authoring.md`
section 1: the CCSSO ADA-Compliant CCSS-M PDF contains 6.RP.A.3;
[High - official primary source]).

- **Case 1 (percent, Gr 3-4).** Mapping: pre-teaches 6.RP.A.3c.
  CCSS has no percent standard at Grades 3-4; percent enters at
  Grade 6 (6.RP.A.1-3 are the first RP cluster) [Tested, read this
  pass]. Provenance: `UNVERIFIED` at its own level.
- **Case 2 (Ticket Method, Gr 4-5).** Mapping: none. No named
  standard covers the Ticket Method as a method. Provenance:
  `UNVERIFIED`.
- **Case 3 (Ticket Method + square pattern, Gr 4-5).** Mapping:
  none for the method; the pattern work is the case's own design.
  Provenance: `UNVERIFIED`.
- **Case 4 (percent of a quantity, Gr 6-7).** Mapping: 6.RP.A.3c
  (percent of a quantity as a rate per 100) [High 1/1, single
  issuer]. Provenance: 6.RP.A.3c.
- **Case 5 (find the whole, Gr 7-8).** Mapping: 6.RP.A.3c (finding
  the whole, given a part and the percent - the standard's own
  second clause) [High 1/1, single issuer]; the sale/growth
  contexts also sit inside 7.RP.A.3's multistep percent problems.
  Provenance: 6.RP.A.3c.
- **Case 6 (successive percent change, Gr 7-9).** Mapping:
  7.RP.A.3 (its examples name markups and markdowns and percent
  increase and decrease) [High 1/1, single issuer]. Provenance:
  7.RP.A.3.
- **Case 7 (Ticket Method generalised, 18+).** Mapping: none (no
  named standard for the method; the 18+ band is T4, which has no
  national standard - CURRICULUM-DESIGN.md section A.2, as applied
  in the 2026-11-30 ledger). Provenance: `UNVERIFIED`.
- **Case 8 (percent chains and undo, 18+).** Mapping: content root
  is 7.RP.A.3 (multistep percent problems) [High 1/1, single
  issuer], stretched past school level by the general undo rule.
  Provenance: `UNVERIFIED` - the record sits in the T4 band, which
  carries no national standard of its own (as Case 7).
- **Case 9 (proofs of both tricks + estimation, 18+).** Mapping:
  none claimed; the case proves the two methods rather than
  answering to a further standard. Provenance: `UNVERIFIED`.

Relation to production: `main`'s Math subject already carries one
percent item, `math-number:fractions:percent` (10-18), coded
6.RP.A.3c in the educator council record
(`docs/reviews/2026-11-11-educator-council/README.md`). It is a
choice-based item; the cluster's percent cases are gesture items
(the learner performs the cross-out / point-walk / bar-drag), so
the cluster complements it rather than duplicating it [Inferred].

## 3. Misconception catalogue

25 named misconceptions, each with a defined trigger in the
prototype (which wrong move fires it). The dialogue for each is in
section 4; full scripts live in the sandbox pack's `scripts.md`.

| Case | Misconception | Trigger |
|---|---|---|
| 1 | `skipped-crossout` | Picked the un-crossed distractor instead of the leftover product |
| 1 | `added-not-multiplied` | Picked the joined/summed distractor |
| 1 | `both-zeros-one-card` | Tried to cross a second zero on the same card |
| 2 | `extras-not-multiplied` | Right-box product choice: wrong value (extras added) |
| 2 | `cross-add-own-extra` | Left-box choice: added the number's own extra |
| 3 | `ticket-punch-slip` | Build-a-square product or left-box choice: wrong value |
| 3 | `step-repeats` | Prediction: dropped the +29 tile (step repeats the last) |
| 3 | `step-too-far` | Prediction: dropped +33 tile, or wrong final total tile |
| 4 | `third-zero` | Tried to cross a zero after two were banked |
| 4 | `multiply-slip` | Leftover-product choice: wrong value, answer out of scale |
| 4 | `walked-wrong-way` | Dragged the decimal point right instead of left |
| 5 | `whole-too-small` | Checked with the percent bar short of the whole |
| 5 | `whole-too-big` | Checked with the percent bar past the whole |
| 6 | `they-cancel` | Prediction: "back at start" or "above start" |
| 6 | `wrong-base-down` | Final landing choice: picked the start or risen price |
| 6 | `amount-slip` | Rise-value or loss-value choice: percent treated as a flat amount |
| 7 | `cross-add-wrong-extra` | Left-box choice: added the number's own extra |
| 7 | `extras-product-slip` | Right-box product choice: wrong value |
| 8 | `bead-order` | Dropped a bead that is not next on the string |
| 8 | `undo-wrong-size` | Undo phase: strung the same-size down-percent, needle missed x1 |
| 8 | `percents-add` | Net-change or undo-formula choice: additive answer |
| 9 | `decoy-tile` | Dropped a decoy tile ('10' or 'a+b') into the expansion slots |
| 9 | `boxes-swapped` | Follow-up choices: misidentified the left or right box |
| 9 | `count-the-zeros` | Answered 10 or 1000 for the cross-out division |
| 9 | `no-round-first` | Race: locked an estimate outside the 10% band |

Known gap [Tested, from the sandbox build record]: Case 1's
`both-zeros-one-card` dialogue cannot fire with the prototype's
current round data (each card holds exactly one zero, so the guard
never triggers). The clip is recorded and wired; the round data is
the open item (educator queue Q5).

## 4. Explanation format: the Teacher/Student dialogue

The cluster's explanation format is a two-persona audio dialogue,
not a narrated summary:

- **Personas.** A Teacher (the owner's approved reference voice)
  and a Student (a second, brighter catalog voice, measured median
  pitch about 205 Hz against the Teacher's about 111 Hz in the
  sandbox build). The Student is a coping model: never mocked,
  wrong about the math, never about being capable.
- **Wrong-answer only.** A dialogue plays only when the player
  gets an answer wrong. The win path keeps its why-line and gains
  no narration.
- **Shape.** The Student voices the misconception (section 3);
  the Teacher asks one guiding question and never gives the answer
  first; the Student self-corrects; the last line hands the move
  back ("Your turn - ...") and the player retries the same problem.
  Playback is non-blocking: the board stays live, retry during the
  clip is allowed, one tap skips it.
- **Ladder, as built in the prototype.** First offence on a
  misconception: the full dialogue (4 exchanges, 30-45 spoken
  words; measured clips 12.2-17.0 s). Second and later offences on
  the same misconception: a one-line Student stub (measured
  2.8-4.4 s). 25 full dialogues + 25 stubs are recorded.
- **Production lose path (owner ruling, 2026-12-08: production
  rule wins).** Production's standing lose path (owner,
  2026-11-19) is: first wrong answer = a plain "Not quite";
  second distinct wrong answer = reveal the answer. For this
  cluster in production the dialogue takes the first-wrong slot,
  and the second distinct wrong answer reveals, as elsewhere in
  the subjects system. The prototype's no-reveal ladder does not
  carry into production; the stub remains the repeat-offence form
  of the dialogue where a dialogue fires at all. Port slices must
  implement the production rule, not the prototype's.

## 5. Educator-review queue

Nothing in this cluster leaves `UNVERIFIED` on an AI check; the
flip needs a human educator's sign-off, as with the branch's other
items. This cluster adds these queue entries:

- **Q1 - All 9 cases, full review.** Facts, keyed answers (already
  recomputed in the sandbox pack), band and level fit, and the
  why-lines, before any production record ships as verified.
- **Q2 - Ticket Method pedagogy (Cases 2, 3, 7, and Case 9's
  ticket proof).** A taught method with no named standard:
  educator judges whether the method is taught as a tool with its
  proof (Case 9) or risks becoming an unreasoned trick.
- **Q3 - Case 1 level placement.** Percent at Grades 3-4 is two
  years ahead of its CCSS entry point (6.RP.A.3c); educator judges
  the pre-teaching placement and the 10%/50%-only diet.
- **Q4 - Dialogue scripts as spoken copy.** All 25 dialogues and
  25 stubs are child-facing spoken text: language, tone, and the
  one-guiding-question shape need educator review before the clips
  are re-rendered for production.
- **Q5 - Case 1 dead wire.** `both-zeros-one-card` cannot fire on
  current round data (section 3). Content decision: add a
  two-zero card round, or retire the misconception and its clips.
- **Q6 - Production voice identity (owner decision, not
  educator).** Subjects narration on `main` is the house voice
  (`am_michael`); the prototype's Teacher/Student voices are
  different voices the owner approved for the prototype. Which
  voices production uses is bundled with the clip re-render pass
  (house render spec: 24 kHz mono MP3 at 64 kbps, -18 LUFS).

Sources: cases and why-lines from the sandbox pack's `cases.md`;
misconceptions, triggers, scripts and measured clip durations from
the sandbox pack's `scripts.md`; standard texts as cited in
section 2; lose-path and registry conventions from this pack and
the production scoping record of 2026-12-08.
