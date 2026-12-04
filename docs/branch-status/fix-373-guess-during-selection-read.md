# fix/373-guess-during-selection-read

Issue #373. A guess confirmed while the previous guess's selection read is still playing.

## Owner ruling (2026-12-04, final)

Option B — INTERRUPT, not queue. The earlier queue cure on this branch
(Option A) is superseded. When a guess is confirmed during
`SELECTION_READ`: stop the current clue speech immediately and speak
the guess reaction now.

## Done

- `guessConfirmed` in `SELECTION_READ` now interrupts: `stopSpeech`,
  then the guess's name + one ack, in the same step. The reaction
  never waits for the read it cut. "You beat me to it!" is not used
  on this path.
- The interrupted clue stays on screen: `clueIndex` is untouched,
  and the pending clue pair (`pendingClue` / `pendingGuessConfirm`)
  plus `pendingClueQueue` are preserved, so the unlock still
  bridges (miss beat → ask-next → clue) when the interrupting read
  drains. Clues are still read one at a time, in order.
- Rapid repeated guesses: each new guess interrupts the previous
  reaction — latest wins. The FIFO `pendingGuessReads` queue is
  removed from the machine entirely; nothing piles up.
- A guess confirmed after a case ending was stored (`pendingEnd`)
  is counted but not spoken: no guess speech after the case closes.
  `pendingEnd` still wins at the drain.
- The clue-chain interrupt (#387 / #421) and the deferred pick-read
  pair (`pendingGuessConfirm`) are unchanged.
- Handbook FG-7 records the ruling: the queue description is marked
  superseded by Option B.
- Unit plants: `detective-selection-read-interrupt.test.ts`
  supersedes the queue test file. It pins the interrupt order
  (reaction emitted in the confirm step, before any drain), the
  clue's survival, the deferred-pair bridge, latest-wins repeats,
  and the ending window. Plant-checked: restoring the old
  queue/drop branch fails all four tests.
- E2E (e) now asserts interrupt order (Beijing's name starts before
  Shanghai's read finishes) instead of queue order, and its
  guess-row assertions first wait for the useAutoAnimate exit
  leftover to leave (`toHaveCount(1)`).

## Ruled out

- Queueing the reaction behind the current read (option A). Was
  this PR's first cure; superseded by the owner's 2026-12-04 ruling.
- Gating the Guess button or `onPick` (option C). Not chosen.
- Editing `src/routes/-game-app.tsx` or `LoopScreen.tsx`.

## Next

- Panel review of the new tip, then the owner's merge word.

## Graph

- none
