import { getStorageItem, setStorageItem } from "../../platform/storage/browser-storage.ts";
import { STORAGE_KEYS } from "../../platform/storage/keys.ts";

import type { CharacterName } from "./character-name";

/**
 * Celebration copy — "The Chart Room Crew" (spec §5).
 *
 * Pure data module (no React, no CSS) so unit tests can import it under the
 * repo's node:test harness, which cannot load .tsx/.css. The overlay
 * re-exports CELEBRATION_COPY for app consumers.
 *
 * Constraints (spec §5): headline ≤ 8 words, line ≤ 20 words, reading age ~10,
 * celebratory but calm. The wiring crew composes title/body/character from
 * these entries when it owns the celebration state.
 */

export type CelebrationVariant =
  | "difficulty-clear"
  | "mystery-solved"
  | "session-milestone"
  | "game-complete";

export type CelebrationMomentKey =
  | "difficulty-clear"
  | "streak-10"
  | "streak-25"
  | "streak-50"
  | "deck-complete"
  | "first-win"
  | "first-puzzle-win"
  | "region-explored"
  | "bullseye";

export type CelebrationMoment = {
  /** ≤ 8 words. */
  headline: string;
  /** ≤ 20 words. */
  line: string;
  /** Which crew member delivers this moment. */
  character: CharacterName;
  /** The full delivered line, embedding the character's catchphrase. */
  greeting: string;
};

/** Canonical catchphrase per crew member (spec §5). */
export const CHARACTER_CATCHPHRASES: Record<CharacterName, string> = {
  nova: "Steady course, explorer!",
  blip: "Blip says bingo!",
  rusty: "Logged in the great atlas!",
  comet: "Zoom-zoom, way to go!",
};

export const CELEBRATION_COPY: Record<CelebrationMomentKey, CelebrationMoment> = {
  "difficulty-clear": {
    headline: "Easy mode: charted!",
    line: "Every explorer starts somewhere — you just finished your first full voyage.",
    character: "nova",
    greeting: "Steady course, explorer! Try Medium next, or sail Easy once more.",
  },
  "streak-10": {
    headline: "Ten in a row — amazing!",
    line: "Ten wins back to back. Your map memory is getting super strong.",
    character: "blip",
    greeting: "Blip says bingo! Keep that compass spinning!",
  },
  "streak-25": {
    headline: "Twenty-five! Unstoppable explorer!",
    line: "That's twenty-five wins in a row — other explorers are starting to notice you.",
    character: "rusty",
    greeting: "Logged in the great atlas! Twenty-five voyages and counting.",
  },
  "streak-50": {
    headline: "Fifty in a row — legend status!",
    line: "Fifty correct guesses in a row. You've earned a place among the great navigators.",
    character: "nova",
    greeting: "Steady course, explorer — fifty victories strong. I salute you!",
  },
  "deck-complete": {
    headline: "Every mystery solved! Master detective!",
    line: "All 387 case files closed. The whole world had secrets — and you found every single one.",
    character: "rusty",
    greeting:
      "Logged in the great atlas, all 387! Blip says bingo! Steady course, explorer — zoom-zoom, way to go!",
  },
  "first-win": {
    headline: "Your first discovery!",
    line: "You found it! That's your very first pin on the great map — and it won't be the last.",
    character: "comet",
    greeting: "Zoom-zoom, way to go! First of many, little explorer!",
  },
  "first-puzzle-win": {
    headline: "Your first puzzle solved!",
    line: "You solved it! That's your very first puzzle — and it won't be the last.",
    character: "comet",
    greeting: "Zoom-zoom, way to go! First of many, little explorer!",
  },
  "region-explored": {
    headline: "Region fully explored!",
    line: "You've seen every corner of this region. The chart is complete because of you.",
    character: "blip",
    greeting: "Blip says bingo! The whole map is colored in!",
  },
  bullseye: {
    headline: "Bullseye!",
    line: "Right on the spot! That guess landed exactly where it should.",
    character: "nova",
    greeting: "Steady course, explorer — that was a perfect landing!",
  },
};

/**
 * Overlay variant → sfx.ts recipe name. `mystery-solved` is intentionally
 * null: playWin() already fired for the solve, and strong-sound beats stay
 * solo (spec §3 anti-annoyance rule 3).
 *
 * Stored as names (not references) so this module — and the overlay — type-
 * checks before the audio worker's recipes land in sfx.ts on this branch.
 */
export const CELEBRATION_SFX: Record<CelebrationVariant, string | null> = {
  "difficulty-clear": "playMediumApplause",
  "mystery-solved": null,
  "session-milestone": "playSmallCheer",
  "game-complete": "playGrandFanfare",
};

/** Small eyebrow label per overlay variant. */
export const CELEBRATION_VARIANT_LABEL: Record<CelebrationVariant, string> = {
  "difficulty-clear": "Difficulty cleared",
  "mystery-solved": "Case closed",
  "session-milestone": "Milestone",
  "game-complete": "Grand achievement",
};

/** Non-moment chrome strings for the overlay. */
export const CELEBRATION_CHROME = {
  dismissLabel: "Close celebration",
  headingId: "celebration-overlay-heading",
} as const;

/**
 * The parent-owned celebration state (spec §7.2): the overlay's full props
 * minus onDismiss. Dismiss → null → unmount.
 */
export type CelebrationSpec = {
  variant: CelebrationVariant;
  character: CharacterName;
  title: string;
  body: string;
  /**
   * Eyebrow override for a surface whose units are not detective
   * cases (Why Learn puzzles, owner ruling 2026-12-10). Absent, the
   * overlay uses the variant's label ("Case closed" for
   * mystery-solved) — detective surfaces unchanged.
   */
  label?: string;
};

/** Compose an overlay-ready spec from the copy table's moment entries. */
export function celebrationSpec(
  variant: CelebrationVariant,
  moment: CelebrationMomentKey,
): CelebrationSpec {
  const entry = CELEBRATION_COPY[moment];
  return {
    variant,
    character: entry.character,
    title: entry.headline,
    body: `${entry.line} ${entry.greeting}`,
  };
}

/**
 * Pack deck-complete copy, keyed by pack id. A pack cycle is a
 * different achievement from the core cycle, so it gets its own
 * words in the same voice (Rusty, the atlas logger) with the pack's
 * own count — the core entry above stays byte-identical for the
 * core deck, and a pack completion must never claim "all 387".
 */
export const PACK_DECK_COMPLETE_COPY: Record<string, CelebrationMoment> = {
  capitals: {
    headline: "Every capital found! Master detective!",
    line: "All 110 Capitals & Flags case files closed. Countries and states — you found every single capital.",
    character: "rusty",
    greeting:
      "Logged in the great atlas, all 110 capitals! Blip says bingo! Steady course, explorer — zoom-zoom, way to go!",
  },
};

/**
 * The deck-complete celebration for the deck that actually finished.
 * Core (or any deck without pack copy) keeps the shipped core spec;
 * a known pack deck gets its pack-denominated spec.
 */
export function deckCompleteCelebrationSpec(deckId: string | null | undefined): CelebrationSpec {
  const pack = deckId ? PACK_DECK_COMPLETE_COPY[deckId] : undefined;
  if (!pack) return celebrationSpec("game-complete", "deck-complete");
  return {
    variant: "game-complete",
    character: pack.character,
    title: pack.headline,
    body: `${pack.line} ${pack.greeting}`,
  };
}

const CELEBRATION_VARIANTS: readonly CelebrationVariant[] = [
  "difficulty-clear",
  "mystery-solved",
  "session-milestone",
  "game-complete",
];

/** Representative moment for a harness-named variant. */
const SEAM_MOMENTS: Record<CelebrationVariant, CelebrationMomentKey> = {
  "difficulty-clear": "difficulty-clear",
  "mystery-solved": "first-win",
  "session-milestone": "streak-10",
  "game-complete": "deck-complete",
};

/** Overlay spec for a harness-named variant; null when none is installed. */
export function celebrationSeamSpec(search: string): CelebrationSpec | null {
  const raw = (globalThis as { mh?: { c?: (s: string) => string | null } }).mh?.c?.(search);
  if (!raw || !(CELEBRATION_VARIANTS as readonly string[]).includes(raw)) return null;
  return celebrationSpec(raw as CelebrationVariant, SEAM_MOMENTS[raw as CelebrationVariant]);
}

export const FIRST_WIN_KEY = "meridian.firstWinCelebrated";

/**
 * First-ever win, once per lifetime across every edition. A dedicated flag
 * (not derived from session/loop totals): sessions reset daily and the
 * loop store only counts GeoDetective.
 */
// Session mirror: when storage is blocked the persisted mark is
// dropped, and without this the first-win line would repeat on
// every win in the session (PT-3).
let firstWinMarkedThisSession = false;

export function hasCelebratedFirstWin(): boolean {
  return firstWinMarkedThisSession || getStorageItem(STORAGE_KEYS.firstWinCelebrated) === "1";
}

export function markFirstWinCelebrated(): void {
  firstWinMarkedThisSession = true;
  setStorageItem(STORAGE_KEYS.firstWinCelebrated, "1");
}
