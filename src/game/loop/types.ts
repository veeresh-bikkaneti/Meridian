// Shared contract for the GeoDetective edition.
//
// Unlimited era (v2): mysteries are dealt from a shuffled deck persisted
// under `meridian.loop.v2` — no UTC-day keying. The daily-era v1 archive
// (`meridian.loop.v1`) is never read, written, or deleted; it sits inert.
import type { Octant } from "../geo.ts";
export type { Octant };
import type { BandRunConfig } from "../age-profile/run-config.ts";

export interface LoopGuess {
  /** Display name as picked, e.g. "Springfield, Illinois, US". */
  name: string;
  /** GeoNames id, e.g. "geonames:1275339". */
  placeId: string;
  /** Haversine distance from the guess to the target, in km. */
  distKm: number;
  /** Bearing from the guess toward the target, snapped to 8 winds. */
  octant: Octant;
  /** Warmer than the previous guess; null for the first guess. */
  warmer: boolean | null;
  /**
   * Guessed place coordinates, for the map's deduction surface (rings).
   * Present on every guess made through the map; absent on pre-map days
   * (the validator tolerates the absence — those days simply draw no ring).
   */
  lon?: number;
  lat?: number;
}

export type LoopStatus = "playing" | "won" | "lost";

/**
 * The guess-progress half of a mystery: the shape `submitGuess` reads and
 * writes. The engine stays day- and deck-agnostic — the screen owns the
 * puzzle identity fields below.
 */
export interface LoopPuzzleProgress {
  guesses: LoopGuess[];
  status: LoopStatus;
  /** Number of clue cards visible: 1..5. */
  cluesRevealed: number;
}

/**
 * Deck id of the built-in deck (the 387 core cases). A puzzle or store
 * with no deck id set belongs to this deck. Pack decks use their pack id
 * ("capitals") as the deck id. The id is a plain string, not a union, so
 * a future pack needs no type change here.
 */
export const LOOP_CORE_DECK_ID = "core";

/** One mystery in the unlimited deck model. */
export interface LoopPuzzleState extends LoopPuzzleProgress {
  /** Clue-file index (public/loop/clues/{index}.json). */
  index: number;
  /**
   * Deck this mystery was dealt from: absent means the core deck, a pack
   * id (e.g. "capitals") means that pack's deck. Persisted so a resumed
   * mystery completes against its own deck (cycle counter, celebration),
   * never against the core deck. Absent on every pre-pack store.
   */
  deckId?: string;
  /** Deck cycle this mystery was dealt from (1-based). */
  cycle: number;
  /** UTC "YYYY-MM-DD" of completion; null while playing. The share text
   * uses this date, so a resumed-then-finished-later mystery shares its
   * completion date, not its deal date. */
  completedAt: string | null;
  /** The streak value before a loss reset it; null unless status is lost.
   * Lets the loss reveal name the ended streak even after a reload. */
  streakEndedAt: number | null;
  /** True when finishing this mystery completed the deck's cycle — i.e.
   * it was the last undealt case of the cycle. The reveal uses it for the
   * one-time "you closed every case" celebration. Exactly one finished
   * puzzle per cycle carries true, so it fires once per cycle. */
  completedCycle: boolean;
  /**
   * Deal-time GeoDetective config snapshot (P0-2): the band's
   * `startingClues` / `guessCap` in effect when this mystery was dealt.
   * Resume reads these instead of the live band's deal, so a mid-mystery
   * band change can never soft-lock the mystery under a smaller cap (an
   * 7-10 mystery at 5 wrong guesses resumed under 10-18 kept its cap of
   * 6 — it still wins or loses on the 6th guess). Optional for backward
   * compatibility: stores dealt before the snapshot fall back to the live
   * band (previous behavior).
   */
  dealStartClues?: number;
  /** Deal-time guess-cap snapshot — see dealStartClues. */
  dealMaxGuesses?: number;
  /**
   * Immutable age-band config snapshot, captured ONCE at deal via
   * getBandConfig on the profile's raw band (null when no profile is
   * set — the unset case carries the default hint policy; follow-up
   * Item A). A mid-mystery band
   * change structurally cannot warp this mystery — the deal-time lengths,
   * hint policy, and tolerance hold. Optional for backward compatibility:
   * mysteries dealt before the snapshot fall back to the live band
   * (previous behavior).
   */
  dealBandConfig?: BandRunConfig;
  /**
   * Hints tapped this mystery. Hints NEVER touch points (scoring is
   * identical across bands); the hint policy enum rides in dealBandConfig.
   */
  hintsUsed?: number;
  /**
   * True when this case was dealt with the pity extra card (FW-09.11):
   * dealStartClues already includes it, and this marker names WHICH
   * starting card is the gift (the last one) so it keeps its dashed
   * brass dress across a reload. Absent on ordinary deals.
   */
  pityExtraClue?: true;
}

/** The shuffled deck: indexes in deal order, head = next to deal. */
export interface LoopDeckState {
  /** Clue-file indexes remaining this cycle, in shuffled deal order. */
  deck: number[];
  /** 1-based cycle number. Increments each time the deck is rebuilt. */
  cycle: number;
  /** Stat: mysteries completed in the current cycle. */
  cycleCompleted: number;
}

/** The whole unlimited-mode blob, persisted as one JSON value. */
export interface LoopUnlimitedStore {
  deck: LoopDeckState;
  /**
   * Pack decks, keyed by pack id ("capitals"). Each pack deals from its
   * own deck so pack play never consumes core progress and core play
   * never consumes pack progress (design §6). Absent on pre-pack stores:
   * absence means no pack deck has been built yet, and the pack deck is
   * created the first time the pack is dealt from.
   */
  packDecks?: Record<string, LoopDeckState>;
  /**
   * The deck the next deal comes from: absent means the core deck, a
   * pack id means that pack's deck. The shelf chips (a later slice) set
   * this; the store only carries it. The open mystery is unaffected by a
   * switch: it resumes and completes against its own deck (see
   * LoopPuzzleState.deckId).
   */
  activeDeckId?: string;
  /**
   * The open mystery. Set when a mystery is dealt; cleared only after
   * "Next mystery" deals the next one. An abandoned in-progress mystery
   * stays here so the screen resumes it instead of popping the deck again.
   */
  current: LoopPuzzleState | null;
  /** Consecutive solves. +1 on win, reset to 0 on loss, nothing else. */
  streak: number;
  /**
   * Best consecutive-solve streak ever recorded under this key. Updated by
   * completePuzzle only (`Math.max(bestStreak, newStreak)`); reset only by a
   * fresh store. Backfilled to 0 on load for v2 blobs written before the
   * field existed (see readLoopStoreV2) — never shown in share text (that
   * display convention is the owner's open decision).
   */
  bestStreak: number;
  /** Lifetime totals for the edition card / case counter. */
  totals: { solved: number; lost: number };
}

/** Unlimited-era storage key. The daily-era `meridian.loop.v1` archive is
 * never read, written, or deleted. */
export const LOOP_STORAGE_KEY_V2 = "meridian.loop.v2";
/**
 * Separate key in the same namespace: whether the GeoDetective was the
 * open screen when the tab closed/reloaded. Lets a mid-game reload reopen
 * the loop screen (whose mystery persists under `meridian.loop.v2`)
 * instead of dropping the player back at the editions menu.
 */
export const LOOP_OPEN_KEY = "meridian.loop.open";
export const LOOP_MAX_GUESSES = 5;

/** Shape of public/loop/clues/{index}.json. NEVER contains the place name or region tags. */
export interface LoopClueFile {
  v: 1;
  placeId: string;
  target: { lon: number; lat: number };
  /** Positional: [geography, climate, history, hook, giveaway]. */
  clues: [string, string, string, string, string];
  source: { label: string; href: string };
}

/** Shape of public/loop/manifest.json. */
export interface LoopManifest {
  v: 1;
  size: number;
  generatedAt: string;
}

/** Entries of public/loop/names.v2.json (lazy-loaded guess index). */
export interface LoopNameEntry {
  /** Normalized name: lowercase, NFD diacritics stripped, punctuation removed. */
  n: string;
  /** GeoNames id — or `tap:<lon>,<lat>` for a synthetic unlabeled-tap entry. */
  id: string;
  lon: number;
  lat: number;
  /** "State, Country" display string for disambiguation. */
  r: string;
  /** Population, for ranking suggestions. */
  p: number;
}
