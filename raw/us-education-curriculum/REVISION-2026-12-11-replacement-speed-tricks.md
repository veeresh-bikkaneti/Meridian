# Revision 2026-12-11 - Replacement speed tricks (Mental Math 10-18)

Records three replacement puzzles for the Mental Math subject,
authored on `main` as dark records (module `released: false`;
educator review and the flip are later lanes). Research record
only: no existing `raw/` file is changed by this document.

Owner rulings recorded with this addendum:

- Sort ruling (2026-12-10): Mental Math is tricks to do math fast.
  The percent-concept puzzles (Find the Whole, Up Down Not Home,
  Chains and Undoings) moved to Math as dark records, thinning
  Mental Math's 10-18 band to one puzzle (Walk the Point).
- Replacement tricks (owner-approved, 2026-12-11): Split for x11,
  Halve-and-ten / quarter-hundred, and Square ending in 5 refill
  10-18. Bands become 3 / 4 / 2. Why Learn units are puzzles,
  never cases.
- UNVERIFIED does not ship: records stay dark until educator
  review and the owner's flip word. Voice identity (house voice vs
  Teacher/Student pair) remains an open owner ruling; clips use
  the current pair for consistency.

Confidence tags follow this pack's 2026-11-25 standard (High = 2+
independent primary sources, narrow-fact single-issuer exception;
tags read `[Level agreeing/checked]`).

## 1. Overlap check (first-hand, before authoring)

Each approved trick was checked against the six trick puzzles
already in the module:

- Square ending in 5 vs Square Staircase (7-10): the staircase
  teaches that gaps between consecutive squares are the odd
  numbers climbing by two, used to predict the next square. It
  does not teach the ending-in-5 method (front digit times its
  next-door neighbour, tail 25). Distinct; no swap.
- Split for x11 vs Ticket to Twelve (7-10): the ticket multiplies
  two numbers just above ten via extras; the split adds a number's
  own digits into its middle for x11. Distinct; no swap.
- Halve-and-ten / quarter-hundred vs Ten-Percent Treasure (7-10)
  and Walk the Point (10-18): those find a percent of a number by
  crossing zeros / walking the decimal point; this trick uses
  equivalence (x5 = x10 / 2, x25 = x100 / 4). Distinct; no swap.

## 2. The three puzzles

Design law, as the cluster's: the trick's gesture is the game
move; the question is stated in plain words before any gesture
instruction; one why-line a learner can retell; wrong choices are
named misconceptions, answered by number-free Teacher/Student
dialogue (Student as coping model, Teacher asks one guiding
question, full beat then stub; production lose path: dialogue on
the first wrong, reveal on the second distinct wrong). Drag
stages are a later lane (mockup first, per gesture); records play
in choice form through the shared shell meanwhile.

| Puzzle | Band | Rounds | Gesture move | Why-line |
|---|---|---|---|---|
| Split the Eleven | 10-18 | 35x11=385; 68x11=748 (carry); 247x11=2,717 | Drag the digit sum into the split's middle; drag the carry onto the left digit | "Eleven is ten plus one more copy - the middle digit is where the two copies overlap and add." |
| Halve It, Ten It | 10-18 | 48x5=240; 36x25=900; 74x25=1,850 | Drag through the halve gate (twice for a quarter), then drag the zero tiles on | "Five is half of ten and twenty-five is a quarter of a hundred - shrink first, then let the zeros do the heavy lifting." |
| Ends in Five | 10-18 | 65x65=4,225; 85x85=7,225; 115x115=13,225 | Drag the next-door neighbour in, multiply, drag the tail tile on | "A square ending in five always lands on twenty-five - the front is the tens digit times its next-door neighbour." |

Every round's answer is recomputed from the trick rule by a
checker on `main` (`scripts/check-mental-math-tricks.mjs`, wired
into both prebuild scripts; committed verify output beside the
data, 156/156 checks PASS at authoring). Plant proof: a sabotaged
expected answer turned the checker red; byte-identical restore
returned it green.

Source and licence: public-domain arithmetic methods, long in
general circulation; no verbatim competition text; naming is
nominative only. [High 1/1, single issuer - the methods are
elementary arithmetic identities, verified by recomputation]

## 3. Standards mapping and record provenance

These are techniques, not standards - the same posture as the
Ticket Method in the 2026-12-08 addendum. No named standard
covers any of the three methods, so each record carries
provenance `UNVERIFIED` until educator sign-off.

- Split the Eleven: nearest school content 5.NBT.B.5 (multi-digit
  whole-number multiplication) [Low 0/1 - nearest-content note
  only, no mapping claimed].
- Halve It, Ten It: nearest school content 5.NBT.B.5; the
  equivalence idea (x5 = x10 / 2) is the teaching point
  [Low 0/1 - nearest-content note only].
- Ends in Five: nearest school content 8.EE.A.2 (square numbers
  and square roots) [None 0/1 - pattern technique, no mapping
  claimed].

## 4. Misconception catalogue

Eight named misconceptions, each keyed to specific wrong choices
in the round data and answered by a full + stub dialogue clip
(16 clips, static, 24 kHz mono 64 kbps, loudness-normalised to
-18 LUFS; one short stub measures -20.53 LUFS within the
true-peak ceiling, recorded honestly in the manifest).

| Puzzle | Misconception | Trigger |
|---|---|---|
| Split the Eleven | `ten-only` | Answer is the number times ten; the extra copy never added |
| Split the Eleven | `middle-multiplied` | Middle built by multiplying the split digits |
| Split the Eleven | `carry-dropped` | Middle sum overflowed; carry never reached the left digit |
| Halve It, Ten It | `zeros-forgotten` | Number shrunk, zero tiles never landed |
| Halve It, Ten It | `shrink-skipped` | Zeros added to the unshrunk number |
| Halve It, Ten It | `halved-once` | Quarter taken by halving a single time |
| Ends in Five | `same-digit` | Front built by squaring the tens digit, not its neighbour |
| Ends in Five | `tail-short` | Only part of the tail landed; answer lost a digit |

## 5. Educator-review queue

Nothing here leaves `UNVERIFIED` on an automated check; the flip
needs a human educator's sign-off, as with the cluster's other
items. This addendum adds:

- **Q7 - Replacement tricks, full review.** Facts, keyed answers
  (recomputed from the rules), band fit, why-lines, and dialogue
  tone for all three puzzles before any verified flip.
- **Q8 - Technique-vs-trick pedagogy.** As Q2 for the Ticket
  Method: educator judges whether each method is taught as a tool
  with its reason (the why-lines) or risks becoming an unreasoned
  trick.
- **Q9 - Stretch rounds.** The 247x11 neighbour-sum round, the
  74x25 half-appears round, and the 115x115 two-digit-front round:
  difficulty fit inside 10-18.
- **Q10 - Ends in Five vs Square Staircase.** Educator confirms
  the two square puzzles teach distinct ideas (odd gaps vs
  ending-in-5 tail) at their bands.

Sources: owner rulings of 2026-12-10 and 2026-12-11; the module
records and round data on `main`
(`src/subjects/mental-math/items.ts`,
`src/subjects/mental-math/replacement-tricks.ts`); checker output
committed beside the data. Standards posture follows the
2026-12-08 addendum section 2.
