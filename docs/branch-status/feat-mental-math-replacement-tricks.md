# feat/mental-math-replacement-tricks — replacement speed tricks, dark

Status: built, module still DARK (`released: false`), draft PR, hard
stop at the owner's merge word. Owner-approved tricks 2026-12-11.

## What landed

- Three replacement speed tricks for band 10-18 (bands 3 / 4 / 2),
  refilling the band the percent-concept move thinned:
  Split the Eleven (x11 split-and-add), Halve It, Ten It (x5
  halve-and-ten, x25 quarter-and-hundred), Ends in Five (squares
  ending in 5). Overlap checked first-hand: Square Staircase
  teaches odd-number gaps between squares, not the ending-in-5
  method; Ticket to Twelve multiplies two numbers just above ten,
  not a split around eleven; Ten-Percent Treasure / Walk the Point
  find a percent of a number, not halve/quarter equivalence. No
  swap needed.
- Records in `src/subjects/mental-math/items.ts` (anchor + follow-up
  rounds, choice-form playable through the shared shell, dark via
  the module switch). Full data in `replacement-tricks.ts`: three
  rounds each with the question in plain words first, gesture
  specs (drag = the trick, wrong drops bounce, warm amber,
  tap/keyboard path), why-lines, misconception-mapped wrong
  choices, number-free Teacher/Student dialogue (full + stub),
  standards posture (`UNVERIFIED`, nearest content named,
  confidence Low/Low/None), educator-queue entries.
- 16 dialogue clips static in `public/audio/mental-math/` with
  manifest entries, current Teacher/Student pair voices, 24 kHz
  mono 64 kbps, loudness-normalised to -18 LUFS. Playback wiring
  rides the drag-stage lane (shared `claimVoice()` channel).
- Checker `scripts/check-mental-math-tricks.mjs` recomputes every
  round from the trick rule and pins records to round data; wired
  into both prebuild scripts; committed verify output beside the
  data. Plant proof: sabotaged answer went red, restore was
  byte-identical, green again.
- Negative-weighted tests in `replacement-tricks.test.ts` and
  updated `records.test.ts` (9 records, 3 / 4 / 2, recomputed
  answers, dark posture).
- Review cure (2026-12-11): branch updated onto main keeping both
  prebuild checkers (board-fresh and mental-math-tricks);
  misconception labels now checked for fit — the checker and test
  recompute the wrong answer each slip produces, so a swapped
  label goes red (plant-proven); unused `REPLACEMENT_TRICK_IDS`
  export removed; test `ruleAnswer` typed on `TrickKind` with an
  explicit square branch. Content unchanged, still dark.
- Main merge `d6d3c7b4` (2026-12-12): merged main `23ce9dcc` in
  (no rebase); round-2 review then required one shared oracle —
  `ruleAnswer`, `misconceptionAnswer` and `NUMBER_WORDS` now live
  only in `replacement-trick-rules.ts`, imported by the checker,
  the replacement-tricks test and the stage dialogue test;
  record derivations pinned to round derivations in the test.

## Open / not done

- Drag stages (mockup first, per gesture) — next lane. No
  placeholder scenes; the scene-coverage gate skips dark subjects
  and counts Mental Math at flip time.
- Educator review, then the release flip — owner's word, later.
- Voice identity ruling pending: house voice vs Teacher/Student
  pair. Clips use the current pair; not settled silently.
- One stub clip (`split-eleven-ten-only-stub.mp3`) measures
  -20.53 LUFS (short, peaky line; loudnorm cannot reach -18
  within the true-peak ceiling). Manifest records the measured
  value honestly.
