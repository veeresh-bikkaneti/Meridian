import { useEffect, useRef, useState, type JSX } from "react";
import { clampLat, normalizeLon } from "@/game/geo";
import { formatLength } from "@/game/units";
// Split imports are deliberate (TD-06.17b): the unit reader lives in
// territory.ts (this screen's own lazy chunk), while the load is started
// through the starter so first-load code never statically imports it.
import { unitForLoopTarget } from "@/game/territory";
import { preloadTerritory } from "@/game/territory-preload";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { MAP_GAMES_HASH, SectionBackLink, openSection } from "@/components/ui/section-back-link";
import { alertDialogKeyDown } from "@/components/ui/alert-dialog-keys";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { FlagImg } from "@/components/ui/flag-img";
import { flagEntry } from "@/lib/flag-registry";
import { claimUpdateBlock } from "@/lib/update-gate";
import { PackShelf } from "@/components/ui/pack-shelf";
import {
  FIRST_PACK_ID,
  initialTrailDeck,
  readSelectedDeck,
  writeSelectedDeck,
} from "@/components/ui/pack-shelf-data";
import { playConfirmGuess, playLose, playWin } from "@/game/audio/sfx";
import { playCelebrationSound } from "@/game/audio/play-guards";
import { resolveBand, type AgeBandId } from "@/game/age-profile";
import { LoopMap } from "../../components/ui/LoopMap";
import { LoopMapBoundary, LoopMapOffLine } from "../../components/ui/loop-map-boundary";
import { TILE_FALLBACK_COPY } from "@/lib/tile-fallback-copy";
import { coldtrailCaseCount, getColdtrailCase } from "./cases";
import {
  capitalsPackCaseCount,
  getCapitalsPackCase,
  COLDTRAIL_PACK_CAPITALS_STORAGE_KEY,
} from "./cases-pack";
import {
  INFORMANT_COST,
  effectiveRadius,
  scoreIntercept,
  SOLVE_REWARD,
} from "./engine";
import { themeForBand, verdictForTheme } from "./themes";
import {
  buildEvidenceOverlays,
  nudgeDirection,
  tripleOverlap,
  wrapLonDelta,
  type LockedRing,
  type PlacementDraft,
} from "./placement";
import { freshProgress, loadColdtrail, saveColdtrail, takeLegacyMigrationNotice } from "./store";
import { InterceptConfirm } from "./InterceptConfirm";
import { SightingCard } from "./SightingCard";
import type { ColdTrailStore } from "./types";

/**
 * Cold Trail vertical slice: one case = 3 timestamped sightings → the player
 * places 3 radius rings → taps the interception guess → score reveal (miss
 * distance in the case's unit: miles for a USA hideout, km elsewhere).
 *
 * Placement mode (WS1 "Every Place Findable"): "📍 Place ring on map" arms
 * the map for a sighting (crosshair, no ring yet); the player's tap plants
 * an ephemeral draft ring; tap-to-move re-positions it (primary verb), a
 * draggable 🎯 marker and arrow-key nudge are progressive enhancement; "Yes,
 * keep it" commits the player's chosen center atomically with ringsPlaced.
 * Pre-reveal, the map renders ONLY player-chosen coordinates — the true
 * anchor (sighting.cityLon/cityLat) never reaches the render path.
 *
 * The map is the shared Detective's Atlas (LoopMap) in free-tap mode: taps
 * report raw coordinates instead of resolving to labeled places. No place
 * index is fetched in this mode.
 */
export function TrailScreen({ onLeave }: { onLeave: () => void }): JSX.Element {
  // F2b: ring labels and the score read the hideout's territory
  // (unitForLoopTarget), which reads the lazy countries-50m data
  // (territory.ts) and fails closed to km until it lands. Start the load
  // on mount and re-render when it resolves so a USA hideout never stays
  // on the km default. (The tick value itself is unused.)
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
  // WI-13 band theme: snapshot at mount, refreshed in onNextCase only —
  // a mid-case profile change never re-themes an open case.
  const [band, setBand] = useState<AgeBandId>(() => resolveBand());
  const theme = themeForBand(band);
  // Two decks, two progress stores: the core store and the capitals
  // pack store (its own key, the same ColdTrailStore shape). openDeck
  // names the deck the on-screen case came from. The player's pick
  // for the next case lives in the shelf selection blob; onNextCase
  // reads it at deal time, so the chips and the dealer read one store.
  const [coreStore, setCoreStore] = useState<ColdTrailStore>(() => loadColdtrail());
  const [packStore, setPackStore] = useState<ColdTrailStore>(() =>
    loadColdtrail(COLDTRAIL_PACK_CAPITALS_STORAGE_KEY),
  );
  // Mount resume: a case mid-play in exactly one deck's store opens on
  // that deck, even when the selection blob names the other deck (the
  // player picked a deck mid-case, left, and came back — the open case
  // is theirs and must not be yanked). Otherwise the stored selection
  // decides, as before.
  const [openDeck, setOpenDeck] = useState<string>(() =>
    initialTrailDeck({
      selected: readSelectedDeck("coldtrail"),
      coreCurrent: coreStore.current,
      packCurrent: packStore.current,
    }),
  );
  const onPackDeck = openDeck === FIRST_PACK_ID;
  const store = onPackDeck ? packStore : coreStore;
  const [pending, setPending] = useState<{ lon: number; lat: number } | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  // Placement-mode state: ephemeral, NEVER persisted (a reload mid-placement
  // returns to idle — a clean, non-dead state). `placing !== null && draft
  // === null` ⟺ placing(i); `draft !== null` ⟺ adjusting(i).
  const [placing, setPlacing] = useState<number | null>(null);
  const [draft, setDraft] = useState<{ lon: number; lat: number } | null>(null);
  // Map-off state (mirrors LoopScreen): set when the map's tiles fail
  // (LoopMap's onTilesFailed — which also carries a post-init WebGL
  // context loss) and when the map boundary catches a construction
  // failure. While it is set, the Cold Trail off-line takes the map's
  // place and ring placement cannot be armed: this surface's only input
  // is the map, so a hint inviting a tap that can't land would lie.
  const [mapOff, setMapOff] = useState(false);
  const handleMapFailed = () => {
    setMapOff(true);
    setPlacing(null);
    setDraft(null);
    setHint(null);
  };
  const caseHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  // End game (PT-2, the GeoDetective control): the header button
  // opens a choice dialog; mid-case the player picks the
  // in-flight case's fate, neither a stray-tap default. The
  // opener ref returns focus on a no-change close, the
  // ResetHistory alertdialog pattern LoopScreen uses.
  const [endChoiceOpen, setEndChoiceOpen] = useState(false);
  const endGameOpenerRef = useRef<HTMLButtonElement | null>(null);
  const endGameDialogRef = useRef<HTMLDivElement | null>(null);
  const prevRevealedRef = useRef(false);
  const prevCaseIndexRef = useRef<number | null>(null);
  const prevDeckRef = useRef<string | null>(null);
  // Focus targets: each card's primary action button (place/cancel/confirm).
  const cardActionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  // Coarse pointer (touch): placement mode gets a static reticle overlay —
  // there is no crosshair cursor on touch devices.
  const [isCoarsePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches,
  );

  const commitTo = (deckId: string, next: ColdTrailStore) => {
    if (deckId === FIRST_PACK_ID) {
      saveColdtrail(next, COLDTRAIL_PACK_CAPITALS_STORAGE_KEY);
      setPackStore(next);
    } else {
      saveColdtrail(next);
      setCoreStore(next);
    }
  };
  const commit = (next: ColdTrailStore) => commitTo(openDeck, next);

  // Keep keyboard/screen-reader focus on the action: result heading on
  // reveal, case heading when a new case is dealt. Reads store directly so
  // the hook stays above the fail-closed early return.
  const caseIndexNow = store.caseIndex;
  const revealedNow = store.current?.revealed ?? false;
  // Mid-game update block: a case is in progress from the moment this
  // screen opens until its reveal — hold the gate claim for exactly
  // that span, so an accepted PWA update defers to the reveal (or to
  // the player leaving) instead of reloading mid-case.
  useEffect(() => {
    if (revealedNow) return;
    return claimUpdateBlock("coldtrail-case");
  }, [revealedNow]);
  useEffect(() => {
    if (revealedNow && !prevRevealedRef.current) resultHeadingRef.current?.focus();
    prevRevealedRef.current = revealedNow;
    if (
      prevCaseIndexRef.current !== null &&
      (prevCaseIndexRef.current !== caseIndexNow || prevDeckRef.current !== openDeck)
    ) {
      caseHeadingRef.current?.focus();
    }
    prevCaseIndexRef.current = caseIndexNow;
    prevDeckRef.current = openDeck;
  }, [revealedNow, caseIndexNow, openDeck]);

  // Arrival focus (PR #203 panel): this screen mounts behind the lazy
  // boundary, announced by the session loading fallback — land focus on
  // the case heading on first mount too (the effect above only follows
  // case changes), so focus is never stranded on the fallback.
  useEffect(() => {
    // typeof guard: non-DOM renderers hand back refs without focus.
    const el = caseHeadingRef.current;
    if (el && typeof el.focus === "function") el.focus();
  }, []);

  // End game dialog focus: into the dialog when it opens (also
  // what lets its Esc handler fire), back to the opener on a
  // no-change close. Document-level Escape too — focus may sit
  // outside the dialog div, where its own onKeyDown never fires.
  useEffect(() => {
    if (endChoiceOpen) endGameDialogRef.current?.focus({ preventScroll: true });
  }, [endChoiceOpen]);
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
      requestAnimationFrame(() => {
        if (document.contains(opener)) opener.focus({ preventScroll: true });
      });
    }
  };

  // End game lands on the Map Games section (PT-2): pausing
  // leaves the case exactly as it stands — its progress is
  // already in the deck store, and mount resume reopens it.
  // Ending the case too discards it first (next case dealt,
  // nothing recorded), the GeoDetective outright fate.
  const finishEndGame = (discardCase: boolean) => {
    if (discardCase) {
      commit({ ...store, caseIndex: store.caseIndex + 1, current: freshProgress() });
    }
    setEndChoiceOpen(false);
    openSection(MAP_GAMES_HASH);
  };

  // One-time notice after a v1 save migrates (auto-placed rings are gone).
  useEffect(() => {
    if (takeLegacyMigrationNotice()) {
      setHint("Rings work differently now — place yours!");
    }
  }, []);

  const coreDeckSize = coldtrailCaseCount();
  const packDeckSize = capitalsPackCaseCount();
  const caseData = onPackDeck
    ? packDeckSize > 0
      ? getCapitalsPackCase(store.caseIndex)
      : null
    : coreDeckSize > 0
      ? getColdtrailCase(store.caseIndex)
      : null;
  const progress = store.current ?? freshProgress();

  if (!caseData) {
    // Fail closed: a corrupt or empty deck never starts a broken case.
    // #211 item 2 (focus parity with Loop): the heading carries the
    // case-heading ref + tabIndex, so the arrival-focus effect above
    // lands keyboard/screen-reader focus here too — on the healthy
    // path it targets the case heading at the bottom of this file;
    // without the ref this branch silently dropped the focus landing.
    return (
      <div className="mode-screen coldtrail-screen" data-testid="coldtrail-screen">
        {/* The shared page shell: even the fail-closed branch carries
            the one Home control, top-left, where every other screen
            puts it. */}
        <PageShell
          header={{
            onHome: onLeave,
            back: <SectionBackLink label="Map Games" hash={MAP_GAMES_HASH} testId="coldtrail-back-to-map-games" />,
            status: null,
            mute: null,
          }}
          width="narrow"
        >
          <h1 ref={caseHeadingRef} tabIndex={-1} className="mode-title mt-4 text-3xl text-fg">❄️ Cold Trail</h1>
          <p className="mt-4 text-fg" role="alert">
            The case files didn&rsquo;t load. No case to play right now.
          </p>
        </PageShell>
      </div>
    );
  }

  const ringsPlacedCount = progress.ringsPlaced.filter(Boolean).length;
  const allRingsPlaced = ringsPlacedCount === 3;
  const revealed = progress.revealed;
  // Length unit for this case's ring labels, radius lines, and score:
  // a USA hideout reads miles, the rest of the world reads kilometers
  // (owner ruling 2026-10-11) — never device locale.
  const hideoutUnit = unitForLoopTarget([caseData.hideout.lon, caseData.hideout.lat]);

  // Render inputs derived by the pure, unit-tested buildEvidenceOverlays:
  // locked rings + witness dots at PLAYER centers, draft ring as preview.
  const draftForOverlay: PlacementDraft | null =
    placing !== null && draft ? { index: placing, ...draft } : null;
  const { rings: evidenceRings, marks: evidenceMarks, overlap: evidenceOverlap } = buildEvidenceOverlays(
    caseData,
    progress,
    draftForOverlay,
  );

  const withProgress = (mutate: (p: typeof progress) => void): void => {
    const next = {
      ...progress,
      ringsPlaced: [...progress.ringsPlaced] as typeof progress.ringsPlaced,
      informantOn: [...progress.informantOn] as typeof progress.informantOn,
      // Clone ringCenters too: the commit below must not mutate the previous
      // progress object's array (React state immutability / I5 atomicity).
      ringCenters: [...progress.ringCenters] as typeof progress.ringCenters,
    };
    mutate(next);
    commit({ ...store, current: next });
  };

  const focusMap = () => {
    document.querySelector<HTMLElement>('[data-testid="loop-map"]')?.focus();
  };

  // Enter placement mode for sighting i. Tapping another card's button
  // mid-placement switches implicitly (UXA T5/T11): the in-flight draft is
  // discarded — drafts are free, one tap to recreate.
  const onPlaceRing = (i: number) => {
    if (revealed || mapOff) return;
    if (placing === i) return;
    if (placing !== null) {
      setHint("Your ring draft was set aside — tap 📍 to place it again.");
    } else {
      setHint("Tap where you think the ring goes");
    }
    setPlacing(i);
    setDraft(null);
    focusMap();
  };

  // Placement tap from LoopMap (placing → adjusting, or tap-to-move while
  // adjusting — the primary adjust verb). Keyboard planting (Enter/Space at
  // the map center) flows through here too. Coordinates are normalized here.
  const onPlacementTap = (lon: number, lat: number) => {
    if (revealed || placing === null) return;
    const firstTap = draft === null;
    setDraft({ lon: normalizeLon(lon), lat: clampLat(lat) });
    if (firstTap) {
      // Input-agnostic: works for tap planters and keyboard planters alike.
      setHint("Ring planted — move it with arrow keys or by tapping, then tap “Yes, keep it”.");
    }
  };

  // Drag of the draft marker ended (progressive enhancement over tap-to-move).
  const onPlacementDrag = (lon: number, lat: number) => {
    if (revealed || placing === null) return;
    setDraft({ lon: normalizeLon(lon), lat: clampLat(lat) });
  };

  // Arrow-key nudge from LoopMap (scale-aware step, computed there).
  const onPlacementNudge = (lon: number, lat: number) => {
    if (revealed || placing === null || draft === null) return;
    // The step is signed BEFORE lon normalization: an east step across the
    // antimeridian wraps 179 → -179, whose raw delta (-358°) would
    // mis-announce as "west". wrapLonDelta recovers the true +2°.
    const dLon = wrapLonDelta(lon - draft.lon);
    setHint(`Ring moved ${nudgeDirection(dLon, lat - draft.lat)}.`);
    setDraft({ lon, lat });
  };

  // Commit the draft: atomic — ringCenters[i] and ringsPlaced[i] in one
  // withProgress transaction (I5). Re-lock after Move works the same way.
  const onLockRing = () => {
    if (revealed || placing === null || draft === null) return;
    const i = placing;
    const center = draft;
    const wasPlaced = progress.ringsPlaced[i]!;
    withProgress((p) => {
      p.ringCenters[i] = { ...center };
      p.ringsPlaced[i] = true;
    });
    // The lock moment gets a chime (walkthrough F7) — the reward schedule
    // of the place→adjust→lock loop is thin without it.
    playCelebrationSound("toastChime");
    setPlacing(null);
    setDraft(null);
    const locked = ringsPlacedCount + (wasPlaced ? 0 : 1);
    if (locked === 3) {
      // Fresh overlap check: the render's evidenceOverlap is stale here
      // (only 2 rings were locked before this commit). When the rings are
      // disjoint there is no crossing — say so instead of "tap where they
      // cross", and never imply a center.
      const freshLocked: LockedRing[] = [];
      caseData.sightings.forEach((s, j) => {
        const c = j === i ? center : progress.ringCenters[j];
        if (!c) return;
        freshLocked.push({
          lon: c.lon,
          lat: c.lat,
          radiusKm: effectiveRadius(s, progress.informantOn[j]!),
        });
      });
      const freshOverlap = tripleOverlap(freshLocked);
      setHint(
        freshOverlap?.polygon ? theme.map.hintAllCross : theme.map.hintAllNoCross,
      );
    } else {
      setHint(`Ring ${i + 1} locked. ${3 - locked} to go — tap 📍 Place ring on the next sighting.`);
    }
    // Focus the next unplaced card's action; when all 3 are down, the map
    // (the next thing to tap) takes focus.
    const nextRings = [...progress.ringsPlaced];
    nextRings[i] = true;
    const nextIdx = nextRings.findIndex((placed) => !placed);
    if (nextIdx >= 0) cardActionRefs.current[nextIdx]?.focus();
    else focusMap();
  };

  // "Try again": discard the draft, re-arm the crosshair (back to placing(i)).
  const onTryAgain = () => {
    if (revealed || placing === null) return;
    setDraft(null);
    setHint("Tap where you think the ring goes");
    focusMap();
  };

  const onCancelPlacement = () => {
    if (placing === null) return;
    const i = placing;
    setPlacing(null);
    setDraft(null);
    setHint("Placement canceled — no ring placed.");
    // Focus AFTER React commits the idle tree (WCAG 2.4.3): the card's
    // "✖ Cancel placement" button unmounts on commit, so focusing it
    // synchronously here would focus a detached node and drop focus to
    // <body>. rAF fires post-commit, when the ref points at the card's
    // "📍 Place ring on map" button again. The Escape path shares this
    // function, so it gets the same fix.
    requestAnimationFrame(() => {
      cardActionRefs.current[i]?.focus();
    });
  };

  // "Move" on a confirmed ring: re-enter adjusting(i) with the draft planted
  // at the current locked center; re-confirm re-locks (no cost, no penalty).
  // Entering adjusting via Move clears a pending interception (O13): a
  // pending guess predicated on 3 locked rings is void once one unlocks.
  const onMoveRing = (i: number) => {
    if (revealed || mapOff || !progress.ringCenters[i]) return;
    setPending(null);
    setPlacing(i);
    setDraft({ ...progress.ringCenters[i]! });
    // Entering adjusting via Move discards another card's in-flight draft
    // (adjudication 3) — say so with the exact set-aside copy.
    if (placing !== null && placing !== i) {
      setHint("Your ring draft was set aside — tap 📍 to place it again.");
    } else {
      setHint("Tap the map to move the ring — then tap “Yes, keep it”.");
    }
    focusMap();
  };

  // Escape exits placement mode without locking (the touch path is the
  // Cancel button; document-level so it works from any focused control).
  // Re-registers only when `placing` changes (NIT: was every render).
  useEffect(() => {
    if (placing === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancelPlacement();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placing]);

  // Focus the map when placement starts (WCAG 2.4.3): the map container
  // only becomes focusable AFTER the placing render commits (tabIndex is
  // conditional on placementActive), so focus in an effect — the synchronous
  // focusMap() calls in onPlaceRing/onMoveRing fire pre-commit and are no-ops.
  useEffect(() => {
    if (placing !== null) {
      document.querySelector<HTMLElement>('[data-testid="loop-map"]')?.focus();
    }
  }, [placing]);

  // Defensive: reveal requires 3 confirmed rings, so placing + revealed is
  // unreachable — but abort any draft if revealed ever flips (UXA T12).
  useEffect(() => {
    if (revealed && placing !== null) {
      setPlacing(null);
      setDraft(null);
    }
  }, [revealed, placing]);

  const onInformant = (i: number) => {
    if (revealed || !progress.ringsPlaced[i] || progress.informantOn[i]) return;
    if (store.stars < INFORMANT_COST) {
      setHint("Not enough stars — close a case to earn one.");
      return;
    }
    const next = {
      ...progress,
      ringsPlaced: [...progress.ringsPlaced] as typeof progress.ringsPlaced,
      informantOn: [...progress.informantOn] as typeof progress.informantOn,
      ringCenters: [...progress.ringCenters] as typeof progress.ringCenters,
    };
    next.informantOn[i] = true;
    commit({ ...store, stars: store.stars - INFORMANT_COST, current: next });
    setHint(theme.helper.hint);
  };

  // Map tap: the interception guess (only once all 3 rings are locked).
  // While a ring is placing/adjusting, taps are routed to onPlacementTap by
  // LoopMap and never reach here — the placing branch was removed per C8
  // (it was unreachable and a double-handling trap for future edits).
  const onMapTap = (lon: number, lat: number) => {
    if (revealed) return;
    if (!allRingsPlaced) {
      setHint("Place all 3 rings first — one per sighting card.");
      return;
    }
    setHint(null);
    setPending({ lon, lat });
  };

  const onConfirmIntercept = () => {
    if (!pending || revealed) return;
    playConfirmGuess();
    const scoreKm = scoreIntercept(pending.lon, pending.lat, caseData.hideout.lon, caseData.hideout.lat);
    const verdict = verdictForTheme(theme, scoreKm);
    if (verdict.caught) playWin();
    else playLose();
    const next = {
      ...progress,
      guess: pending,
      revealed: true,
      scoreKm,
    };
    commit({
      ...store,
      stars: store.stars + SOLVE_REWARD,
      solved: store.solved + 1,
      current: next,
    });
    setPending(null);
  };

  const onNextCase = () => {
    setBand(resolveBand());
    setPending(null);
    setHint(null);
    setPlacing(null);
    setDraft(null);
    const pick = readSelectedDeck("coldtrail");
    if (pick !== openDeck) {
      // Deck switch: the picked deck's own store decides what shows.
      // A finished case there advances; a case mid-play or untouched
      // resumes as it stands. The case left behind keeps its progress
      // in its own store.
      const target = pick === FIRST_PACK_ID ? packStore : coreStore;
      if (target.current && target.current.revealed) {
        commitTo(pick, { ...target, caseIndex: target.caseIndex + 1, current: freshProgress() });
      }
      setOpenDeck(pick);
      return;
    }
    commit({ ...store, caseIndex: store.caseIndex + 1, current: freshProgress() });
  };

  const verdict = progress.scoreKm !== null ? verdictForTheme(theme, progress.scoreKm) : null;
  const placingNow = placing !== null && !mapOff;

  return (
    <div className="mode-screen coldtrail-screen coldtrail-screen--wide" data-testid="coldtrail-screen">
      {/* The shared page shell: the header carries the one Home
          control, the stars readout in its status slot and the one
          mute in its mute slot. The page's top padding gives back
          24px of the shell header row (the Step 3.3 pattern). At the
          menu breakpoint the column widens to 72rem so the sightings
          and the map can sit side by side — see .coldtrail-screen--wide. */}
      <PageShell
        header={{
          onHome: onLeave,
          back: <SectionBackLink label="Map Games" hash={MAP_GAMES_HASH} testId="coldtrail-back-to-map-games" />,
          status: (
            <p data-testid="coldtrail-stars" className="text-sm text-fg" aria-label={`${store.stars} stars`}>
              ⭐ {store.stars}
            </p>
          ),
          mute: <SoundToggle testId="sound-toggle-trail" className="atlas-sound-toggle" />,
          endGame: (
            <Button
              variant="secondary"
              data-testid="coldtrail-end-game-button"
              aria-label="End game"
              className="min-h-[44px] min-w-[44px]"
              onClick={() => setEndChoiceOpen(true)}
              ref={endGameOpenerRef}
            >
              <span className="max-[359.5px]:hidden">End game</span>
              <span className="hidden max-[359.5px]:inline">End</span>
            </Button>
          ),
        }}
        width="narrow"
      >
      <p className="name-eyebrow mt-4">{theme.eyebrow}</p>
      <h1 ref={caseHeadingRef} tabIndex={-1} className="mode-title mt-1 text-3xl text-fg">
        {theme.heading(caseData.caseNo)}
      </h1>
      <p className="mt-2 text-fg">
        {theme.intro}
      </p>

      {/* Pack shelf (story packs): deck chips under the header. A pick
          is stored through onPickDeck before onStartNext runs, and
          onNextCase reads that same selection when it deals.
          activeDeckId names the deck the open case came from. */}
      <PackShelf
        edition="coldtrail"
        activeDeckId={openDeck}
        caseFinished={revealed}
        onPickDeck={(deckId) => writeSelectedDeck("coldtrail", deckId)}
        onStartNext={onNextCase}
        coreTotal={coreDeckSize > 0 ? coreDeckSize : null}
        packTotal={packDeckSize > 0 ? packDeckSize : null}
      />

      <div className="ct-layout mt-6">
      <section aria-label="Sightings" className="ct-sightings flex flex-col gap-3">
        {caseData.sightings.map((s, i) => (
          <SightingCard
            key={s.id}
            sighting={s}
            theme={theme}
            index={i}
            unit={hideoutUnit}
            ringPlaced={progress.ringsPlaced[i]!}
            informantOn={progress.informantOn[i]!}
            stars={store.stars}
            revealed={revealed}
            onPlaceRing={() => onPlaceRing(i)}
            onInformant={() => onInformant(i)}
            placingActive={placing === i}
            draftSet={placing === i && draft !== null}
            onLockRing={onLockRing}
            onTryAgain={onTryAgain}
            onCancelPlacement={onCancelPlacement}
            onMoveRing={() => onMoveRing(i)}
            mapOff={mapOff}
            actionRef={(el) => {
              cardActionRefs.current[i] = el;
            }}
          />
        ))}
      </section>

      <section aria-label="Trail map" className="ct-map flex flex-col gap-3">
        {/* Plain text, not a live region: the hint below (role="status") is
            the single announcer — two live regions were double-announcing
            the same sentences (e.g. "All 3 rings are down"). Every state
            shown here is also announced via the hint or a focus move. */}
        <p className="text-sm text-fg">
          {revealed
            ? theme.map.statusDone
            : allRingsPlaced
              ? evidenceOverlap?.polygon
                ? theme.map.statusReadyCross
                : theme.map.statusReadyNoCross
              : `Rings placed: ${ringsPlacedCount} of 3`}
        </p>
        <div className="relative">
          {/* WebGL2 fix: the same containment GeoDetective uses. Without
              this boundary, a device with no WebGL2 made the map
              constructor throw straight to the app crash reporter and
              replaced the whole screen with a reload card that could
              never succeed. The boundary swaps in the "map pictures are
              off" line and keeps the screen — sightings, status, hint,
              and header controls — alive. Cold Trail passes its own
              truthful off-line (its only input is the map, so the
              GeoDetective "guesses still work" promise would be false
              here) and mirrors LoopScreen's map-off state: a tile
              failure or a boundary failure takes the map off for the
              rest of this visit and disarms ring placement. */}
          {mapOff ? (
            <LoopMapOffLine copy={TILE_FALLBACK_COPY.coldTrailMapOff} />
          ) : (
          <LoopMapBoundary
            onFailed={handleMapFailed}
            fallback={<LoopMapOffLine copy={TILE_FALLBACK_COPY.coldTrailMapOff} />}
          >
          <LoopMap
            guesses={[]}
            target={{ lon: caseData.hideout.lon, lat: caseData.hideout.lat }}
            finished={revealed}
            unit={hideoutUnit}
            freeTap
            onTilesFailed={handleMapFailed}
            onMapTap={onMapTap}
            evidenceRings={evidenceRings}
            evidenceMarks={evidenceMarks}
            evidenceOverlap={evidenceOverlap}
            mapLabel={
              placingNow
                ? `Cold Trail map — placing the ring for sighting ${placing! + 1}. Tap the map where you think the ring goes, or press Enter to plant it at the map center, then use arrow keys to move it.`
                : theme.map.ariaLabel
            }
            placementActive={placingNow}
            onPlacementTap={onPlacementTap}
            placementDraft={draft}
            onPlacementDrag={onPlacementDrag}
            onPlacementNudge={onPlacementNudge}
            onSelectPlace={() => {}}
            onEmptyTap={() => {}}
          />
          </LoopMapBoundary>
          )}
          {placingNow && !mapOff && draft === null ? (
            <>
              {/* Armed-map signal: dashed gold border while waiting for the
                  first tap. Static (no pulse) — reduced-motion safe. The hint
                  banner carries the meaning; this is aria-hidden. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-xl border-2 border-dashed border-[#C9A227]"
              />
              {/* Touch devices have no crosshair cursor: a decorative reticle
                  at map center orients the eye. Taps land where the finger
                  lands, not at the reticle. */}
              {isCoarsePointer ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl text-[#C9A227]"
                >
                  ⊕
                </div>
              ) : null}
            </>
          ) : null}
        </div>
        {hint ? (
          <div className="flex items-center justify-between gap-3">
            <p role="status" data-testid="map-hint" className="text-sm text-fg">
              {hint}
            </p>
            {placingNow ? (
              <Button
                type="button"
                variant="ghost"
                data-testid="cancel-placement-banner-btn"
                onClick={onCancelPlacement}
                className="min-h-[44px] shrink-0 px-3 text-sm underline"
              >
                Cancel
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>
      </div>

      {!revealed ? (
        <p className="mode-surface mt-6 rounded-[18px] border px-3 py-2 text-xs text-muted" aria-hidden="true">
          <span className="text-gold-ink">gold ring</span>&thinsp;=&thinsp;{theme.map.legendRing}
          {placingNow ? (
            <>
              &ensp;·&ensp;<span className="text-gold-ink">dashed ring</span>&thinsp;=&thinsp;{theme.map.legendDraft}
            </>
          ) : null}
          &ensp;·&ensp;{allRingsPlaced && !evidenceOverlap?.polygon ? (
            <>{theme.map.legendNoCross}</>
          ) : (
            <>{theme.map.legendCross}</>
          )}
        </p>
      ) : null}

      {pending && !revealed ? (
        <InterceptConfirm theme={theme} onConfirm={onConfirmIntercept} onCancel={() => setPending(null)} />
      ) : null}

      {revealed && verdict && progress.scoreKm !== null ? (
        <section
          aria-label="Case result"
          data-testid="coldtrail-reveal"
          className="mode-card mt-6 p-5"
        >
          <p className="text-[11px] tracking-wider text-muted uppercase">{theme.reveal.eyebrow}</p>
          <h2 ref={resultHeadingRef} tabIndex={-1} className="mode-title mt-1 text-2xl font-semibold text-fg">{verdict.title}</h2>
          <p className="mt-2 text-fg">
            {theme.reveal.targetLine(caseData.hideout.name)}
          </p>
          {caseData.hideout.countryName ? (
            <div className="mt-2" data-testid="coldtrail-reveal-flag">
              <p className="flex items-center gap-2 text-fg">
                <span>The trail ended in {caseData.hideout.countryName}.</span>
                <FlagImg flagKey={caseData.hideout.flagKey} className="h-6" />
              </p>
              {caseData.hideout.flagKey && flagEntry(caseData.hideout.flagKey) ? (
                <p className="mt-1 text-sm text-muted">
                  {flagEntry(caseData.hideout.flagKey)!.story}
                </p>
              ) : null}
            </div>
          ) : null}
          <p className="mt-1 text-muted">
            {theme.reveal.missLine(formatLength(progress.scoreKm, hideoutUnit))} {verdict.line}
          </p>
          <p className="mt-2 text-sm text-muted">{theme.reveal.closing}</p>
          <Button
            type="button"
            data-testid="next-case-btn"
            onClick={onNextCase}
            className="mt-4 min-h-[48px] w-full text-base"
          >
            {theme.reveal.nextButton}
          </Button>
        </section>
      ) : null}
      {/* End game choice dialog (PT-2): the GeoDetective
          alertdialog mechanics — focus moves into the dialog on
          open, Esc means "no change", and focus returns to the
          opener on a no-change close. Mid-case the player picks
          the in-flight case's fate; with the case revealed a
          single confirm ends the game. Either way the landing
          is the Map Games section. */}
      {endChoiceOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="coldtrail-end-game-title"
            aria-describedby="coldtrail-end-game-desc"
            data-testid="coldtrail-end-game-dialog"
            tabIndex={-1}
            ref={endGameDialogRef}
            className="mode-card w-full max-w-md p-5"
            onKeyDown={(e) =>
              alertDialogKeyDown(e, endGameDialogRef.current, document.activeElement, closeEndChoice)
            }
          >
            <h2 id="coldtrail-end-game-title" className="text-2xl text-fg">
              End the game?
            </h2>
            {!revealed ? (
              <>
                <p id="coldtrail-end-game-desc" className="mt-2 text-fg">
                  What about the case you're solving right now?
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button
                    variant="secondary"
                    data-testid="coldtrail-end-game-outright"
                    className="min-h-[48px] w-full"
                    onClick={() => finishEndGame(true)}
                  >
                    <span className="flex flex-col items-center">
                      <span>End this case too</span>
                      <span className="block text-sm opacity-80">
                        This case is over. It won't count as solved, and you can't resume it.
                      </span>
                    </span>
                  </Button>
                  <Button
                    variant="secondary"
                    data-testid="coldtrail-end-game-pause"
                    className="min-h-[48px] w-full"
                    onClick={() => finishEndGame(false)}
                  >
                    <span className="flex flex-col items-center">
                      <span>Pause this case</span>
                      <span className="block text-sm opacity-80">
                        This case waits for you, just as it is. You can resume it from Map Games.
                      </span>
                    </span>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p id="coldtrail-end-game-desc" className="mt-2 text-fg">
                  You'll head back to Map Games.
                </p>
                <div className="mt-4">
                  <Button
                    variant="secondary"
                    data-testid="coldtrail-end-game-confirm"
                    className="min-h-[48px] w-full"
                    onClick={() => finishEndGame(false)}
                  >
                    End game
                  </Button>
                </div>
              </>
            )}
            <Button
              variant="ghost"
              data-testid="coldtrail-end-game-keep-playing"
              className="mt-3 min-h-[44px]"
              onClick={closeEndChoice}
            >
              Keep playing
            </Button>
          </div>
        </div>
      ) : null}
      {/* The shared footer rides in the page shell, in page flow
          below the play surface — never over the map or the cards. */}
      </PageShell>
    </div>
  );
}
