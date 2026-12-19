/**
 * Detective rules copy — ONE source for shelf + case header.
 * Derived from the deal config (bands.ts via geodetectiveConfig), so
 * the words can never drift from the cap/clues actually dealt.
 * Council 2026-12-18: shelf said 5/1, case said 6/3, and "each
 * guess unlocks another" was false once all five clues were open.
 */
import { numberWord } from "../../lib/number-words.ts";
import type { GeoDetectiveConfig } from "../age-profile/difficulty.ts";

export function detectiveRulesLine(config: GeoDetectiveConfig, tail: string): string {
  const start = config.startingClues;
  return `${numberWord(config.guessCap)} guesses, one mystery place. You start with ${numberWord(start).toLowerCase()} ${start === 1 ? "clue" : "clues"}. Each guess before your last unlocks another clue, until all ${numberWord(config.maxClues).toLowerCase()} are open — ${tail}`;
}

/** Truthful locked-card note for clue index i. */
export function clueLockNote(index: number, cluesRevealed: number): string {
  if (index < cluesRevealed) return "Unlocked — opening next.";
  if (index === cluesRevealed) return "Unlocks after your next guess.";
  return "Unlocks after more guesses.";
}
