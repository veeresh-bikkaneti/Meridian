import { Fragment, Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useAutoAnimate } from "@/hooks/use-auto-animate";
import { formatLength, loopGradeBand } from "@/game/units";
// Split imports are deliberate (TD-06.17b): the unit reader lives in
// territory.ts (this screen's own lazy chunk), while the load is started
// through the starter so first-load code never statically imports it.
import { unitForLoopTarget } from "@/game/territory";
import { preloadTerritory } from "@/game/territory-preload";
import { nameTier } from "@/game/place-name";
import { PlaceNameText } from "@/components/ui/place-name";
import { FlagImg } from "@/components/ui/flag-img";
import { flagEntry } from "@/lib/flag-registry";
import { isEnabled } from "@/lib/flags";
import { claimUpdateBlock } from "@/lib/update-gate";
import { numberWord } from "@/lib/number-words";
import { buildDetectiveHostProps, type PitySpeechRequest } from "./detective/detective-host-props";
import {
  acceptPityOffer,
  consumePityForDeal,
  declinePityOffer,
  initialPityClues,
  pityStartingClues,
  recordPityOutcome,
  PITY_OFFER_FIXED_ID,
  PITY_OPEN_FIXED_ID,
  type PityClueState,
} from "./pity-clues";
import { PityOfferCard, PityOpenCard } from "./PityClues";
import { GradeChip } from "@/components/ui/grade-chip";
import { ScrollCue, useMoreBelow } from "@/components/ui/scroll-cue";
import { BRAND } from "@/game/brand";
import { shareLoopText } from "@/game/share";
import { withShareLink } from "@/game/share-action";
import { isNewBuildDeployed, staleRefreshRecentlyUsed } from "@/game/build-staleness";
import { getRaw } from "../../platform/transport/browser-transport.ts";
import { writeSessionItem } from "../../platform/storage/browser-storage.ts";
import { STORAGE_KEYS } from "../../platform/storage/keys.ts";
import { calendarDate } from "@/game/daily";
import { Button } from "@/components/ui/button";
import { EndOfFlowHome } from "@/components/ui/end-of-flow-home";
import { PageShell } from "@/components/ui/page-shell";
import { MAP_GAMES_HASH, SectionBackLink } from "@/components/ui/section-back-link";
import { ErrorScreen } from "@/components/ui/error-screen";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { ShareButton } from "@/components/ui/share-button";
import { GuessInput } from "./guess-input";
import { nextWatchdogCount, shouldArmClueWatchdog } from "./clue-watchdog";
import { LoopSessionSummaryPanel } from "./LoopSessionSummary.tsx";
import { displayLoopName, fetchLoopIndex, isDuplicateGuess, unlabeledSpotEntry } from "./evaluate";
import { LoopMap, ringAnnouncement, type LoopMapHandle } from "../../components/ui/LoopMap";
import { farRingWords } from "./rings";
import { LoopMapBoundary, LoopMapOffLine } from "../../components/ui/loop-map-boundary";
import { ClueCard, Rise } from "@/components/ui/clue-card";
import {
  playConfirmGuess,
  playDeal,
  playLose,
  playRingReveal,
  playWin,
} from "@/game/audio/sfx";
import {
  celebrationSpec,
  deckCompleteCelebrationSpec,
  hasCelebratedFirstWin,
  markFirstWinCelebrated,
  type CelebrationSpec,
} from "@/components/ui/celebration-copy";
import {
  activeDeckIdOf,
  buildTierBandedDeck,
  clampDeckToPoolSize,
  clampPackDeckToIndexes,
  completePuzzle,
  dealFromDeck,
  dealPuzzleIndex,
  deckIdOfPuzzle,
  endSession,
  ensurePackDeck,
  freshLoopPuzzleState,
  getDeckState,
  loadLoopStore,
  loopSessionSummary,
  returnIndexToDeckHead,
  returnPuzzleIndexToDeck,
  setActiveDeck,
  writeLoopStoreV2,
  type LoopEndFate,
  type LoopSessionSummary,
} from "./store";
import {
  isLoopPackManifest,
  isLoopPackMeta,
  loopMetaEntryFor,
  packBriefingText,
  packManifestCases,
  type LoopPackManifest,
  type LoopPackMeta,
} from "./packs";
import { buildLoopGuess, submitGuess, OCTANT_ARROWS } from "./engine";
import { geodetectiveConfig, getBandConfig, canUseHint, resolveBand, type AgeBandId, type BandRunConfig, type GeoDetectiveConfig } from "@/game/age-profile";

type LegacySnapshotBand = Exclude<BandRunConfig["band"], AgeBandId>;

/**
 * A persisted run-config snapshot (meridian.loop.v2) may still carry a
 * pre-age-groups id. Map it to the current group wherever an AgeGroup is
 * needed; the snapshot itself is never rewritten or rejected.
 */
function normalizeSnapshotBand(b: AgeBandId | LegacySnapshotBand): AgeBandId {
  if (b === "5-7" || b === "8-10") return "7-10";
  if (b === "11-13") return "10-18";
  return b;
}

import { HintPanel } from "@/components/ui/hint-panel";
import { PackShelf } from "@/components/ui/pack-shelf";
import { CORE_DECK_ID as SHELF_CORE_DECK_ID, deckLabelForId, toShelfDeckId } from "@/components/ui/pack-shelf-data";
import { directionalHint } from "@/components/ui/hint-logic";
import { awardCleanRoundBadge, type PassportBadge } from "@/game/passport/badges";
import {
  LOOP_CORE_DECK_ID,
  type LoopClueFile,
  type LoopGuess,
  type LoopManifest,
  type LoopNameEntry,
  type LoopPuzzleState,
  type LoopStatus,
  type LoopUnlimitedStore,
} from "./types";

/**
 * The GeoDetective edition screen, unlimited era. Mounts OUTSIDE the
 * endless-run state machine: it deals mysteries from a shuffled deck
 * persisted under `meridian.loop.v2`, restores the open mystery from the
 * store, and persists every guess there. It never reads or writes
 * `meridian.run` / `meridian.drop`, and it never touches the daily-era
 * `meridian.loop.v1` archive.
 */

const CLUE_TIERS = ["Geography", "Climate", "History", "The Hook", "Giveaway"] as const;

/** Tier-4 "The Hook" index in CLUE_TIERS / the positional clues array. */
const HOOK_TIER_INDEX = 3;

// The Storyteller mascot stays out of the initial bundle (lazy chunk).
const StorytellerNarration = lazy(() => import("@/components/ui/storyteller"));

// Holmes & Watson (U5): same lazy-chunk discipline — and the host is
// only ever mounted behind the detectivePair flag (default off), so a
// flag-off session never even fetches the chunk.
const DetectiveHost = lazy(() => import("./detective/DetectiveHost"));

/** Clues-one-at-a-time watchdog: if the pair has not presented the
 * next starting clue within this long, show every dealt card anyway
 * (a clue read + Holmes's ack runs well under it). */
const CLUE_PRESENT_WATCHDOG_MS = 30_000;
/** Puzzles whose hook narration already played this session (auto once per puzzle). */
const hookNarratedPuzzles = new Set<string>();
/** Pity-clue session state (FW-09.11): module scope = one page
 * session, so leaving and re-entering GeoDetective neither re-nags a
 * declined offer nor drops an accepted extra card. Never persisted:
 * a reload starts the count fresh. */
let pitySession: PityClueState = initialPityClues;
/**
 * Fail-safe deal when the band has no GeoDetective config (the loop is
 * locked for the band — reachable via a mid-run band change to a group
 * that locks it): the EASIEST unlocked deal (7-10), never the hardest.
 * Dealing the near-blind 10-18 config to the youngest group was a real bug.
 */
const SAFE_DEAL_FALLBACK: GeoDetectiveConfig = geodetectiveConfig("7-10") ?? {
  startingClues: 3,
  cluePerWrongGuess: 1 as const,
  maxClues: 5 as const,
  guessCap: 6,
};

/**
 * Deal-time config persisted on the open mystery (P0-2): survives
 * remount/resume, so a mid-mystery band change can never soft-lock the
 * mystery under a smaller cap (a 7-10 mystery at 5 wrong guesses resumed
 * under 10-18 keeps its cap of 6 — the 6th guess still wins or loses it).
 * Null for pre-snapshot stores — the caller falls back to the live band.
 */
function persistedDealConfig(puzzle: LoopPuzzleState | null): GeoDetectiveConfig | null {
  if (
    !puzzle ||
    puzzle.dealStartClues === undefined ||
    puzzle.dealMaxGuesses === undefined
  ) {
    return null;
  }
  return {
    startingClues: puzzle.dealStartClues,
    cluePerWrongGuess: 1 as const,
    maxClues: 5 as const,
    guessCap: puzzle.dealMaxGuesses,
  };
}

function assetBase(): string {
  const base = import.meta.env.BASE_URL ?? "/";
  return base.endsWith("/") ? base : `${base}/`;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof matchMedia !== "undefined" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (typeof matchMedia === "undefined") return;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function isLoopManifest(value: unknown): value is LoopManifest {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  return m.v === 1 && Number.isInteger(m.size) && (m.size as number) > 0;
}

function isLoopClueFile(value: unknown): value is LoopClueFile {
  if (!value || typeof value !== "object") return false;
  const c = value as Record<string, unknown>;
  const target = c.target as Record<string, unknown> | undefined;
  const source = c.source as Record<string, unknown> | undefined;
  return (
    c.v === 1 &&
    typeof c.placeId === "string" &&
    c.placeId.length > 0 &&
    !!target &&
    typeof target.lon === "number" &&
    Number.isFinite(target.lon) &&
    typeof target.lat === "number" &&
    Number.isFinite(target.lat) &&
    Array.isArray(c.clues) &&
    c.clues.length === 5 &&
    (c.clues as unknown[]).every((clue) => typeof clue === "string" && clue.length > 0) &&
    !!source &&
    typeof source.label === "string" &&
    source.label.length > 0 &&
    typeof source.href === "string" &&
    // F1: scheme allowlist — the href renders into an <a>, so only
    // https: survives validation (latent stored-XSS sink otherwise).
    /^https:\/\//.test(source.href)
  );
}

async function fetchJson<T>(url: string, isValid: (value: unknown) => value is T): Promise<T> {
  // The transport port has no cache field. The old call passed
  // cache: "no-store"; this uses the port as-is.
  const res = await getRaw(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const parsed: unknown = await res.json;
  if (!isValid(parsed)) throw new Error(`invalid shape for ${url}`);
  return parsed;
}

/** Pinned puzzle index when a harness names one; otherwise null. */
function seamPuzzleIndex(poolSize: number): number | null {
  if (typeof location === "undefined") return null;
  const index =
    (globalThis as { mh?: { loopPuzzle?: (s: string) => number | null } }).mh?.loopPuzzle?.(
      location.search,
    ) ?? null;
  return index !== null && index < poolSize ? index : null;
}

type LoadState =
  | { phase: "loading"; message: string }
  | { phase: "ready"; clue: LoopClueFile; index: number }
  // `offline` selects the offline-uncached notice variant (UX-finalized copy)
  // when the fetch failed while the device had no connectivity. The stale
  // build path takes precedence in the render — it is unchanged.
  | { phase: "error"; message: string; staleBuild: boolean; offline: boolean };

/** The case-file number of the mystery currently on the desk. */
export function caseNumber(store: LoopUnlimitedStore): number {
  return store.totals.solved + store.totals.lost + 1;
}

/**
 * Deal one case from the store's active deck. A core deal keeps the
 * shipped path (dealPuzzleIndex over the core pool). A pack deal pops
 * the pack deck and rebuilds it in tier bands when its cycle runs out.
 * The caller resolves the pack manifest first; when it is missing (the
 * pack failed to load) or the pack deck was never built, the deal falls
 * back to the core deck so play is never blocked.
 */
function dealActiveDeck(
  store: LoopUnlimitedStore,
  corePoolSize: number,
  pack: LoopPackManifest | null,
): { store: LoopUnlimitedStore; index: number; cycle: number; deckId: string } {
  if (pack && activeDeckIdOf(store) === pack.packId) {
    const deck = getDeckState(store, pack.packId);
    if (deck) {
      const dealt = dealFromDeck(store, pack.packId, () =>
        buildTierBandedDeck(packManifestCases(pack)),
      );
      return {
        store: dealt.store,
        index: dealt.index,
        cycle: getDeckState(dealt.store, pack.packId)?.cycle ?? deck.cycle,
        deckId: pack.packId,
      };
    }
  }
  const dealt = dealPuzzleIndex(store.deck, corePoolSize);
  return {
    store: { ...store, deck: dealt.deck },
    index: dealt.index,
    cycle: dealt.deck.cycle,
    deckId: LOOP_CORE_DECK_ID,
  };
}

/**
 * The plain notice shown for a case that was dealt as a FALLBACK
 * (#336): the player picked a pack, the pack could not be resolved at
 * deal time, and the deal came from the core deck instead (the §0
 * fallback in docs/story-packs.md — the fallback stays, the silence
 * goes). The pick is untouched, so the next deal tries the pack
 * again, and the notice says exactly that.
 */
function deckFallbackNoticeText(pickedDeckId: string): string {
  const packLabel = deckLabelForId(pickedDeckId);
  return `${packLabel} couldn’t load just now — this case is from ${deckLabelForId(LOOP_CORE_DECK_ID)} instead. Your next case will try ${packLabel} again.`;
}

/**
 * The one plain sentence that names where the OPEN case came from
 * (#336, owner wording cure 2026-11-04). The owner found the first
 * version confusing: a "Deck: X" header label, the shelf's next-case
 * line, and the fallback notice could all speak at once and seem to
 * disagree. So now there is exactly one sentence, in one place: a
 * healthy case gets this line, and a fallback case gets the fallback
 * notice (deckFallbackNoticeText) in the same spot instead — never
 * both. The deck comes from the case itself (deckIdOfPuzzle), never
 * from the player's pick, which steers the NEXT deal.
 */
function caseSourceText(openCaseDeckId: string): string {
  if (openCaseDeckId === LOOP_CORE_DECK_ID)
    return `This case is from ${deckLabelForId(LOOP_CORE_DECK_ID)}.`;
  return `This case is from your ${deckLabelForId(openCaseDeckId)} deck.`;
}

/**
 * Did this deal fall back? A pack was picked (the store's active deck
 * is not the core deck) but the dealt case came from the core deck.
 * Keyed on the dealt result, so it fires exactly when resolution
 * returned no pack — at either deal site.
 */
function dealFellBack(store: LoopUnlimitedStore, dealtDeckId: string): boolean {
  return activeDeckIdOf(store) !== LOOP_CORE_DECK_ID && dealtDeckId === LOOP_CORE_DECK_ID;
}

/** §7e rollback for either deck: the failed index returns to its own deck's head. */
function rollbackDeal(
  store: LoopUnlimitedStore,
  deckId: string,
  index: number,
): LoopUnlimitedStore {
  if (deckId === LOOP_CORE_DECK_ID) {
    return { ...store, deck: returnIndexToDeckHead(store.deck, index) };
  }
  return returnPuzzleIndexToDeck(store, deckId, index);
}

export function LoopScreen({
  onLeave,
  onDone,
  onCelebrate,
}: {
  onLeave: () => void;
  /** End-of-flow Done (summary): returns to the opening screen —
   *  the Map Games shelf for a shelf-opened session. Header Home
   *  stays onLeave and goes straight Home. */
  onDone: () => void;
  /**
   * Celebration overlay trigger (owned by GameApp): the 387-cycle
   * Legendary overlay and the first-ever-win Parade overlay.
   */
  onCelebrate: (spec: CelebrationSpec) => void;
}) {
  const reduced = usePrefersReducedMotion();
  // F2b: this screen's distances read the mystery target's territory
  // (unitForLoopTarget) and map taps are named via resolvePin — both read
  // the lazy countries-50m data (territory.ts), which fails closed until
  // loaded. Start the load on mount and re-render when it lands so a
  // USA mystery never stays on the km default. (The state bump is the
  // re-render trigger; the value itself is unused.)
  const [, setTerritoryTick] = useState(0);
  useEffect(() => {
    let live = true;
    void preloadTerritory().then(() => {
      if (live) setTerritoryTick((tick) => tick + 1);
    });
    return () => {
      live = false;
    };
  }, []);
  // Arrival focus (PR #203 panel): this screen mounts behind the lazy
  // boundary, announced by the session loading fallback — land keyboard
  // and screen-reader focus on the heading when it arrives so focus is
  // never stranded on the fallback or the card that opened the screen.
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  useEffect(() => {
    // typeof guard: non-DOM renderers (react-test-renderer) hand back
    // ref objects without a focus method.
    const el = headingRef.current;
    if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
  }, []);
  const [store, setStore] = useState<LoopUnlimitedStore | null>(null);
  // Ref mirror so event handlers always see the latest store without
  // stale closures (the deal/complete paths must be race-free).
  const storeRef = useRef<LoopUnlimitedStore | null>(null);
  const commitStore = (next: LoopUnlimitedStore) => {
    storeRef.current = next;
    setStore(next);
    writeLoopStoreV2(next);
  };

  // End game (owner ruling, 2026-11-07): the header button opens a
  // choice dialog; picking a fate runs endSession and swaps the case
  // surface for the session summary. The summary is a transient
  // screen state (nothing extra is persisted): a reload on it
  // reopens the loop, which resumes (pause) or deals fresh
  // (outright). The opener ref returns focus on a no-change close,
  // the ResetHistory alertdialog pattern.
  const [endChoiceOpen, setEndChoiceOpen] = useState(false);
  const [endedSummary, setEndedSummary] = useState<{
    summary: LoopSessionSummary;
    fate: LoopEndFate | "none";
  } | null>(null);
  const endGameOpenerRef = useRef<HTMLButtonElement | null>(null);
  const endGameDialogRef = useRef<HTMLDivElement | null>(null);

  // Focus moves into the dialog when it opens — this is also what
  // lets the dialog's Esc handler fire.
  useEffect(() => {
    if (endChoiceOpen) endGameDialogRef.current?.focus({ preventScroll: true });
  }, [endChoiceOpen]);

  // Document-level Escape for the end-game dialog (panel round 1,
  // keyboard modality): focus may sit outside the dialog div — where
  // the div's own onKeyDown never fires — so while the choice is open
  // Escape is also heard on the document and closes with no change.
  useEffect(() => {
    if (!endChoiceOpen) return;
    const onDocumentKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEndChoice();
    };
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endChoiceOpen]);

  const closeEndChoice = () => {
    setEndChoiceOpen(false);
    const opener = endGameOpenerRef.current;
    if (opener && document.contains(opener)) {
      // The dialog unmounts on the next paint — return focus after
      // that, without scrolling the page.
      requestAnimationFrame(() => {
        if (document.contains(opener)) opener.focus({ preventScroll: true });
      });
    }
  };

  const finishEndGame = (fate: LoopEndFate, recorded: LoopEndFate | "none") => {
    const s = storeRef.current;
    if (!s) return;
    const next = endSession(s, fate);
    commitStore(next);
    setEndedSummary({ summary: loopSessionSummary(next), fate: recorded });
    setEndChoiceOpen(false);
  };

  // Pack shelf pick: the loop store is this edition's one selection
  // store, and this screen owns its live copy, so a pick is a store
  // commit (setActiveDeck), never a side write the next commit would
  // overwrite. The open mystery is untouched: it completes against
  // the deck it was dealt from; the pick steers the next deal.
  const onPickDeck = (shelfDeckId: string) => {
    // Keyboard modality (panel round 1): while the end-game choice is
    // open the store must not change under the dialog — pointer users
    // are blocked by the overlay; this closes the keyboard path.
    if (endChoiceOpen) return;
    const s = storeRef.current;
    if (!s) return;
    // A fresh pick supersedes any fallback notice from the last deal:
    // the notice described that deal, not the player's new pick. (When
    // the tap also starts the next case, the deal that follows sets a
    // fresh notice if it falls back again.)
    setDeckFallbackNotice(null);
    commitStore(setActiveDeck(s, shelfDeckId === SHELF_CORE_DECK_ID ? undefined : shelfDeckId));
  };

  const [load, setLoad] = useState<LoadState>({
    phase: "loading",
    message: "Loading this mystery…",
  });
  const [reloadKey, setReloadKey] = useState(0);
  // Offline signal (Designer rec 2a): navigator.onLine + online/offline
  // listeners. Mirrored in a ref so the catch-time trigger below always
  // reads the connectivity at the moment the fetch failed, never a stale
  // render-closure value. (Same ref-mirror pattern as storeRef.)
  const online = useOnlineStatus();
  const onlineRef = useRef(online);
  useEffect(() => {
    onlineRef.current = online;
  }, [online]);
  // Friendly, screen-reader-announced feedback for rejected picks
  // (duplicates). Never consumes a guess.
  const [pickNotice, setPickNotice] = useState<string | null>(null);
  // Screen-reader announcement when a reveal lands (the Next-mystery
  // button must not be a sighted-only affordance).
  const [revealAnnouncement, setRevealAnnouncement] = useState<string | null>(null);
  // Just-earned Clean Round badge for the reveal celebration (#113 BLOCK 2:
  // the badge needs a visible surface). Set only on the winning guess that
  // earns it; cleared when the next mystery deals.
  const [cleanRoundBadge, setCleanRoundBadge] = useState<PassportBadge | null>(null);
  // Deck fallback notice (#336): set only when a deal actually fell
  // back — a pack was picked but the case came from the core deck.
  // It belongs to that case: it stays up while the case plays and on
  // its reveal, and it is cleared by the next deal and by a deck
  // pick. Resumed/revealed cases and healthy deals never set it.
  const [deckFallbackNotice, setDeckFallbackNotice] = useState<string | null>(null);
  // Owner bug 2026-12-18: entering GeoDetective resumed an open case
  // silently — rings/pins from a guess made in an earlier session sat
  // on the map before the player had started, reading as a stale
  // overlay on a fresh case. A resumed case with guesses on it says
  // so in the case-source slot; fresh deals and next cases never do.
  // Flag only: the banner count derives from current.guesses.length
  // at render, so another guess never leaves a stale count behind.
  const [resumedCase, setResumedCase] = useState(false);
  // "Next mystery" idempotence: the button deals once and unmounts with
  // the reveal; a second tap during the deal is a no-op.
  const dealingRef = useRef(false);
  // Pity clues (FW-09.11): the session state above, mirrored into
  // React state for rendering; every write goes through setPity so the
  // module copy (read by the async deal paths) never goes stale.
  const [pity, setPityState] = useState<PityClueState>(pitySession);
  const setPity = (next: PityClueState) => {
    pitySession = next;
    setPityState(next);
  };
  const [pitySpeech, setPitySpeech] = useState<PitySpeechRequest | null>(null);
  const pitySpeechNonceRef = useRef(0);
  const speakPity = (line: "offer" | "open", gesture: boolean) => {
    pitySpeechNonceRef.current += 1;
    setPitySpeech({
      id: line === "offer" ? PITY_OFFER_FIXED_ID : PITY_OPEN_FIXED_ID,
      nonce: pitySpeechNonceRef.current,
      gesture,
    });
  };

  // The deal-time config for the open mystery. Captured once per deal and
  // preserved for the whole mystery — a mid-run band change never re-tunes
  // an in-progress deal (no rug-pull). Null until the first deal this
  // session: on remount/resume the STORE's persisted snapshot wins instead
  // (P0-2 — the in-memory capture alone did not survive a remount), and the
  // live band is only the last-resort fallback for pre-snapshot stores.
  const [dealConfig, setDealConfig] = useState<GeoDetectiveConfig | null>(null);
  // Deal-time band snapshot for the hint policy (follow-up Item B).
  // Captured alongside the deal config so a mid-mystery band change never
  // swaps the hint surface mid-deal. Note: GeoDetective is available to every
  // group (bands.ts); the hint policy is 7-10 "free", 10-18 "one-per-round",
  // 18+ ("none", no button) — the policy table decides, not the loop.
  const [dealBand, setDealBand] = useState<AgeBandId | null>(null);
  const captureDealConfig = (pityExtra = false): GeoDetectiveConfig => {
    const band = geodetectiveConfig(resolveBand()) ?? SAFE_DEAL_FALLBACK;
    // Pity extra card (FW-09.11): the deal opens one more of the
    // case's own ladder cards. Guess cap is untouched.
    const config = pityExtra
      ? { ...band, startingClues: pityStartingClues(band.startingClues, true, band.maxClues) }
      : band;
    setDealConfig(config);
    setDealBand(resolveBand());
    return config;
  };
  const activeDealConfig =
    dealConfig ??
    persistedDealConfig(store?.current ?? null) ??
    geodetectiveConfig(resolveBand()) ??
    SAFE_DEAL_FALLBACK;

  // Resolve the pack manifest for the store's active deck, fresh at each
  // deal: the first resolution builds the pack deck, and every resolution
  // clamps the deck to the manifest's current indexes. A pack that fails
  // to load (stale build, offline) never blocks play: the deal falls back
  // to the core deck, and the stored active deck is left as the player
  // set it, so the next mount tries the pack again.
  const resolveActivePack = async (
    store: LoopUnlimitedStore,
    base: string,
  ): Promise<{ store: LoopUnlimitedStore; pack: LoopPackManifest | null }> => {
    const wanted = store.activeDeckId;
    if (!wanted || wanted === LOOP_CORE_DECK_ID) return { store, pack: null };
    try {
      const manifest = await fetchJson(
        `${base}packs/${wanted}/manifest.json`,
        isLoopPackManifest,
      );
      if (manifest.packId !== wanted) {
        throw new Error(`pack manifest id mismatch for ${wanted}`);
      }
      let next = ensurePackDeck(store, manifest.packId, packManifestCases(manifest));
      next = clampPackDeckToIndexes(next, manifest.packId, new Set(manifest.loopIndexes));
      return { store: next, pack: manifest };
    } catch {
      return { store, pack: null };
    }
  };

  // Mount / retry: fetch the manifest, resolve the store (resume, seam,
  // finished-but-unacknowledged reveal, or fresh deck deal), then fetch
  // the clue file. A 404 on a freshly dealt index rolls the pop back so
  // the deck stays exactly-once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoad({ phase: "loading", message: "Loading this mystery…" });
      const base = assetBase();
      let manifest: LoopManifest;
      try {
        manifest = await fetchJson(`${base}loop/manifest.json`, isLoopManifest);
      } catch (err: unknown) {
        if (!cancelled) setLoad(await toErrorState(err, !onlineRef.current));
        return;
      }
      let next = storeRef.current
        ? clampDeckToPoolSize(storeRef.current, manifest.size)
        : loadLoopStore(manifest.size);
      const resolved = await resolveActivePack(next, base);
      if (cancelled) return;
      next = resolved.store;
      const pack = resolved.pack;
      const seam = seamPuzzleIndex(manifest.size);
      let dealIndex: number;
      let popped = false;
      let poppedDeckId = LOOP_CORE_DECK_ID;
      // #336: the fallback notice for a FRESH deal on this mount, if it
      // falls back. Resume/reveal/seam paths never deal, so they leave
      // the notice alone (it starts null and those cases get none).
      let dealNotice: string | null = null;
      if (next.current && next.current.status === "playing") {
        if (!cancelled) setResumedCase(next.current.guesses.length > 0);
        // Resume first: neither the seam nor a fresh deal ever clobbers an
        // in-progress mystery (the seam param survives reloads in the URL —
        // re-pinning here would wipe the player's guesses).
        dealIndex = next.current.index;
      } else if (next.current) {
        // Finished but unacknowledged (reload on the reveal): re-render the
        // reveal, do NOT deal a fresh mystery.
        dealIndex = next.current.index;
      } else if (seam !== null) {
        // Pinned path: deal the pinned puzzle directly — the deck is untouched.
        // Only applies when no mystery is open.
        dealIndex = seam;
        const pityDeal = consumePityForDeal(pitySession);
        setPity(pityDeal.state);
        const seamConfig = captureDealConfig(pityDeal.extra);
        next = { ...next, current: freshLoopPuzzleState(seam, next.deck.cycle, seamConfig.startingClues, seamConfig.guessCap, undefined, pityDeal.extra) };
      } else {
        const dealt = dealActiveDeck(next, manifest.size, pack);
        dealIndex = dealt.index;
        popped = true;
        poppedDeckId = dealt.deckId;
        dealNotice = dealFellBack(next, dealt.deckId)
          ? deckFallbackNoticeText(activeDeckIdOf(next))
          : null;
        const pityDeal = consumePityForDeal(pitySession);
        setPity(pityDeal.state);
        const dealtConfig = captureDealConfig(pityDeal.extra);
        next = {
          ...dealt.store,
          current: freshLoopPuzzleState(dealIndex, dealt.cycle, dealtConfig.startingClues, dealtConfig.guessCap, dealt.deckId, pityDeal.extra),
        };
      }
      if (cancelled) return;
      commitStore(next);
      try {
        const clue = await fetchJson(
          `${base}loop/clues/${dealIndex}.json`,
          isLoopClueFile,
        );
        if (!cancelled) {
          // The fresh deal is the open case now: its fallback notice
          // (or none) replaces any previous case's.
          if (popped) setDeckFallbackNotice(dealNotice);
          setLoad({ phase: "ready", clue, index: dealIndex });
        }
      } catch (err: unknown) {
        if (cancelled) return;
        if (popped) {
          // §7e: the deal failed — put the index back on the head of the
          // deck it came from so that deck stays exactly-once. Retry
          // re-attempts the same index.
          const rolled = clampDeckToPoolSize(
            { ...rollbackDeal(next, poppedDeckId, dealIndex), current: null },
            manifest.size,
          );
          commitStore(rolled);
          // The deal was rolled back — no case opened, no notice.
          setDeckFallbackNotice(null);
        }
        setLoad(await toErrorState(err, !onlineRef.current));
      }
    })()
      // Safety net (mirrors onNextMystery): every await inside is guarded,
      // so this is unreachable in practice — but an unexpected throw must
      // never leave the screen stuck on the loading shimmer.
      .catch(async (err: unknown) => {
        if (!cancelled) setLoad(await toErrorState(err, !onlineRef.current));
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  const refreshForNewBuild = () => {
    try {
      // F6: a timestamp, not "1" — readers honour the mark only
      // inside the freshness window (staleRefreshRecentlyUsed).
      writeSessionItem(STORAGE_KEYS.staleRefresh, Date.now());
    } catch {
      // Storage unavailable — reload anyway; the prompt simply reappears.
    }
    location.reload();
  };

  const onPick = (entry: LoopNameEntry) => {
    // Keyboard modality (panel round 1): while the end-game choice is
    // open, a guess must not land under the dialog that describes the
    // case — the dialog reads live `current`, so the store stays frozen.
    if (endChoiceOpen) return;
    const s = storeRef.current;
    const current = s?.current;
    // The loaded clue must belong to the open mystery — a stale pick
    // against a mismatched deal is never submitted.
    if (load.phase !== "ready" || !s || !current || current.status !== "playing") return;
    if (load.index !== current.index) return;
    // Core F-3: a map-tap entry (id "tap:…") was named synchronously by
    // LoopMap at tap time via unlabeledSpotEntry — if the territory data
    // had not loaded yet, that name is the fail-closed "open water" and
    // would persist into the submitted guess (and its duplicate notice).
    // Re-resolve tap entries HERE, at pick time, from the now-loaded
    // state; the re-call rebuilds the same id from the same coordinates,
    // so the duplicate check below keys identically. Index entries
    // (typeahead / camera jump) carry real names and pass through
    // untouched.
    const picked = entry.id.startsWith("tap:")
      ? unlabeledSpotEntry(entry.lon, entry.lat)
      : entry;
    if (isDuplicateGuess(picked.id, current.guesses)) {
      // A repeated pick is never a wasted guess: say so, announce it,
      // and leave the store untouched.
      setPickNotice(`You already guessed ${displayLoopName(picked)} — try another place.`);
      return;
    }
    setPickNotice(null);
    // SFX audio spec §2.1: the confirm blip fires once the duplicate check
    // passes — duplicates get no sound (they already get a text notice).
    playConfirmGuess();
    const prev = current.guesses[current.guesses.length - 1] ?? null;
    const progressed: LoopPuzzleState = {
      ...current,
      ...submitGuess(
        current,
        buildLoopGuess(
          {
            name: displayLoopName(picked),
            placeId: picked.id,
            lon: picked.lon,
            lat: picked.lat,
          },
          load.clue.target,
          prev,
        ),
        load.clue.placeId,
        {
          startClues: activeDealConfig.startingClues,
          maxGuesses: activeDealConfig.guessCap,
        },
      ),
    };
    if (progressed.status === "playing") {
      commitStore({ ...s, current: progressed });
    } else {
      // Completion: streak, totals, cycle counter, and the share date move
      // in one synchronous handler — exactly once per mystery.
      // SFX audio spec §2.3/§2.4: the win arpeggio / lose sting fire on the
      // reveal (reload-restoring an unacknowledged reveal re-renders from the
      // store and never passes through here — no sound on restore).
      if (progressed.status === "won") playWin();
      else playLose();
      const completedStore = completePuzzle(s, progressed, calendarDate("UTC", new Date()));
      commitStore(completedStore);
      // Pity clues (FW-09.11): count consecutive losses host-side,
      // exactly once per finished case (this handler). A win resets.
      setPity(recordPityOutcome(pitySession, progressed.status === "won" ? "won" : "lost"));
      // Clean Round badge (age-profile B4): 11–13 no-hint WINS only.
      // Cosmetic Passport badge — never points, never scoring.
      // #113 BLOCK 1: the band comes from the immutable deal-time snapshot
      // (dealBandConfig.band), NEVER the live resolveBand() — a mid-mystery
      // band change cannot mis-award in either direction. Missing snapshot
      // fails closed (no award).
      // #113 BLOCK 2: only wins earn it — the award copy celebrates figuring
      // it out, which mismatches a failed round.
      const earnedBadge = awardCleanRoundBadge({
        band: progressed.dealBandConfig?.band ? normalizeSnapshotBand(progressed.dealBandConfig.band) : undefined,
        hintsUsed: progressed.hintsUsed ?? 0,
        loopId: "geodetective",
        won: progressed.status === "won",
      });
      if (earnedBadge) setCleanRoundBadge(earnedBadge);
      // Celebration (spec §3): the last undealt case of the cycle resolves
      // here — win or lose. A completed cycle fires the grand fanfare +
      // Legendary overlay exactly once (the silent reshuffle into the next
      // cycle never passes through here; reload-restores re-render from
      // the store and never pass through here either). Legendary outranks
      // Parade: a first win landing on the final case gets the Legendary
      // overlay, but the first-win flag is still marked so it never fires
      // later. Otherwise a first-ever win gets the Parade overlay — the
      // mystery-solved variant plays nothing more (playWin already fired
      // above), so it never doubles.
      const cycleDone = completedStore.current?.completedCycle === true;
      if (cycleDone) {
        markFirstWinCelebrated();
        // Deck-aware: a pack cycle celebrates the pack (its own count
        // and copy); the core cycle keeps the shipped core copy.
        onCelebrate(deckCompleteCelebrationSpec(deckIdOfPuzzle(progressed)));
      } else if (progressed.status === "won" && !hasCelebratedFirstWin()) {
        markFirstWinCelebrated();
        onCelebrate(celebrationSpec("mystery-solved", "first-win"));
      }
      setRevealAnnouncement("Reveal loaded. Next mystery button available.");
    }
  };

  /** The core retention hook: instant deal from the deck, no waiting room. */
  const onNextMystery = () => {
    // Keyboard modality (panel round 1): no deal while the end-game
    // choice dialog is open (see onPick).
    if (endChoiceOpen) return;
    if (dealingRef.current) return;
    const s = storeRef.current;
    if (!s?.current || s.current.status === "playing") return;
    dealingRef.current = true;
    setRevealAnnouncement(null);
    setPickNotice(null);
    setCleanRoundBadge(null);
    setLoad({ phase: "loading", message: "A new mystery is on your desk…" });
    (async () => {
      const base = assetBase();
      let manifest: LoopManifest;
      try {
        manifest = await fetchJson(`${base}loop/manifest.json`, isLoopManifest);
      } catch (err: unknown) {
        setLoad(await toErrorState(err, !onlineRef.current));
        return;
      }
      // Prefer the in-memory store when the screen already holds one
      // (blocked-storage sessions live entirely in memory — re-reading
      // from storage would reset the session).
      let next = storeRef.current
        ? clampDeckToPoolSize(storeRef.current, manifest.size)
        : loadLoopStore(manifest.size);
      const resolved = await resolveActivePack(next, base);
      next = resolved.store;
      const dealt = dealActiveDeck(next, manifest.size, resolved.pack);
      // #336: a fallback on this deal gets its notice; a healthy deal
      // (or a core pick) clears any previous case's notice.
      const dealNotice = dealFellBack(next, dealt.deckId)
        ? deckFallbackNoticeText(activeDeckIdOf(next))
        : null;
      const pityBeforeDeal = pitySession;
      const pityDeal = consumePityForDeal(pitySession);
      setPity(pityDeal.state);
      const dealtConfig = captureDealConfig(pityDeal.extra);
      next = {
        ...dealt.store,
        current: freshLoopPuzzleState(dealt.index, dealt.cycle, dealtConfig.startingClues, dealtConfig.guessCap, dealt.deckId, pityDeal.extra),
      };
      commitStore(next);
      try {
        const clue = await fetchJson(
          `${base}loop/clues/${dealt.index}.json`,
          isLoopClueFile,
        );
        setDeckFallbackNotice(dealNotice);
        setResumedCase(false);
        setLoad({ phase: "ready", clue, index: dealt.index });
        // SFX audio spec §2.5: the "case file snapped open" fires when the
        // next mystery deals — only on this explicit user tap, and only on
        // a successful deal. A failed deal stays silent; the mount path
        // (fresh deal AND reload-restore of an unacknowledged reveal) never
        // fires it.
        playDeal();
      } catch (err: unknown) {
        // The deal rolled back, so the pity state it consumed (an
        // accepted extra card, an unanswered offer) is restored too.
        setPity(pityBeforeDeal);
        const rolled = clampDeckToPoolSize(
          { ...rollbackDeal(next, dealt.deckId, dealt.index), current: null },
          manifest.size,
        );
        commitStore(rolled);
        // The deal was rolled back — no case opened, no notice.
        setDeckFallbackNotice(null);
        setLoad(await toErrorState(err, !onlineRef.current));
      }
    })()
      .catch(() => {
        // Unreachable in practice (every await is guarded), but a rejection
        // must never leave the screen stuck on a shimmer.
        setLoad({
          phase: "error",
          message: "Something went wrong dealing the next mystery.",
          staleBuild: false,
          offline: !onlineRef.current,
        });
      })
      .finally(() => {
        dealingRef.current = false;
      });
  };

  const current = store?.current ?? null;
  // Mid-game update block: while this case is playing, hold the gate
  // claim so an accepted PWA update defers to the case boundary (won,
  // lost, or the player leaves) instead of reloading mid-case.
  const currentStatus = current?.status;
  useEffect(() => {
    if (currentStatus !== "playing") return;
    return claimUpdateBlock("loop-case");
  }, [currentStatus]);
  const caseNo = store ? caseNumber(store) : 1;
  // Totals advance when a case finishes, so caseNo already names the
  // NEXT case on the reveal; the header names the case on screen.
  const headerCaseNo =
    current && current.status !== "playing" ? Math.max(1, caseNo - 1) : caseNo;
  // Pack sidecar: when the open mystery came from a pack deck, load that
  // pack's loop-meta for its briefing line and pairing blurb. The key is
  // the mystery's own deck, not the active deck — a mystery dealt from a
  // pack keeps its briefing even if the player later switches shelves.
  // Core mysteries never fetch a sidecar, and a failed load simply leaves
  // the case without a briefing; it never blocks play.
  const [packMeta, setPackMeta] = useState<LoopPackMeta | null>(null);
  const currentDeckId = current?.deckId;
  const currentIndex = current?.index;
  useEffect(() => {
    let cancelled = false;
    setPackMeta(null);
    if (!currentDeckId || currentDeckId === LOOP_CORE_DECK_ID) return;
    (async () => {
      try {
        const meta = await fetchJson(
          `${assetBase()}packs/${currentDeckId}/loop-meta.json`,
          isLoopPackMeta,
        );
        if (!cancelled) setPackMeta(meta);
      } catch {
        if (!cancelled) setPackMeta(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentDeckId, currentIndex]);
  const packEntry = loopMetaEntryFor(packMeta, currentIndex ?? -1);
  const packBriefing = packEntry ? packBriefingText(packEntry) : null;
  // Deal-time band for the hint policy FALLBACK (never live): in-memory
  // snapshot → persisted dealBandConfig.band (survives remount/resume) →
  // "18+" (fails closed: policy "none" hides the button). LoopGame
  // prefers the mystery's own dealBandConfig.hintPolicy; this prop only
  // serves pre-snapshot puzzles, which carry no policy of their own.
  const dealBandResolved: AgeBandId =
    dealBand ??
    (current?.dealBandConfig?.band ? normalizeSnapshotBand(current.dealBandConfig.band) : "18+");

  // The generic load failure is the shared ErrorScreen (fix/ui-
  // shared-shell): SiteHeader on top, one blameless message, Try
  // again + Home. The stale-build and offline variants keep their
  // specialised in-screen notices below — their copy is pinned
  // (offline: UX-finalized, do not reword) and their one action is a
  // refresh, not a retry.
  if (load.phase === "error" && !load.staleBuild && !load.offline) {
    return <ErrorScreen onHome={onLeave} onRetry={() => setReloadKey((k) => k + 1)} title="Couldn't load this mystery." />;
  }

  return (
    <div className="mode-screen loop-screen">
      {/* The shared page shell: Home, the Map Games back link, then
          the fixed slots — case readout, mute, End game ("End"
          under 360px, the Join pattern; name stays "End game"). */}
      <PageShell
        header={{
          onHome: onLeave,
          // nav null: slim mid-case chrome, no accidental exits
          nav: null,
          back: <SectionBackLink label="Map Games" hash={MAP_GAMES_HASH} testId="loop-back-to-map-games" />,
          sticky: true,
          status: <p className="text-sm text-fg">{`Case #${headerCaseNo}`}</p>,
          mute: <SoundToggle testId="sound-toggle-loop" className="atlas-sound-toggle" />,
          endGame:
            store && load.phase === "ready" && !endedSummary ? (
              <Button
                variant="secondary"
                data-testid="end-game-button"
                aria-label="End game"
                className="min-h-[44px] min-w-[44px]"
                onClick={() => setEndChoiceOpen(true)}
                ref={endGameOpenerRef}
              >
                <span className="max-[359.5px]:hidden">End game</span>
                <span className="hidden max-[359.5px]:inline">End</span>
              </Button>
            ) : undefined,
        }}
        width="narrow"
      >
      <div className="mt-4">
        <h1 ref={headingRef} tabIndex={-1} className="mode-title text-4xl text-fg sm:text-5xl">GeoDetective</h1>
        <p className="mt-3 max-w-md text-lg text-fg">
          {`${numberWord(activeDealConfig.guessCap)} guesses, one mystery place. You start with ${numberWord(activeDealConfig.startingClues).toLowerCase()} ${activeDealConfig.startingClues === 1 ? "clue" : "clues"}, and each guess unlocks another — and tells you how far off you were, and in which direction.`}
        </p>
      </div>

      {/* End game choice dialog: the ResetHistory alertdialog
          mechanics — focus moves into the dialog on open, Esc means
          "no change", and focus returns to the opener on a
          no-change close. Mid-case the player picks the in-flight
          case's fate (owner ruling, 2026-11-07: BOTH capabilities,
          neither is a stray-tap default); with no case in flight a
          single confirm ends the session. */}
      {endChoiceOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="loop-end-game-title"
            aria-describedby="loop-end-game-desc"
            data-testid="end-game-dialog"
            tabIndex={-1}
            ref={endGameDialogRef}
            className="mode-card w-full max-w-md p-5"
            onKeyDown={(e) => {
              if (e.key === "Escape") closeEndChoice();
            }}
          >
            <h2 id="loop-end-game-title" className="text-2xl text-fg">
              End the game?
            </h2>
            {current?.status === "playing" ? (
              <>
                <p id="loop-end-game-desc" className="mt-2 text-fg">
                  You'll see how your cases went. What about the case you're
                  solving right now?
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button
                    variant="secondary"
                    data-testid="end-game-outright"
                    className="min-h-[48px] w-full"
                    onClick={() => finishEndGame("outright", "outright")}
                  >
                    <span className="flex flex-col items-center">
                      <span>End this case too</span>
                      <span className="block text-sm opacity-80">
                        This case is over. It won't count as solved or lost, and you
                        can't resume it.
                      </span>
                    </span>
                  </Button>
                  <Button
                    variant="secondary"
                    data-testid="end-game-pause"
                    className="min-h-[48px] w-full"
                    onClick={() => finishEndGame("pause", "pause")}
                  >
                    <span className="flex flex-col items-center">
                      <span>Pause this case</span>
                      <span className="block text-sm opacity-80">
                        This case waits for you, just as it is. You can resume it from
                        Home.
                      </span>
                    </span>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p id="loop-end-game-desc" className="mt-2 text-fg">
                  You'll see how your cases went.
                </p>
                <div className="mt-4">
                  <Button
                    variant="secondary"
                    data-testid="end-game-confirm"
                    className="min-h-[48px] w-full"
                    onClick={() => finishEndGame("pause", "none")}
                  >
                    End game
                  </Button>
                </div>
              </>
            )}
            <Button
              variant="ghost"
              data-testid="end-game-keep-playing"
              className="mt-3 min-h-[44px]"
              onClick={closeEndChoice}
            >
              Keep playing
            </Button>
          </div>
        </div>
      ) : null}

      {endedSummary ? (
        <LoopSessionSummaryPanel
          summary={endedSummary.summary}
          fate={endedSummary.fate}
          onDone={onDone}
        />
      ) : null}

      {/* Pack shelf (story packs): deck chips under the header. A pick
          commits the loop store's active deck through onPickDeck, and
          the deal path reads that same store. activeDeckId names the
          deck the open case came from (the store's active deck while
          no case is open), in shelf vocabulary. */}
      {!endedSummary ? (
        <PackShelf
          edition="geodetective"
        activeDeckId={toShelfDeckId(
          current ? deckIdOfPuzzle(current) : store ? activeDeckIdOf(store) : LOOP_CORE_DECK_ID,
        )}
        caseFinished={!!current && current.status !== "playing"}
        onPickDeck={onPickDeck}
        onStartNext={onNextMystery}
          statusLineSuppressed={deckFallbackNotice !== null}
        />
      ) : null}

      {/* The ONE deck signal (#336, owner wording cure): a single
          plain sentence naming where the open case came from. A
          healthy case gets caseSourceText; a fallback case gets the
          fallback notice in this same spot instead — and while that
          notice is up, the shelf's own status line is suppressed
          (statusLineSuppressed above) so only one message speaks.
          Shown only once the case's clues are on screen (phase
          "ready"): during a deal the store already points at the new
          case while its notice is not settled yet, and a half-dealt
          case must not speak early. Before the first deal there is
          no open case, so there is nothing to name. */}
      {current && load.phase === "ready" && !endedSummary ? (
        <p role="status" data-testid="case-source-line" className="mt-4 text-sm text-fg">
          {deckFallbackNotice ??
            (resumedCase && current.guesses.length > 0 && current.status === "playing"
              ? `Welcome back — this case already started, with ${current.guesses.length} ${current.guesses.length === 1 ? "guess" : "guesses"} on the map. ${caseSourceText(deckIdOfPuzzle(current))}`
              : caseSourceText(deckIdOfPuzzle(current)))}
        </p>
      ) : null}

      {load.phase === "loading" ? (
        <p className="mt-10 text-lg text-fg" role="status">
          {load.message}
        </p>
      ) : null}

      {load.phase === "error" ? (
        load.staleBuild ? (
          <div
            role="alert"
            className="mode-card mt-10 flex items-center justify-between gap-3 p-4 text-sm text-fg"
          >
            <p>A new version of Meridian is available.</p>
            <Button type="button" onClick={refreshForNewBuild}>
              Refresh
            </Button>
          </div>
        ) : load.offline ? (
          // Offline-uncached notice (UX-finalized copy — do not reword).
          // Host: none — the loop screen's voice is the impersonal
          // case-file narrator. Same copy for mount-deal and
          // Next-mystery-deal paths.
          <div role="alert" className="mode-card mt-10 p-5">
            <p className="text-fg">This mystery can't open right now 🔍</p>
            <p className="mt-2 text-muted">
              The clues need the internet the first time. Once a mystery opens, you can
              play it offline too.
            </p>
            <Button className="mt-4 min-h-[48px]" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </Button>
          </div>
        ) : null
      ) : null}

      {load.phase === "ready" && store && current && !endedSummary ? (
        <LoopGame
          clue={load.clue}
          puzzle={current}
          streak={store.streak}
          bestStreak={store.bestStreak}
          caseNo={caseNo}
          cycleCompleted={
            store.current
              ? (getDeckState(store, deckIdOfPuzzle(store.current))?.cycleCompleted ??
                store.deck.cycleCompleted)
              : store.deck.cycleCompleted
          }
          packBriefing={packBriefing}
          packBlurb={packEntry?.blurb ?? null}
          packFlagKey={packEntry?.flagKey ?? null}
          reduced={reduced}
          notice={pickNotice}
          revealAnnouncement={revealAnnouncement}
          onPick={onPick}
          onNextMystery={onNextMystery}
          onLeave={onLeave}
          dealConfig={activeDealConfig}
          dealBand={dealBandResolved}
          cleanRoundBadge={cleanRoundBadge}
          pityOffer={pity.offer && current.status === "lost"}
          pitySpeech={pitySpeech}
          onPityAccept={() => {
            setPity(acceptPityOffer(pitySession));
            onNextMystery();
          }}
          onPityDecline={() => setPity(declinePityOffer(pitySession))}
          onPitySpeak={speakPity}
          onHintUsed={(count) => {
            const s = storeRef.current;
            if (s?.current) {
              commitStore({ ...s, current: { ...s.current, hintsUsed: count } });
            }
          }}
        />
      ) : null}

      {/* The shared footer rides in the page shell: the route links
          and the kids-privacy note. No page actions live inside it —
          End game stays in the header slot above. */}
      </PageShell>
    </div>
  );
}

/** Stale-deploy pattern (mirrors game-app): when the tab predates the
 * current deploy, hashed/rotated assets 404 — offer a one-tap refresh
 * instead of a dead-end error.
 *
 * `offline` is evaluated by the caller at catch time (UX spec): when the
 * fetch failed with no connectivity, the render shows the offline-uncached
 * notice variant instead of the generic error copy. No separate
 * cache-presence probe (Designer rec 2b): the SW cache-first fetch IS the
 * probe — a cached manifest/clue resolves the fetch and never reaches
 * here, so the notice only appears when the mystery is truly unplayable. */
async function toErrorState(
  err: unknown,
  offline: boolean,
): Promise<Extract<LoadState, { phase: "error" }>> {
  let staleBuild = false;
  try {
    staleBuild = !staleRefreshRecentlyUsed() && (await isNewBuildDeployed());
  } catch {
    staleBuild = false;
  }
  return {
    phase: "error",
    message: err instanceof Error ? err.message : String(err),
    staleBuild,
    offline,
  };
}

function LoopGame({
  clue,
  puzzle,
  streak,
  bestStreak,
  caseNo,
  cycleCompleted,
  packBriefing,
  packBlurb,
  packFlagKey,
  reduced,
  notice,
  revealAnnouncement,
  onPick,
  onNextMystery,
  onLeave,
  dealConfig,
  dealBand,
  cleanRoundBadge,
  pityOffer,
  pitySpeech,
  onPityAccept,
  onPityDecline,
  onPitySpeak,
  onHintUsed,
}: {
  clue: LoopClueFile;
  puzzle: LoopPuzzleState;
  streak: number;
  bestStreak: number;
  caseNo: number;
  cycleCompleted: number;
  /** Pack briefing line from the sidecar (design §2.1); null for core cases. */
  packBriefing: string | null;
  /** Pack pairing blurb for the reveal; null for core cases. */
  packBlurb: string | null;
  /**
   * Capitals & Flags: the subject land's flag identity, or null when
   * the land is flagless (no licence-verified flag). The flag renders
   * only beside the land's name: in this briefing, at the Giveaway
   * rung, and on the reveal's identity card.
   */
  packFlagKey: string | null;
  reduced: boolean;
  notice: string | null;
  revealAnnouncement: string | null;
  onPick: (entry: LoopNameEntry) => void;
  onNextMystery: () => void;
  onLeave: () => void;
  /** Deal-time config for the open mystery (preserved across band changes). */
  dealConfig: GeoDetectiveConfig;
  /**
   * Deal-time band for the hint policy — resolved by the parent (snapshot →
   * persisted → "18+" fails-closed). Never the live band.
   */
  dealBand: AgeBandId;
  /** Just-earned Clean Round badge, forwarded to the win reveal. */
  cleanRoundBadge: PassportBadge | null;
  /** Watson's pity offer is waiting (FW-09.11, lost cases only). */
  pityOffer: boolean;
  pitySpeech: PitySpeechRequest | null;
  onPityAccept: () => void;
  onPityDecline: () => void;
  onPitySpeak: (line: "offer" | "open", gesture: boolean) => void;
  /**
   * #113 BLOCK: hint usage must be committed to the loop store (the Clean
   * Round badge reads progressed.hintsUsed). The parent commits it.
   */
  onHintUsed: (count: number) => void;
}) {
  const finished = puzzle.status !== "playing";
  const guessesLeft = dealConfig.guessCap - puzzle.guesses.length;

  // Enter/exit/move transitions (auto-animate). Each is its own dedicated
  // effect inside the hook — never chained with game state transitions.
  // Root: PlaceSheet enter/exit, LoopReveal case transition, the "Your
  // guesses" section's first appear. Map section: hint/notice paragraphs
  // appearing under the status line. Guesses <ol>: new guess rows prepend
  // with a FLIP shift of the existing rows. All disabled (zero animation)
  // under prefers-reduced-motion. The map canvas itself is untouched:
  // auto-animate only observes direct-child add/remove/reorder.
  const screenAnimateRef = useAutoAnimate<HTMLDivElement>();
  const mapSectionAnimateRef = useAutoAnimate<HTMLElement>();
  const guessesAnimateRef = useAutoAnimate<HTMLOListElement>();

  // Hint UI for GeoDetective (follow-up Item B, owner 2026-10-09).
  // Policy comes from the DEAL-TIME band snapshot (never live): 10-18 gets
  // one hint per mystery ("one-per-round"); an explicit 18+ gets none
  // ("none" hides the button); 7-10 is "free" (policy table decides; formerly locked in
  // bands.ts). Hints NEVER touch points. The nudge is the same mechanical
  // quadrant hint as the quiz loops (hint-logic.ts) — coarse, never
  // pinpoints.
  // Source chain: the mystery's own persisted snapshot first
  // (puzzle.dealBandConfig.hintPolicy, minted at deal time — for a player
  // with no age profile set it carries the on-by-default policy, owner
  // 2026-10-20; see run-config.ts DEFAULT_HINT_POLICY). Only a
  // pre-snapshot puzzle (no dealBandConfig) falls back to recomputing
  // from the deal band prop, whose chain fails closed at "18+".
  // NEVER the live band.
  const hintPolicy =
    puzzle.dealBandConfig?.hintPolicy ?? getBandConfig(dealBand).hintPolicy;
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  // #185: the local counter starts from the mystery's PERSISTED count
  // (puzzle.hintsUsed, committed by onHintUsed below), never from a
  // blind zero — a mid-mystery reload remounts this screen, and a zero
  // start would hand a one-per-round player a second hint in the UI.
  // (The store count already blocks the Clean Round badge; this keeps
  // the button honest too.) Legacy puzzles carry no count → zero.
  const [hintsUsedThisMystery, setHintsUsedThisMystery] = useState(
    () => puzzle.hintsUsed ?? 0,
  );
  const [hintOfferDismissed, setHintOfferDismissed] = useState(false);
  // New mystery → fresh hint state (keyed on the dealt puzzle index).
  // The count resets to the NEW mystery's persisted count — zero for a
  // freshly dealt mystery, its saved count for a restored one (#185) —
  // so the key change alone can never resurrect a spent hint.
  const hintResetKey = `${puzzle.cycle}:${puzzle.index}`;
  useEffect(() => {
    setHintMessage(null);
    setHintsUsedThisMystery(puzzle.hintsUsed ?? 0);
    setHintOfferDismissed(false);
    // hintResetKey is the trigger; puzzle.hintsUsed is read at that
    // moment (a later commit for the same mystery updates it through
    // onUseGeoHint's own setState, not through this effect).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintResetKey]);

  function onUseGeoHint() {
    if (finished || !clue?.target) return;
    if (!canUseHint(hintPolicy, hintsUsedThisMystery)) return;
    // World-bounds fallback (same as the quiz globe): the quadrant stays
    // coarse enough to never pinpoint the target.
    const message = directionalHint(clue.target.lon, clue.target.lat, [-180, -90, 180, 90]);
    setHintMessage(message);
    const nextCount = hintsUsedThisMystery + 1;
    setHintsUsedThisMystery(nextCount);
    // #113 BLOCK: hintsUsed was local-only — the Clean Round badge reads
    // progressed.hintsUsed from the store, so a used hint must be committed
    // there or the badge logic reads stale (always-zero) data.
    onHintUsed(nextCount);
  }
  // Wrong guesses drive the 7-10 mascot offer (policy-gated inside HintPanel;
  // unreachable here even though the loop is open to all groups, but the policy decides).
  const geoMissCount = puzzle.guesses.filter((g) => g.distKm !== 0).length;

  // Storyteller v1 (hook only): voice on the tier-4 "The Hook" clue reveal,
  // auto once per puzzle on the T1 gesture model. No persistent figure —
  // caption + speaker button, inline with the clue cards.
  const puzzleKey = `${puzzle.cycle}:${puzzle.index}`;
  const pairOn = isEnabled("detectivePair");
  // Holmes & Watson own the clue reads when the pair is on (Watson
  // reads every clue, the Hook included): the storyteller's own Hook
  // voice and its speaker button would be a second reader of the same
  // card, so it stays off under the pair (owner, 2026-11-10: "there is
  // no speaker").
  const hookRevealed = finished || puzzle.cluesRevealed > HOOK_TIER_INDEX;
  const hookVisible = !pairOn && hookRevealed && !hookNarratedPuzzles.has(puzzleKey);

  // Clues open ONE AT A TIME under the pair (owner, 2026-11-10): a
  // 3-clue deal shows card 1 while Watson reads it, then card 2, then
  // card 3 — the pair reports each card as Watson starts it
  // (onCluePresented). The game's own count (puzzle.cluesRevealed) is
  // untouched; only what is painted waits. A watchdog shows the rest
  // if the pair ever stops reporting (no audio stack, a load failure)
  // so play can never stall behind a hidden card.
  const freshDealNow =
    puzzle.guesses.length === 0 && puzzle.cluesRevealed <= dealConfig.startingClues;
  const [presentedClues, setPresentedClues] = useState<{ key: string; n: number }>(() => ({
    key: puzzleKey,
    n: freshDealNow ? 1 : puzzle.cluesRevealed,
  }));
  const presentedN =
    presentedClues.key === puzzleKey
      ? presentedClues.n
      : freshDealNow
        ? 1
        : puzzle.cluesRevealed;
  const visibleClues =
    pairOn && !finished
      ? Math.max(1, Math.min(puzzle.cluesRevealed, presentedN))
      : puzzle.cluesRevealed;
  const onCluePresented = useCallback(
    (n: number) => {
      setPresentedClues((prev) => ({
        key: puzzleKey,
        n: prev.key === puzzleKey ? Math.max(prev.n, n) : n,
      }));
    },
    [puzzleKey],
  );
  // Tap speech mode (the 7-10 default): Watson's read waits for the
  // player's Listen / Watson tap. That wait is not a stall.
  const [readHeld, setReadHeld] = useState(false);
  // Pity lines join the pair's speech queue when their card appears
  // (FW-09.11): a non-gesture aside, so tap speech mode stays silent
  // until the kid taps the bubble, auto mode speaks in queue order —
  // never over a guess read. Once per case per line.
  const pitySpokenRef = useRef<string | null>(null);
  useEffect(() => {
    const key = pityOffer
      ? `offer:${puzzleKey}`
      : puzzle.pityExtraClue && !finished && puzzle.guesses.length === 0
        ? `open:${puzzleKey}`
        : null;
    if (!key || pitySpokenRef.current === key) return;
    pitySpokenRef.current = key;
    onPitySpeak(pityOffer ? "offer" : "open", false);
  }, [pityOffer, puzzle.pityExtraClue, puzzle.guesses.length, finished, puzzleKey, onPitySpeak]);
  useEffect(() => {
    if (
      !shouldArmClueWatchdog({
        pairOn,
        finished,
        visibleClues,
        cluesRevealed: puzzle.cluesRevealed,
        guessCount: puzzle.guesses.length,
        startingClues: dealConfig.startingClues,
        readHeld,
      })
    ) {
      return;
    }
    // One card per firing; the effect re-arms as visibleClues grows.
    const timer = setTimeout(() => {
      setPresentedClues({
        key: puzzleKey,
        n: nextWatchdogCount(visibleClues, puzzle.cluesRevealed),
      });
    }, CLUE_PRESENT_WATCHDOG_MS);
    return () => clearTimeout(timer);
  }, [pairOn, finished, visibleClues, puzzle.cluesRevealed, puzzle.guesses.length, dealConfig.startingClues, puzzleKey, readHeld]);

  // Length unit for every distance on this screen: a USA mystery reads
  // miles, the rest of the world reads kilometers — derived from the
  // target's territory, never device locale (Veeresh's ratified decision 4).
  const loopUnit = unitForLoopTarget([clue.target.lon, clue.target.lat]);

  // Detective's Atlas (Option A): the map is the primary guess surface.
  const mapHandleRef = useRef<LoopMapHandle | null>(null);
  // WS-4 Phase 1: the map pictures failed. The map is hidden for the rest of
  // this visit and the guess loop carries on. Never stored.
  const [mapOff, setMapOff] = useState(false);
  // Place tapped on the map, awaiting confirm in the bottom sheet.
  const [selected, setSelected] = useState<LoopNameEntry | null>(null);
  // Gentle hint while the place index loads (fail open for taps: an
  // unlabeled tap still selects a region-named guess — the index only
  // decides whether the tap ALSO resolves to a labeled place).
  // "loading" while the place index isn't ready yet — the tapped spot may
  // simply not have loaded, so don't claim it's not a place.
  const [emptyTapHint, setEmptyTapHint] = useState<"loading" | null>(null);
  // Screen-reader announcement for each freshly drawn ring.
  const [ringNote, setRingNote] = useState<string | null>(null);
  const announcedCount = useRef(puzzle.guesses.length);
  const announcedKey = useRef(`${puzzle.cycle}:${puzzle.index}`);

  // Tap on the map: open the confirm sheet for the tapped spot — a labeled
  // place when the index resolves one, otherwise a region-named guess at
  // the tap coordinates (owner directive 2026-10-12: every tap selects).
  const onMapSelect = (entry: LoopNameEntry) => {
    if (finished) return;
    setEmptyTapHint(null);
    setSelected(entry);
  };
  const onMapEmptyTap = (indexLoading: boolean) => {
    // The only empty tap left is "index not ready yet". Unlabeled taps now
    // select a region-named guess (owner directive 2026-10-12), so the
    // "isn't a labeled place" rejection is gone.
    setSelected(null);
    setEmptyTapHint(indexLoading ? "loading" : null);
  };
  // Camera-jump search: fly there AND select the place (the sheet still
  // confirms — a jump never burns a guess by itself).
  const onJump = (entry: LoopNameEntry) => {
    if (finished) return;
    mapHandleRef.current?.flyToEntry(entry);
    setEmptyTapHint(null);
    setSelected(entry);
  };
  // Bottom-sheet confirm: the same onPick flow as the old typeahead —
  // duplicate check, engine submit, persist.
  const onConfirmSelected = () => {
    if (!selected) return;
    onPick(selected);
    setSelected(null);
  };

  // Announce each new ring as text (the visual deduction surface has a
  // spoken equivalent). Resets per mystery so a resume never re-announces
  // old rings and a new deal never inherits a stale count.
  // SFX audio spec §2.2: the distance ring's pitch IS the distance —
  // playRingReveal fires exactly once per new guess, keyed on the same
  // guess-count transition that draws the ring. A correct guess (distKm 0)
  // clamps to 1 km → brightest ping. StrictMode double-effects are safe:
  // announcedCount.current persists across the double-invoke, so the second
  // pass sees no new guess and stays silent.
  useEffect(() => {
    const key = `${puzzle.cycle}:${puzzle.index}`;
    if (announcedKey.current !== key) {
      announcedKey.current = key;
      announcedCount.current = puzzle.guesses.length;
    }
    const n = puzzle.guesses.length;
    if (n > announcedCount.current) {
      const latest = puzzle.guesses[n - 1];
      if (latest) {
        playRingReveal(latest.distKm);
        if (latest.distKm > 0) setRingNote(ringAnnouncement(latest, loopUnit));
      }
    }
    announcedCount.current = n;
  }, [puzzle]);

  // Clear a stale selection when the mystery finishes underneath it.
  useEffect(() => {
    if (finished) setSelected(null);
  }, [finished]);

  return (
    <div
      ref={screenAnimateRef}
      data-testid="loop-screen"
      className={
        "mt-8 flex flex-col gap-6" +
        (isEnabled("detectivePair") && isEnabled("hostsStaging")
          ? " detective-staging-on" +
            (isEnabled("detectiveFlank") ? " detective-flank-on" : "")
          : "")
      }
    >
      <section
        ref={mapSectionAnimateRef}
        aria-label="Detective's map"
        className="flex flex-col gap-3"
      >
        <p className="text-sm text-fg" role="status">
          {/* #337: while playing, the number is the next guess
              (guesses made + 1). Once the case is finished there is
              no next guess, so count the guesses actually made. */}
          {`Guess ${finished ? puzzle.guesses.length : puzzle.guesses.length + 1} of ${dealConfig.guessCap}`}
          {guessesLeft <= 2 && !finished ? ` — ${guessesLeft} left` : ""}
        </p>
        {/* Hint UI (follow-up Item B): 10-18 and no-profile runs get one
            hint per mystery; an explicit 18+ renders nothing (policy
            "none" → HintPanel returns null); hidden once the case is
            closed. Right-aligned, in-flow — never overlapping the map
            or the guess input. */}
        {!finished ? (
          <HintPanel
            policy={hintPolicy}
            hintsUsedThisPlace={hintsUsedThisMystery}
            missCount={geoMissCount}
            hintMessage={hintMessage}
            offerDismissed={hintOfferDismissed}
            onUseHint={onUseGeoHint}
            onDismissOffer={() => setHintOfferDismissed(true)}
          />
        ) : null}
        {mapOff ? (
          <LoopMapOffLine />
        ) : (
          <LoopMapBoundary>
            <LoopMap
              guesses={puzzle.guesses}
              target={clue.target}
              finished={finished}
              unit={loopUnit}
              handleRef={mapHandleRef}
              onSelectPlace={onMapSelect}
              onEmptyTap={onMapEmptyTap}
              onTilesFailed={() => setMapOff(true)}
            />
          </LoopMapBoundary>
        )}
        {!finished ? (
          <>
            <GuessInput onJump={onJump} />
            <p className="text-xs text-muted" aria-hidden="true">
              ✕&thinsp;=&thinsp;searched&ensp;·&ensp;<span className="text-[#f2c14e]">gold ring</span>&thinsp;=&thinsp;exact distance from that guess
            </p>
            {puzzle.guesses.length > 0 &&
            farRingWords(puzzle.guesses[puzzle.guesses.length - 1]!.distKm) ? (
              <p className="text-sm text-fg" data-testid="far-ring-words">
                {farRingWords(puzzle.guesses[puzzle.guesses.length - 1]!.distKm)}
              </p>
            ) : null}
            {emptyTapHint === "loading" ? (
              <p role="status" className="text-sm text-fg">
                Still loading place names — one moment…
              </p>
            ) : null}
            {notice ? (
              <p role="status" className="text-sm text-fg">
                {notice}
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-fg">
            Case closed — the gold star marks the answer.
          </p>
        )}
        <p role="status" aria-live="polite" className="sr-only">
          {ringNote}
        </p>
      </section>

      {/* Holmes & Watson (U5, flag-gated, default off = not mounted at
          all). Mounted AFTER the map section (PR A): the host's
          fixed/portal surfaces do not care about DOM position, but
          its in-flow bench slot must sit directly under the map.
          Props come from the whitelist builder ONLY
          (detective-host-props.ts): the pair never receives the puzzle,
          the clue file, a target, or any evaluation. */}
      {isEnabled("detectivePair") ? (
        /* display:contents keeps layout identical (the bench slot still
         * sits in the screen's flex column under the map) while taking
         * the host's own elements out of the screen's auto-animate:
         * that library keeps a REMOVED direct child painted for its
         * exit animation, so the bench lingered over the closed case
         * and a re-mounted station showed two Watsons for a moment. */
        <div style={{ display: "contents" }} data-testid="detective-host-slot">
        <Suspense fallback={null}>
          <DetectiveHost
            {...buildDetectiveHostProps({
              caseIndex: puzzle.index,
              cluesRevealed: puzzle.cluesRevealed,
              status: puzzle.status,
              sheetOpen: selected !== null,
              lastGuessPlaceId:
                puzzle.guesses[puzzle.guesses.length - 1]?.placeId ?? null,
              // The CURRENT pick for the selection read: the same
              // re-derivation the sheet below renders (a tap entry's
              // id is rebuilt from its coordinates), so Holmes names
              // the id the guess will record under — the machine's
              // dedup keys on that identity. Null when nothing is
              // picked.
              selectedPlaceId:
                selected && !finished
                  ? selected.id.startsWith("tap:")
                    ? unlabeledSpotEntry(selected.lon, selected.lat).id
                    : selected.id
                  : null,
              freshDeal: freshDealNow,
              pitySpeech,
              answerPlaceId: clue.placeId, // U8: the props builder gates this to the post-solve reveal only
            })}
            onCluePresented={onCluePresented}
            onReadHeldChange={setReadHeld}
          />
        </Suspense>
        </div>
      ) : null}

      {pityOffer ? (
        <PityOfferCard
          onAccept={onPityAccept}
          onDecline={onPityDecline}
          onTapLine={() => onPitySpeak("offer", true)}
        />
      ) : null}

      {selected && !finished ? (
        <PlaceSheet
          // Core F-3 (sheet path): a tap entry was named synchronously at
          // tap time — if the territory data had not loaded yet, it carries
          // the fail-closed "open water" snapshot. Re-derive it HERE, at
          // sheet render, from the same coordinates, so the sheet shows
          // the name the guess will actually record under (onPick
          // re-resolves at submit; the rebuilt id is identical, so the
          // two always agree). Index entries pass through untouched.
          entry={
            selected.id.startsWith("tap:")
              ? unlabeledSpotEntry(selected.lon, selected.lat)
              : selected
          }
          onConfirm={onConfirmSelected}
          onCancel={() => setSelected(null)}
        />
      ) : null}

      {packBriefing && !finished ? (
        <p className="flex items-center gap-2 text-base font-medium text-fg">
          {/* The flag sits beside the given name the briefing itself
              states — the design's one flag rule. Flagless lands and
              core cases render the plain line. */}
          <FlagImg flagKey={packFlagKey ?? undefined} className="h-6" />
          <span>{packBriefing}</span>
        </p>
      ) : null}

      <section aria-label="Clues" className="flex flex-col gap-3">
        {clue.clues.map((text, i) => (
          <Fragment key={i}>
            {/* Flank strip slot (STAGE): the in-flow home for the
                bookend strip — Holmes left, Listen middle, Watson
                right, directly above the ACTIVE clue card (the one
                the host anchors on, index cluesRevealed - 1).
                Empty (zero height) unless the host portals the
                strip into it in strip mode; gated on the flank
                flag so flag-off is byte-identical. */}
            {isEnabled("detectivePair") &&
            isEnabled("hostsStaging") &&
            isEnabled("detectiveFlank") &&
            i === visibleClues - 1 ? (
              <div data-testid="detective-strip-slot" />
            ) : null}
            <ClueCard
              tier={CLUE_TIERS[i]!}
              index={i}
              text={text}
              extra={!!puzzle.pityExtraClue && i === dealConfig.startingClues - 1}
              // When the mystery is over there is no "next guess" — reveal every
              // clue so the locked cards never promise one. The pity
              // extra card is on the table from the deal (FW-09.11):
              // it never waits behind the one-at-a-time presentation.
              revealed={
                finished ||
                i < visibleClues ||
                (!!puzzle.pityExtraClue && i === dealConfig.startingClues - 1)
              }
              reduced={reduced}
            />
            {i === CLUE_TIERS.length - 1 && packFlagKey && (finished || i < visibleClues) ? (
              <p className="flex items-center gap-2 pl-1 text-xs text-muted" data-testid="loop-giveaway-flag">
                <FlagImg flagKey={packFlagKey} className="h-6" />
                <span>The flag of {flagEntry(packFlagKey)?.land ?? "this land"}</span>
              </p>
            ) : null}
            {i === HOOK_TIER_INDEX && hookVisible ? (
              <Suspense fallback={null}>
                <StorytellerNarration
                  screen="geodetective"
                  trigger="first_gesture"
                  lineKey="hook"
                  showFigure={false}
                  variant="inline"
                  onDismiss={() => hookNarratedPuzzles.add(puzzleKey)}
                />
              </Suspense>
            ) : null}
          </Fragment>
        ))}
      </section>

      {puzzle.pityExtraClue && !finished && puzzle.guesses.length === 0 ? (
        <PityOpenCard onTapLine={() => onPitySpeak("open", true)} />
      ) : null}

      {puzzle.guesses.length > 0 ? (
        <section aria-label="Your guesses" className="flex flex-col gap-2">
          <h2 className="text-sm tracking-wide text-fg uppercase">Your guesses</h2>
          {/* Cartographer's Plate PR3 (spec §5): the LIST scrolls
              (max-h 40dvh) — rows never do. Named region + tabindex="0"
              so keyboard users can reach it (spec §8.1). */}
          <GuessListScroll>
          <ol
            ref={guessesAnimateRef}
            data-testid="loop-guesses"
            className="flex flex-col gap-2"
          >
            {[...puzzle.guesses].reverse().map((g, ri) => {
              // Rows render newest-first; the dossier number is the guess's
              // actual 1-based position in play order.
              const n = puzzle.guesses.length - ri;
              const first = n === 1;
              return (
                <li
                  key={`${g.placeId}-${ri}`}
                  className="dossier-row border border-line bg-surface"
                  aria-label={`Guess ${n}: ${g.name}. ${first ? "First guess" : g.warmer ? "Warmer than previous" : "Colder than previous"}. ${formatLength(g.distKm, loopUnit)}, ${g.octant.replace("-", "")}.`}
                >
                  <span className="dossier-left">
                    <span className="dossier-num">№ {n}</span>
                    <span
                      className="place-name dossier-name"
                      data-name-tier={nameTier(g.name)}
                      title={g.name}
                    >
                      <PlaceNameText name={g.name} />
                    </span>
                  </span>
                  <span className="dossier-right">
                    <span className="dossier-dist">
                      {formatLength(g.distKm, loopUnit)}
                    </span>
                    {first ? (
                      <span className="first-guess-tag">First guess</span>
                    ) : (
                      <span className="dossier-trend">
                        {g.warmer ? "Warmer" : "Colder"}
                      </span>
                    )}
                    <span className="dossier-bearing">
                      <span
                        className="dossier-bearing-arrow"
                        aria-hidden="true"
                        title="Direction from your guess toward the target"
                      >
                        {OCTANT_ARROWS[g.octant]}
                      </span>
                      <span className="dossier-octant">{g.octant}</span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
          </GuessListScroll>
        </section>
      ) : null}

      {finished ? (
        <LoopReveal
          clue={clue}
          puzzle={puzzle}
          streak={streak}
          bestStreak={bestStreak}
          caseNo={caseNo}
          cycleCompleted={cycleCompleted}
          packBlurb={packBlurb}
          packFlagKey={packFlagKey}
          reduced={reduced}
          revealAnnouncement={revealAnnouncement}
          onNextMystery={onNextMystery}
          onLeave={onLeave}
          dealConfig={dealConfig}
          cleanRoundBadge={cleanRoundBadge}
        />
      ) : null}
    </div>
  );
}

/**
 * Cartographer's Plate PR3 (spec §5): the guess-list scroll region.
 * The LIST scrolls (`max-h 40dvh`) — rows never do. A named
 * `role="region"` with `tabindex="0"` so keyboard users can reach and
 * scroll it (spec §8.1); the fade + ⋯ + "more below" cue is the visual
 * signal, hidden when everything fits.
 */
function GuessListScroll({ children }: { children: React.ReactNode }) {
  const { ref, moreBelow } = useMoreBelow<HTMLDivElement>();
  return (
    <div className="scroll-cue-wrap">
      <div
        ref={ref}
        className="loop-guess-scroll"
        role="region"
        aria-label="Guess list — scroll for more"
        tabIndex={0}
      >
        {children}
      </div>
      <ScrollCue visible={moreBelow} />
    </div>
  );
}

/**
 * Confirm bottom sheet for a map-tapped place (Option A).
 * The tap only SELECTS — this sheet's button burns the guess, so a
 * mis-tap never costs one of the five. All targets ≥ 44px (fat-finger
 * safety on mobile). Escape/backdrop cancel without penalty.
 *
 * Cartographer's Plate PR2 (spec §5): two detents — names over 60 chars
 * open at the full detent (skip half-sheet); the header (48px dismiss +
 * tiered name) and the button bar stay pinned outside the scroll zone;
 * `overscroll-behavior: contain` so sheet scrolling never drags the map.
 */
function PlaceSheet({
  entry,
  onConfirm,
  onCancel,
}: {
  entry: LoopNameEntry;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  const tappedName = displayLoopName(entry);
  // Names over 60 chars open at the full detent (skip half-sheet).
  const fullDetent = nameTier(tappedName) === "long";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Guess ${tappedName}?`}
      className="fixed inset-0 z-50 flex items-end justify-center"
    >
      <button
        type="button"
        aria-label="Cancel — keep exploring the map"
        onClick={onCancel}
        className="absolute inset-0 cursor-default bg-black/60"
      />
      <div
        className="mode-surface relative flex w-full max-w-md flex-col rounded-t-3xl border"
        style={{
          maxHeight: fullDetent ? "min(85dvh, 36rem)" : "min(45dvh, 20rem)",
          overscrollBehavior: "contain",
        }}
      >
        <div className="shrink-0 px-6 pt-3">
          <div className="sheet-handle" aria-hidden="true" />
        </div>
        {/* Cartographer's Plate PR3: pinned 48px dismiss header
            (flex-shrink: 0 — never scrolled away). */}
        <div className="sheet-header flex shrink-0 items-start justify-between gap-3 px-6 pt-2">
          <div className="min-w-0">
            <p className="name-eyebrow">You tapped</p>
            <h2
              className="place-name sheetname mt-1"
              data-name-tier={nameTier(tappedName)}
              title={tappedName}
            >
              <PlaceNameText name={tappedName} />
            </h2>
          </div>
          <button
            type="button"
            aria-label="Dismiss — keep exploring the map"
            onClick={onCancel}
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <span aria-hidden="true" className="text-xl leading-none">✕</span>
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-end">
          <div
            className="shrink-0 border-t border-line px-6 pt-4"
            style={{
              paddingBottom: "calc(20px + env(safe-area-inset-bottom))",
              background: "var(--game-chrome-solid)",
            }}
          >
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={onConfirm} className="min-h-[48px] w-full text-base">
                Guess this place
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={onCancel}
                className="min-h-[48px] w-full"
              >
                Not this one
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Win/loss reveal. The endless-run ResultCard is hard-coupled to the run
 * model (Run/Drop/ScoredPlace) — fabricating one for the Loop would invent
 * scores — so the Loop renders its own reveal card in the same visual
 * language: answer, stats, share, source. The primary action is the
 * retention hook: an instant "🔎 Next mystery" deal, on both win and loss.
 */
function LoopReveal({
  clue,
  puzzle,
  streak,
  bestStreak,
  caseNo,
  cycleCompleted,
  packBlurb,
  packFlagKey,
  reduced,
  revealAnnouncement,
  onNextMystery,
  onLeave,
  dealConfig,
  cleanRoundBadge,
}: {
  clue: LoopClueFile;
  puzzle: LoopPuzzleState;
  streak: number;
  bestStreak: number;
  caseNo: number;
  /** Mysteries finished in the current cycle — names the celebration count. */
  cycleCompleted: number;
  /**
   * Pack pairing blurb from the sidecar: the reveal states the pairing
   * plainly (design §4 rule 7). Null for core cases.
   */
  packBlurb: string | null;
  /** Capitals & Flags: subject land's flag identity; null = flagless. */
  packFlagKey: string | null;
  reduced: boolean;
  revealAnnouncement: string | null;
  onNextMystery: () => void;
  onLeave: () => void;
  /** Deal-time config for the open mystery (preserved across band changes). */
  dealConfig: GeoDetectiveConfig;
  /**
   * Just-earned Clean Round badge for the win celebration (#113 BLOCK 2:
   * the badge needs a visible surface). Null unless this reveal's winning
   * guess earned it — the award itself is win-only, so this never renders
   * on a loss.
   */
  cleanRoundBadge: PassportBadge | null;
}) {
  const won = puzzle.status === "won";
  const winningGuess = won
    ? (puzzle.guesses.find((g) => g.placeId === clue.placeId) ?? null)
    : null;
  const answer = useAnswerName(clue, puzzle.status, winningGuess?.name ?? null);
  const closestGuess = !won
    ? puzzle.guesses.reduce<LoopGuess | null>(
        (best, g) => (!best || g.distKm < best.distKm ? g : best),
        null,
      )
    : null;

  // The Next-mystery button is the point of the reveal — pull the card into
  // view on completion (on desktop it mounts below the fold). Instant under
  // reduced motion, smooth otherwise.
  const revealRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    revealRef.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  }, [reduced]);

  // Length unit for every distance on this card, from the mystery
  // target's territory (Veeresh's ratified decision 4): a USA mystery
  // reads miles, the rest of the world reads kilometers.
  const loopUnit = unitForLoopTarget([clue.target.lon, clue.target.lat]);
  // The reveal verdict pairs the number with meaning (spec §7): a win is
  // always Bullseye; a loss grades the closest guess by proximity.
  const gradeBand = won
    ? loopGradeBand(0, loopUnit)
    : closestGuess
      ? loopGradeBand(closestGuess.distKm, loopUnit)
      : null;
  // Cartographer's Plate PR3 — the case-file body scrolls behind the
  // pinned verdict and the pinned CTA.
  const { ref: bodyRef, moreBelow: bodyMoreBelow } = useMoreBelow<HTMLDivElement>();
  // Clue-history summary rows (spec §5): compact to summary rows first;
  // the full clue text stays in the DOM and expands on tap.
  const [openClues, setOpenClues] = useState<Record<number, boolean>>({});
  const toggleClue = (index: number) =>
    setOpenClues((prev) => ({ ...prev, [index]: !prev[index] }));

  return (
    <Rise reduced={reduced}>
      <section
        ref={revealRef}
        aria-label={won ? "You won" : "Out of guesses"}
        className="loop-reveal mode-surface rounded-2xl border"
      >
        {/* ---- Zone 1: pinned header — verdict + answer, never buried ---- */}
        <div className="loop-reveal-header">
          {puzzle.completedCycle ? (
            <div
              role="status"
              aria-label="Cycle complete celebration"
              className="mb-4 rounded-xl border border-line bg-bg p-4 text-center"
            >
              <p className="text-lg font-semibold text-fg">
                🏆 You closed all {cycleCompleted} cases, detective!
              </p>
              <p className="mt-1 text-sm text-muted">
                Every mystery in the deck, solved or survived. A fresh deck is on your desk.
              </p>
            </div>
          ) : null}
          <div className="verdict-row">
            <p className="verdict-headline loop-verdict-headline">
              {won ? "🎯 You found it!" : "Out of guesses"}
            </p>
            {gradeBand ? (
              <GradeChip emoji={gradeBand.emoji} bandName={gradeBand.name} />
            ) : null}
          </div>
          <h2
            className="place-name lrname mt-1 text-fg"
            data-name-tier={answer.name ? nameTier(answer.name) : undefined}
            title={answer.name ?? undefined}
          >
            {answer.name ? (
              <PlaceNameText name={answer.name} />
            ) : answer.settled ? (
              "We couldn't find the answer's name — but your clues are all above."
            ) : (
              "Finding the answer…"
            )}
          </h2>
          {won ? (
            <>
              <p className="mt-2 text-sm text-muted">
                Solved in {puzzle.guesses.length} of {dealConfig.guessCap} guesses.
              </p>
              <p className="mt-1 text-sm font-medium text-fg">🔥 Streak: {streak}</p>
            </>
          ) : (
            <>
              {closestGuess ? (
                <p className="place-name mt-2 text-sm text-muted">
                  Your closest guess was {closestGuess.name} — {formatLength(closestGuess.distKm, loopUnit)}{" "}
                  away.
                </p>
              ) : null}
              {puzzle.streakEndedAt !== null && puzzle.streakEndedAt > 0 ? (
                <p className="mt-2 text-sm font-medium text-fg">
                  Streak reset — it ended at {puzzle.streakEndedAt}.
                </p>
              ) : null}
            </>
          )}
          {packBlurb ? <p className="mt-3 text-sm text-fg">{packBlurb}</p> : null}
          {packFlagKey && flagEntry(packFlagKey) ? (
            <div
              className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-bg p-3"
              data-testid="loop-reveal-flag"
            >
              <FlagImg flagKey={packFlagKey} className="h-10" />
              <p className="text-sm text-fg">
                <span className="font-medium">
                  The flag of {flagEntry(packFlagKey)!.land}.
                </span>{" "}
                {flagEntry(packFlagKey)!.story}
              </p>
            </div>
          ) : null}
        </div>
        {/* ---- Zone 2: the single scrolling body — case file + share +
            source. Named region + tabindex="0" per spec §8.1. ---- */}
        <div className="scroll-cue-wrap loop-reveal-bodywrap">
          <div
            ref={bodyRef}
            className="loop-reveal-body"
            role="region"
            aria-label="Case file — scroll for more"
            tabIndex={0}
          >
            {/* #113 BLOCK 2: the just-earned Clean Round badge gets a visible
                surface here, at the top of the scrollable body — inside the
                pinned header it could overflow Zone 1 on cycle-complete wins
                and bury the pinned CTA. */}
            {won && cleanRoundBadge ? (
              <div
                role="status"
                aria-label={`Badge earned: ${cleanRoundBadge.name}. ${cleanRoundBadge.blurb}`}
                data-testid="clean-round-badge"
                className="rounded-xl border border-line bg-bg p-3 text-center"
              >
                <p className="text-base font-semibold text-fg">
                  🏅 {cleanRoundBadge.name}
                </p>
                <p className="mt-1 text-sm text-muted">{cleanRoundBadge.blurb}</p>
              </div>
            ) : null}
            <section aria-label="Case file">
              <h3 className="text-sm tracking-wide text-muted uppercase">Case file</h3>
              <p className="mt-1 text-sm text-muted">This is what the clues were telling you.</p>
              <div className="clue-history mt-2">
                {[2, 3].map((index) => {
                  const open = !!openClues[index];
                  const tier = CLUE_TIERS[index]!;
                  return (
                    <div key={index} className="clue-history-row">
                      <button
                        type="button"
                        className="clue-history-toggle"
                        aria-expanded={open}
                        data-testid={`clue-history-row-${index + 1}`}
                        onClick={() => toggleClue(index)}
                      >
                        <span className="clue-history-label">
                          Clue {index + 1} · {tier}
                        </span>
                        <ChevronDown
                          className={`size-5 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                      <div hidden={!open} className="clue-history-body">
                        <p className="text-sm text-fg">{clue.clues[index]}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <div>
              <ShareLoop puzzle={puzzle} streak={streak} bestStreak={bestStreak} />
            </div>
            <p className="text-xs text-muted">
              Clues:{" "}
              <a
                href={clue.source.href}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {clue.source.label}
              </a>
            </p>
          </div>
          <ScrollCue visible={bodyMoreBelow} />
        </div>
        {/* ---- Zone 3: pinned CTA — the next mystery is the point of the
            reveal; it never scrolls away and never animates in late. ---- */}
        <div className="loop-reveal-cta">
          <Button
            type="button"
            onClick={onNextMystery}
            className="min-h-[48px] w-full text-base"
          >
            🔎 Next mystery
          </Button>
          <p className="text-center text-sm text-muted">{`Case #${caseNo} is on your desk.`}</p>
          <EndOfFlowHome onHome={onLeave} testId="home-button-end" className="min-h-[48px]" />
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          {revealAnnouncement}
        </p>
      </section>
    </Rise>
  );
}

/**
 * The answer's display name. On a win it is the winning guess's name. On a
 * loss the clue file deliberately carries no name, so the name is looked up
 * lazily from the shared guess index (usually a browser-cache hit, since
 * the guess input already loaded it).
 *
 * M7: the lookup starts unsettled on EVERY loss — the heading shows a
 * neutral "Finding the answer…" skeleton until the lookup settles, so
 * it never flashes a false failure. Only an actual lookup failure shows
 * the failure copy.
 */
function useAnswerName(
  clue: LoopClueFile,
  status: LoopStatus,
  winName: string | null,
): { name: string | null; settled: boolean } {
  const [answer, setAnswer] = useState<{ name: string | null; settled: boolean }>(() => ({
    name: winName,
    settled: status !== "lost",
  }));
  useEffect(() => {
    if (status !== "lost") {
      setAnswer({ name: winName, settled: true });
      return;
    }
    setAnswer({ name: null, settled: false });
    let cancelled = false;
    // Reuse the guess input's cached index (a second network fetch is
    // pointless — the player already loaded it to make their guesses).
    fetchLoopIndex()
      .then((entries) => {
        if (cancelled) return;
        const entry = entries.find((e) => e.id === clue.placeId);
        setAnswer({ name: entry ? displayLoopName(entry) : null, settled: true });
      })
      .catch(() => {
        if (!cancelled) setAnswer({ name: null, settled: true });
      });
    return () => {
      cancelled = true;
    };
  }, [clue.placeId, status, winName]);
  return answer;
}

function ShareLoop({
  puzzle,
  streak,
  bestStreak,
}: {
  puzzle: LoopPuzzleState;
  streak: number;
  bestStreak: number;
}) {
  // The share date is the UTC completion date stamped when the mystery
  // ended — not the deal date, not the clock at share time.
  const dateKey = puzzle.completedAt ?? calendarDate("UTC", new Date());
  // Composed here so the failure-fallback preview below shows the
  // exact text the share sheet and clipboard carry, link last (#590).
  const text = withShareLink(
    shareLoopText({
      dateKey,
      status: puzzle.status,
      guesses: puzzle.guesses,
      streak,
      bestStreak,
    }),
    BRAND.siteUrl,
  );

  return (
    <div className="flex flex-col gap-3">
      <ShareButton
        title="GeoDetective result"
        text={text}
        url={BRAND.siteUrl}
        label="Share result"
        failureFallback={
          <pre className="whitespace-pre-wrap rounded-lg border border-line bg-bg px-4 py-3 font-sans text-sm leading-relaxed text-fg">
            {text}
          </pre>
        }
      />
    </div>
  );
}
