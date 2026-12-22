/**
 * The one oracle for the replacement speed tricks: the arithmetic
 * each trick rule produces, the wrong answer each misconception
 * slip produces, and the number-word pattern dialogue must avoid.
 * The prebuild checker and the tests both import this module, so
 * the rule can never drift between two copies. Pure data-in,
 * number-out; nothing here is imported by a screen.
 */
import type { TrickKind } from "./replacement-tricks.ts";

export type TrickOperands = { a: number; b: number };

export const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|hundred|thousand|first|second|third)\b/i;

/** The trick rules, as arithmetic — the truth each round answers to. */
export function ruleAnswer(kind: TrickKind, { a, b }: TrickOperands): number {
  if (kind === "times-eleven") {
    // Split-and-add: a x 11 = a x 10 + a; neighbour sums carry.
    if (b !== 11) throw new Error(`times-eleven round has b=${b}`);
    return a * 10 + a;
  }
  if (kind === "halve-or-quarter") {
    // x5 = halve then x10; x25 = quarter (halve twice) then x100.
    if (b === 5) return (a / 2) * 10;
    if (b === 25) return (a / 2 / 2) * 100;
    throw new Error(`halve-or-quarter round has b=${b}`);
  }
  if (kind === "square-ends-in-five") {
    // Front part times its next-door neighbour, tail 25 behind it.
    if (a !== b || a % 10 !== 5) throw new Error(`square round has a=${a} b=${b}`);
    const front = Math.floor(a / 10);
    return front * (front + 1) * 100 + 25;
  }
  throw new Error(`unknown kind ${kind satisfies never}`);
}

/**
 * The wrong answer each misconception actually produces, recomputed
 * from the slip itself — a label swapped onto another wrong choice
 * fails here, not just a missing label.
 */
export function misconceptionAnswer(
  kind: TrickKind,
  slug: string,
  { a, b }: TrickOperands,
): number {
  if (kind === "times-eleven") {
    if (slug === "ten-only") return a * 10;
    const digits = String(a).split("").map(Number);
    if (slug === "middle-multiplied") {
      if (digits.length !== 2) throw new Error("middle-multiplied is a two-digit slip");
      return Number(`${digits[0]}${digits[0] * digits[1]}${digits[1]}`);
    }
    if (slug === "middle-off-by-one") return a * 10 + a - 10;
    if (slug === "carry-dropped") {
      const sums = digits.slice(1).map((d, i) => (digits[i] + d) % 10);
      return Number([digits[0], ...sums, digits[digits.length - 1]].join(""));
    }
  }
  if (kind === "halve-or-quarter") {
    if (slug === "zeros-forgotten") return ruleAnswer(kind, { a, b }) / 10;
    if (slug === "shrink-skipped") return a * (b === 5 ? 10 : 100);
    if (slug === "halved-once") return (a / 2) * 100;
  }
  if (kind === "square-ends-in-five") {
    const front = Math.floor(a / 10);
    if (slug === "same-digit") return front * front * 100 + 25;
    if (slug === "tail-short") return front * (front + 1) * 10 + 5;
    if (slug === "neighbour-skipped") return front * (front + 2) * 100 + 25;
  }
  throw new Error(`unknown misconception ${kind}/${slug}`);
}
