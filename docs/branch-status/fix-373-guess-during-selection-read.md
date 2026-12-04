# fix/373-guess-during-selection-read

Issue #373. A guess confirmed while the previous guess's selection read is still playing.

## Done

- `guessConfirmed` in `SELECTION_READ` is accepted. The guess is counted. Its name + one ack is queued (`pendingGuessReads`, FIFO) and spoken when the current read drains, before the miss-beat / ASK_NEXT / clue bridge. The current read is not stopped. "You beat me to it!" is not used on this path.
- A later `clueUnlocked` in that window appends to `pendingClueQueue` instead of replacing `pendingClue`. Clues are still read one at a time, in order.
- `pendingEnd` still wins at the drain. Queued guess speech is discarded when the case closes.
- The clue-chain interrupt (#387 / #421) and the deferred pick-read pair (`pendingGuessConfirm`) are unchanged.
- Handbook FG-7 records the interrupt cure and this queue. No ADR chooses queue vs interrupt vs gating the Guess button.

## Ruled out

- Gating the Guess button or `onPick` (option C). Not chosen.
- Interrupting the first read (option B). Not chosen. A follow-up only after an owner ruling.
- Editing `src/routes/-game-app.tsx`.

## Next

- Owner: queue (this PR), interrupt the first read, or gate the Guess button during `SELECTION_READ`.

## Graph

- none
