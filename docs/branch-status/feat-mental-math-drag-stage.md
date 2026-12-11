# feat/mental-math-drag-stage — Mental Math drag stage + riddle card

Status: built, module still DARK (`released: false`), draft PR, hard
stop at the owner's merge word. Owner-approved mockup 2026-12-10
("Appeove mockup +ruddle-> build").

## What landed

- Stage infrastructure: optional `stage` hook in
  `src/subjects/kit/types.ts` (`StageContext`), slotted by
  `SubjectCase`. Shell owns page/header/progress/celebration and
  lose-reveal counting; the stage reports `onCorrect` / `onWrong`
  only. A stage solves its whole puzzle, so its correct landing
  completes the item (no follow-up question follows a stage); the
  shell adds the Next puzzle control under the stage's win band.
- Ticket to Twelve playable end to end on the drag stage
  (`src/subjects/mental-math/stage/`): TicketStage composition +
  phase machine over one-job parts (QuestionBand, NumberCard,
  DropBox, DragChip, ChoiceRow, DialogueBubble + useDialogue,
  WinBand), problems as data rows in ticket-data.ts with box/carry
  math derived in one place and misconception-mapped choices.
  Three tickets (11x11=121, 12x13=156, 13x14=182 with the carry
  drag). Other mental-math puzzles unchanged (choice form).
  Wrong drops bounce back, warm amber never harsh red;
  tap-to-pick and keyboard paths kept. Skin via `--mm-*` tokens in
  the lazy subjects chunk CSS, never global styles.css.
- Audio through the shared voice channel only: `claimVoice()` +
  platform voice port adopting the claim (the SubjectCase
  lose-support pattern), for both the Teacher/Student dialogue
  (full -> stub ladder, tap-skip) and the riddle tap-to-hear.
  Clips static under `public/audio/mental-math/` with manifest.json,
  24 kHz mono 64 kbps, -18 LUFS, 0 B bundle.
- Riddle card: rotating joke line on the Mental Math picker card
  (owner's starter set verbatim, one per day deterministic), text
  visible without audio, tap-to-hear spoken by the Teacher/Student
  pair, no autoplay. Shows while the card is still "Coming soon".
  Card art stays the placeholder still.
- Phones scroll-to-play as approved; shell chrome NOT slimmed in
  this PR (fold captures + slim-chrome follow-up proposal in the
  PR body).
- Seat-review cure (APPROVE-WITH-NITS): dialogue lines are
  number-free (dialogue-data.ts, unit-pinned) with both full
  clips re-rendered in the same voices to house spec, so no line
  contradicts the ticket on screen; wrong counting is per ticket
  inside the stage (ticketWrongOutcome) and the shell reveal
  names the current ticket's answer via the StageContext
  revealAnswer seam — never an earlier ticket's or the record's
  anchor answer.

## Open / not done

- Release flip (`released: true`) — owner's word, later. No
  placeholder scenes record shipped; the scene-coverage gate skips
  dark subjects and will count Mental Math at flip time (Q5 ruling
  is the owner's, at flip).
- Voice identity ruling pending: house voice vs Teacher/Student
  pair. Clips use the pair from the approved mockup; not settled
  silently.
- Remaining puzzles' stages, percent-puzzle move, replacement
  puzzles — later lanes.
