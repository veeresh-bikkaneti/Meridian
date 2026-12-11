/**
 * Teacher/Student wrong-answer dialogue scripts for Ticket to
 * Twelve, as data so the unit suite can pin them without React.
 *
 * NUMBER-FREE RULE: no line names a number — no digits, no number
 * words. The same clip set plays on every ticket (11x11, 12x13,
 * 13x14) and on future puzzles, so a line that named one ticket's
 * extras ("two times three") would contradict the ticket on
 * screen on every other round. The misconception is named, the
 * arithmetic is left to the board (the hint line beside the
 * bubble carries the current ticket's numbers). Bubble text and
 * clip audio are the same words: re-render the clip in
 * public/audio/mental-math/ whenever a line changes, and update
 * that folder's manifest.json with it.
 */
export type DialogueDef = {
  slug: string;
  lines: [string, string][];
  stubLines: [string, string][];
};

export const TICKET_DIALOGUES: Record<string, DialogueDef> = {
  "extras-not-multiplied": {
    slug: "extras-not-multiplied",
    lines: [
      ["Student", "Oops — I added the extras instead of multiplying them!"],
      ["Teacher", "In the right box, do the extras add — or multiply?"],
      ["Student", "Multiply! The right box is for multiplying."],
      ["Student", "Your turn — multiply the extras!"],
    ],
    stubLines: [["Student", "Wait — extras multiply in the right box. Not add!"]],
  },
  "cross-add-own-extra": {
    slug: "cross-add-own-extra",
    lines: [
      ["Student", "Left box — I added the number's own extra!"],
      ["Teacher", "Whose extra rides up — its own, or the other number's?"],
      ["Student", "The other number's! Cross-add, don't use its own."],
      ["Student", "Your turn — cross-add the other extra!"],
    ],
    stubLines: [["Student", "Careful — cross-add the OTHER number's extra!"]],
  },
};
