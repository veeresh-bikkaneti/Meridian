/**
 * The Mental Math picker card's riddle line (owner, 2026-12-10):
 * one rotating math joke on the card, readable without sound and
 * spoken on tap by the Teacher/Student pair. The starter set is
 * the owner's, verbatim; growth is more rows here plus one clip
 * per row under public/audio/mental-math/ (manifest.json there
 * names the voices and the encode).
 *
 * The data lives with the picker (shared), not in the mental-math
 * folder: the module ships dark, so its card is a "Coming soon"
 * row with no released module behind it — the picker already keys
 * each card's icon and one-liner by subject id, and the riddle
 * follows that same pattern. The joke shows while dark and keeps
 * showing after the flip; nothing here releases the subject.
 */
export type MentalMathRiddle = {
  /** The joke as kids read it, verbatim. */
  text: string;
  /** Static clip file under public/audio/mental-math/. */
  clip: string;
};

export const MENTAL_MATH_RIDDLES: readonly MentalMathRiddle[] = [
  { text: "Why was math sad? Because it had too many problems.", clip: "riddle-1.mp3" },
  { text: "Why did 6 run away from 7? Because 7, 8, 9!", clip: "riddle-2.mp3" },
  { text: "What did the zero say to the eight? Nice belt!", clip: "riddle-3.mp3" },
  { text: "What do you call a number that can't sit still? A roamin' numeral.", clip: "riddle-4.mp3" },
];

/**
 * One joke per day, deterministic: the day count picks the row, so
 * every visit on the same day shows the same riddle and tomorrow
 * rotates. Pure over the day index so tests can pin the rotation.
 */
export function riddleForDay(dayIndex: number): MentalMathRiddle {
  const n = MENTAL_MATH_RIDDLES.length;
  return MENTAL_MATH_RIDDLES[((dayIndex % n) + n) % n];
}

/** Today's riddle, by whole days since the epoch (UTC day count). */
export function riddleForToday(now: Date = new Date()): MentalMathRiddle {
  return riddleForDay(Math.floor(now.getTime() / 86_400_000));
}
