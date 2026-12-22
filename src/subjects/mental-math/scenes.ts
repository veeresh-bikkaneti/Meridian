/**
 * Mental Math clue scenes — one picture per puzzle, built
 * only from that puzzle's own givens (owner order 2026-12-20:
 * every question shows a picture). The shells are drawn, the
 * staircase is drawn, the split digits are drawn; the answer
 * is never drawn. Ticket to Twelve also carries its drag stage. Module-owned
 * descriptions in the Water pattern; film/MentalMathFilm.tsx
 * draws them through the case config's scene hook.
 */
type FilmLabels = { labelSetup: string; labelSolved: string };

export type MentalMathFilmDescription = (
  | { scene: "percent-shells"; pct: string; total: string }
  | { scene: "staircase" }
  | { scene: "walk-point"; pct: string; total: string }
  | { scene: "split-eleven"; n: string }
  | { scene: "halve-ten"; n: string; quarter: boolean }
  | { scene: "ends-five"; n: string }
  | { scene: "ticket-base"; a: string; b: string; base: string }
  | { scene: "expansion" }
  | { scene: "make-nine"; n: string }
  | { scene: "double-double"; n: string }
  | { scene: "friend-hundred"; n: string }
  | { scene: "almost-hundred"; n: string }
  | { scene: "digit-sum"; friends: string }
  | { scene: "crosswise"; a: string; b: string }
  | { scene: "square-near"; n: string }
  | { scene: "percent-swap"; pct: string; total: string }
) &
  FilmLabels;

export const MENTAL_MATH_FILMS: Record<string, MentalMathFilmDescription> = {
  "mental-math:tricks:ten-percent-treasure": {
    scene: "percent-shells", pct: "10%", total: "80",
    labelSetup: "A treasure pile of shells and a percent bar",
    labelSolved: "One part of the bar glows",
  },
  "mental-math:tricks:ticket-to-twelve": {
    scene: "ticket-base", a: "11", b: "11", base: "10",
    labelSetup: "A ticket with two boxes under a base line",
    labelSolved: "The ticket boxes glow",
  },
  "mental-math:tricks:square-staircase": {
    scene: "staircase",
    labelSetup: "A staircase of square steps climbing",
    labelSolved: "The next step waits at the top",
  },
  "mental-math:tricks:walk-the-point": {
    scene: "walk-point", pct: "7%", total: "400",
    labelSetup: "A decimal point ready to walk along a number",
    labelSolved: "The point steps along",
  },
  "mental-math:tricks:split-the-eleven": {
    scene: "split-eleven", n: "35",
    labelSetup: "A number split apart with a gap in the middle",
    labelSolved: "The digits lean toward the gap",
  },
  "mental-math:tricks:halve-it-ten-it": {
    scene: "halve-ten", n: "48", quarter: false,
    labelSetup: "A bar cut in half beside a ten frame",
    labelSolved: "The halves line up",
  },
  "mental-math:tricks:ends-in-five": {
    scene: "ends-five", n: "65",
    labelSetup: "A square with a tail landing at its corner",
    labelSolved: "The tail settles into place",
  },
  "mental-math:tricks:any-base-either-side": {
    scene: "ticket-base", a: "98", b: "97", base: "100",
    labelSetup: "A ticket with two boxes under a base line",
    labelSolved: "The ticket boxes glow",
  },
  "mental-math:tricks:prove-it-race-it": {
    scene: "expansion",
    labelSetup: "A rectangle split into four pieces",
    labelSolved: "The pieces glow one by one",
  },
  "mental-math:tricks:make-nine": {
    scene: "make-nine", n: "7",
    labelSetup: "Nine rows of counters waiting to be counted",
    labelSolved: "The counters line up",
  },
  "mental-math:tricks:double-double": {
    scene: "double-double", n: "13",
    labelSetup: "A row of counters doubling twice",
    labelSolved: "The rows double again",
  },
  "mental-math:tricks:friend-of-a-hundred": {
    scene: "friend-hundred", n: "37",
    labelSetup: "A hundred frame partly filled",
    labelSolved: "The empty part of the frame glows",
  },
  "mental-math:tricks:almost-a-hundred": {
    scene: "almost-hundred", n: "46",
    labelSetup: "Many full groups with one group lifted away",
    labelSolved: "One group floats away",
  },
  "mental-math:tricks:near-the-base": {
    scene: "ticket-base", a: "97", b: "96", base: "100",
    labelSetup: "A ticket with two boxes under a base line",
    labelSolved: "The ticket boxes glow",
  },
  "mental-math:tricks:digit-sum-detective": {
    scene: "digit-sum", friends: "3",
    labelSetup: "Friends waiting to share a pile evenly",
    labelSolved: "The pile waits to be shared",
  },
  "mental-math:tricks:crosswise": {
    scene: "crosswise", a: "23", b: "45",
    labelSetup: "Two numbers with crossing arrows between digits",
    labelSolved: "The arrows cross again",
  },
  "mental-math:tricks:square-near-a-hundred": {
    scene: "square-near", n: "98",
    labelSetup: "A big square nearly filling its frame",
    labelSolved: "The missing corner glows",
  },
  "mental-math:tricks:percent-swap": {
    scene: "percent-swap", pct: "8%", total: "50",
    labelSetup: "Two percent bars ready to swap places",
    labelSolved: "The bars swap places",
  },
};

export const clueSceneFor = (itemId: string): MentalMathFilmDescription | null =>
  MENTAL_MATH_FILMS[itemId] ?? null;
