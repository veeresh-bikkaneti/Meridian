/**
 * DetectiveHost.tsx — the signal/observer wiring around the pure
 * detective state machine (U5). Senior Mechanics Engineer pattern: the
 * machine (detective-state.ts) owns every decision; this host owns only
 * the environment — the speech player, dwell timers, pointer listeners,
 * DOM anchoring — and renders exactly the machine's view.
 *
 * Data discipline: the host receives ONLY the whitelisted props
 * (detective-host-props.ts) and translates prop CHANGES into machine
 * events. It never sees the puzzle, the clue file, a target, or an
 * evaluation — answer-blindness holds here by construction.
 *
 * Performance discipline: no per-frame work. Pointermove writes to a
 * ref; the pause check is a single timeout, not a rAF loop. Station
 * anchoring measures the clue card's rect on discrete changes (clue,
 * phase, resize, scroll) — never per frame. All animation is the rigs'
 * CSS (transform/opacity only).
 *
 * Stations:
 * - Watson's station is beside the ACTIVE clue card: the host anchors a
 *   fixed cluster to that card element's measured rect (the card whose
 *   aria-label names the latest revealed clue).
 * - Holmes's station is beside Watson during clue phases (same cluster).
 * - During guessing phases Holmes renders through a portal INTO the
 *   map container ([data-testid="loop-map"], the stable element LoopMap
 *   already renders), on his own transform wrapper at the dock — the
 *   U6 waypoint companion walks that wrapper to a berth beside the
 *   player's thinking pause (companion.ts owns the pause detection,
 *   berth geometry, and auto-kill decisions). Watson does NOT join
 *   him on the map: he holds his clue-card station through the whole
 *   guessing stretch (owner ruling 2026-11-07 — an earlier view table
 *   parked him in a bottom-left dock cluster inside the map, which is
 *   the defect the owner photographed on 2026-11-08). The dock
 *   cluster markup below stays only as the host fallback for a view
 *   that still asks for it. Portal target missing → the map cluster
 *   is not rendered (never overlap blindly).
 * - When the machine's view says hidden (sheet open / external speech /
 *   ring animation / OFF), nothing renders at all — absence is an
 *   unmount, so it lands in 0 ms, under the 100 ms ceiling.
 */

import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { guessPresentTarget } from "../clue-watchdog";
import { createPortal } from "react-dom";
import { CELEBRATE_LAYOUT, HolmesRig, WatsonRig } from "@/components/ui/DetectivePair";
import {
  initialDetectiveState,
  transition,
  viewForState,
  type DetectiveEffect,
  type DetectiveEvent,
  type DetectiveState,
  type DetectiveView,
} from "./detective-state";
import {
  createDetectiveSpeech,
  detectiveCanAutoPlay,
  type DetectiveSpeaker,
  type DetectiveSpeechPlayer,
} from "./detective-audio";
import {
  formatDegradation,
  readBatterySaver,
  readConnectionSignals,
  resolveDetectiveDegradation,
  watsonReplayCueVisible,
  REDUCED_MOTION_PAUSE_MS,
  type DetectiveDegradation,
} from "./detective-degradation";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { isEnabled } from "@/lib/flags";
import { VolumeX } from "lucide-react";
import {
  isSoundEnabled,
  onSoundChanged,
} from "@/game/audio/sfx";
import type { DetectiveHostProps } from "./detective-host-props";
import {
  berthFor,
  createAutoKillTracker,
  createPauseDetector,
  shouldRestartPauseTimer,
  type AutoKillTracker,
  type PauseDetector,
} from "./companion";
import {
  ANNOUNCEMENT_FIXED_ID,
  CASE_OPEN_WALK_MS,
  CASE_OPEN_WALK_START_OFFSET_PX,
  flankHolmesX,
  flankModeForCardLeft,
  GUTTER_BELOW_FIGURE_PX,
  GUTTER_CARD_GAP_PX,
  GUTTER_CHIP_BELOW_LISTEN_PX,
  shouldAnnounce,
  stationChipOffsetPx,
  stationHolmesOffsetPx,
  watsonWalkDurationMs,
  WATSON_WALK_FALLBACK_GRACE_MS,
} from "./watson-walk";
import "./detective.css";

export type { DetectiveHostProps };

/** Ring absence: the ring reveal plus its 1 s tail (council Q2 §8) —
 * the host times it; the machine only holds the flag. */
const RING_ABSENCE_MS = 2000;

/* -- waypoint companion constants (council Q2; logic in companion.ts) - */
/** Holmes's rendered box: the rig is 120×178 viewBox at 104 px tall. */
const HOLMES_BOX = { w: 70, h: 104 };
/** Dock inset from the map's bottom-left corner (Q2 §9). */
const DOCK_INSET = 12;
/** Watson's rendered box width at the shared 104 px figure height:
 * his rig is 134×140 viewBox, so 104 · 134/140 ≈ 99.5 — the
 * tap-Watson replay button is sized 100 px wide over his figure for
 * the same reason (detective.css). */
const WATSON_DOCK_W = 100;
/** Clear air between the two figures at the dock. */
const DOCK_GAP = 8;
/** Holmes's dock spot: BESIDE Watson, never behind him. The two used
 * to share one origin (both at DOCK_INSET), and Watson's wider box —
 * painted above Holmes's wrapper (dock z-index 5 vs auto) — hid
 * Holmes completely in every dock phase: the 2026-11-06 prod defect
 * ("Holmes and Watson is not in prod"). The berth solver receives
 * this same spot as its dock reference, so remote distances and
 * dock returns stay honest. */
/* Review cure (owner order): Holmes LEFT, Watson right at the dock
 * too — Holmes takes the inset spot, Watson stands beside him at
 * DOCK_INSET + HOLMES_BOX.w + DOCK_GAP (CSS .detective-host-dock-watson
 * + replay-dock left mirror this). Dock lifted above map attribution. */
const HOLMES_DOCK_X = DOCK_INSET;
const DOCK_BOTTOM = 28;
/* The station cluster gap (4 px) and the speaker chip's clear air
 * (8 px) — two of the three look-alike gaps (the dock gap is the
 * third) that stay distinct by name (PR A re-derivation) — are
 * owned by watson-walk.ts since PR B (STATION_GAP_PX /
 * CHIP_CLEAR_PX there), where the station offset functions that
 * consume them live and are unit-pinned. */
/** Reading-scroll clearance (#358): the station's figure height plus
 * a breath of air above the clue card — derived from HOLMES_BOX.h,
 * the same figure height every station offset below derives from. */
const STATION_CLEARANCE_PX = HOLMES_BOX.h + 12;
/** Walk speed: ~260 px/s, duration clamped 240–700 ms (Q2 §3). */
const WALK_PX_PER_S = 260;
const WALK_MIN_MS = 240;
const WALK_MAX_MS = 700;
/** Gesture exit to the dock: ~180 ms, accelerating ease-in (Q2 §6). */
const EXIT_MS = 180;
const EASE_OUT = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const EASE_IN = "cubic-bezier(0.55, 0.06, 0.68, 0.19)";
/** A move further than this from the pause point cancels a berth. */
const GESTURE_CANCEL_PX = 12;

type CompanionMode = "full" | "dock" | "killed";

/** Phases where the Listen button may show in tap speech mode (U9):
 * the clue phases (Watson reading / the thinking beat) and the
 * guessing phases that follow them. Endings, the case-open duet, and
 * the selection read itself never carry it. */
const LISTEN_PHASES: ReadonlySet<string> = new Set([
  "READING",
  "THINKING_BEAT",
  "SEARCH_IDLE",
  "SEARCH_AREA",
]);

interface StationAnchor {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The session's first case gets the bench + instruction duet; every
 * later case opens straight onto the clues (plan of record §2: bench
 * and intro on first entry only). Module scope = one page session. */
let introPlayedThisSession = false;

export interface DetectiveHostCallbacks {
  /** The pair presented clue card `n` (1-based): the screen reveals
   * cards up to the highest n reported (one at a time on a deal). */
  onCluePresented?: (n: number) => void;
  /** True while a clue read waits for the player's tap (tap speech
   * mode). The screen's clue watchdog treats that wait as no stall. */
  onReadHeldChange?: (held: boolean) => void;
}

export default function DetectiveHost(
  props: DetectiveHostProps & DetectiveHostCallbacks,
): ReactElement | null {
  const { caseIndex, cluesRevealed, status, sheetOpen, lastGuessPlaceId, freshDeal, answerPlaceId, selectedPlaceId, pitySpeech } = props;
  const onCluePresentedRef = useRef(props.onCluePresented);
  onCluePresentedRef.current = props.onCluePresented;
  const onReadHeldChangeRef = useRef(props.onReadHeldChange);
  onReadHeldChangeRef.current = props.onReadHeldChange;
  /** The highest clue card the pair has presented this case. Anchors
   * (Watson's station, the flank slot) follow it, not the game's raw
   * count, so Watson stands at the card he is actually reading. */
  const [presentedClue, setPresentedClue] = useState<number>(() =>
    freshDeal ? 1 : cluesRevealed,
  );
  const presentClue = (n: number) => {
    setPresentedClue((prev) => (n > prev ? n : prev));
    onCluePresentedRef.current?.(n);
  };
  const anchorClue = Math.max(1, Math.min(presentedClue, cluesRevealed));
  /** Moment-line bubble (beat-me, together, truce). */
  const [caption, setCaption] = useState<{ who: "holmes" | "watson"; text: string } | null>(null);
  const captionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** stopSpeech effects flush the player; that flush's drain is not the
   * ladder's speechEnded (the machine already moved on). */
  const suppressDrainRef = useRef(false);

  /* -- machine instance: ref-held state, React state only for the view */
  const machineRef = useRef<DetectiveState>(initialDetectiveState());
  const [view, setView] = useState<DetectiveView>(() => viewForState(machineRef.current));

  /* -- staging rework (PR A, hostsStaging flag) ----------------------
   * Stage machine, host-local and monotonic per case:
   * bench (both seated, coffee + watch, during CASE_OPEN — before the
   * case's questions load) -> standing (bench board faded, Watson at
   * his station, Holmes standing in the slot) -> entering (first map
   * interaction: Holmes walks onto the map, the slot collapses) ->
   * gone (slot unmounted, zero height — no reserved strip remains).
   * With the flag off none of this renders and every placement below
   * is exactly the shipped behaviour. Staging reads ONLY the flag,
   * the machine's view, and the degradation matrix — no new props,
   * so the answer-blindness whitelist is untouched. */
  const stagingOn = isEnabled("hostsStaging");
  /* Flank (STAGE): Holmes's frozen slot at the clue card + the
   * Listen first-tap cure. A sub-flag of the staging: it acts
   * only when hostsStaging is also on — flag-off is today's
   * proven behaviour, in every branch below. */
  const flankOn = stagingOn && isEnabled("detectiveFlank");
  /* Carry-in (f) cure: a RESUMED case's questions are already loaded,
   * so the bench beat must not flash — the stage starts at "standing"
   * whenever this mount is not a fresh deal, here and on case change
   * below. (Before this cure the stage initialised to "bench"
   * regardless of the resumed phase.) */
  const [stagingStage, setStagingStage] = useState<
    "bench" | "standing" | "entering" | "gone"
  >(() => (freshDeal ? "bench" : "standing"));
  const stagingStageRef = useRef(stagingStage);
  stagingStageRef.current = stagingStage;
  const entryPendingRef = useRef(false);
  /* Cure C2: a map interaction during "bench" records entry intent
   * here instead of jumping bench -> entering mid-duet; the entry
   * proceeds when the stage reaches "standing". */
  const entryIntentRef = useRef(false);
  /* Cure C9: the entry walk's rAF handle, cancelled on unmount. */
  const entryRafRef = useRef<number | null>(null);
  const holmesEntered =
    !stagingOn || stagingStage === "entering" || stagingStage === "gone";

  /* -- Watson walks (PR B, watsonWalk flag; staging council Q3) -----
   * The WALKING state of the pair's host machine (PR A's stage
   * machine is the precedent for host-local states): when a clue
   * speak effect arrives, Watson WALKS the reserved gutter from the
   * previous card's centre to the new card's centre — a one-
   * dimensional vertical path, because every clue card shares the
   * column's left and width, so the gutter's x never changes. The
   * pure arithmetic (duration band, gutter derivation, announcement
   * gate) lives in watson-walk.ts; this block owns the environment:
   * the measured anchors, the cluster's transform transition, and
   * the arrival signals (transitionend + a timeout fallback).
   *
   * Speech gating: in auto speech mode the clue read is HELD
   * host-side and enqueued only on arrival — the machine stays in
   * READING until the read actually plays and drains, so the ladder
   * can never run ahead of the walker. In tap/off modes the read is
   * enqueued immediately (the shipped ladder timing is untouched)
   * and the walk is visual only. Reduced motion (walkMode "cut") or
   * a resource-constrained device (dock-only companion) never walks:
   * instant placement + immediate read, per the council's edge rule.
   *
   * This is a SECOND, parallel walker (carry-in a, named decision):
   * Holmes's walker above is 2-D map geometry — holmesXY, a walk
   * timer, and the berth solver's dock/berth/hide outcomes — while
   * Watson's is 1-D gutter travel between measured card anchors
   * whose arrival gates speech. Extracting a generic walker would
   * refactor Holmes's proven engine to share almost nothing.
   *
   * With watsonWalk off (the kill-switch) none of this runs: the
   * clue speak enqueues at reveal and Watson teleports with the
   * anchor — exactly the PR A behaviour. */
  const walkOn = stagingOn && isEnabled("watsonWalk");
  const walkOnRef = useRef(walkOn);
  walkOnRef.current = walkOn;
  const [watsonWalking, setWatsonWalking] = useState(false);
  const watsonWalkingRef = useRef(false);
  watsonWalkingRef.current = watsonWalking;
  /** True while the current walk holds its clue read host-side. */
  const [watsonWalkGated, setWatsonWalkGated] = useState(false);
  const [watsonWalkOffsetY, setWatsonWalkOffsetY] = useState(0);
  const [watsonWalkMs, setWatsonWalkMs] = useState(0);
  /** Generation counter: every walk start / arrival / cancel bumps
   * it, so a stale transitionend, timer, or rAF from a superseded
   * walk can never release (or re-release) a read. */
  const walkGenRef = useRef(0);
  const watsonWalkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const walkRafRef = useRef<number | null>(null);
  /** The clue read held until arrival (auto mode only). */
  const heldClueRef = useRef<{ kind: "clue"; clueIndex: number } | null>(null);
  /** The current walk's destination centre (viewport coords). */
  const walkTargetCentreRef = useRef<number | null>(null);
  /** The centre of the card Watson last arrived at (or was placed
   * at instantly) — the next walk starts from here. */
  const prevStationCentreRef = useRef<number | null>(null);
  /** The first clue walk of a case is the case-open walk (the only
   * walk the announcement may ride). Reset per case below. */
  const firstWalkOfCaseRef = useRef(true);
  /** Announcements spoken this session (host mount) — cap 2. */
  const announceCountRef = useRef(0);
  /** A held read was dropped by a sheet-open cancellation: when the
   * sheet closes, the ladder is advanced past the skipped read so
   * it can never stall waiting for a drain that will not come —
   * and the read itself never fires late. */
  const deferredDrainRef = useRef(false);
  /* Review cure: the held clue read itself, stashed on sheet-open
   * cancel and enqueued on sheet close — clues 2-5 must not go
   * silent with ack/decode mismatched (fake drain removed). */
  const deferredClueRef = useRef<{ kind: "clue"; clueIndex: number } | null>(null);
  /* Walk machinery entry points (defined with the speech player
   * below; runEffect and the transitionend handler reach them via
   * these refs, the dispatchRef pattern). */
  const walkBeginRef = useRef<
    (clueRef: { kind: "clue"; clueIndex: number }) => boolean
  >(() => false);
  const arriveWatsonRef = useRef<(gen: number) => void>(() => {});
  const cancelWatsonWalkRef = useRef<(deferDrain: boolean) => void>(
    () => {},
  );
  const viewRef = useRef(view);
  viewRef.current = view;

  /* -- degradation (U9, §2.5): signals in, pure matrix decides --------
   * Reduced motion comes from the shared hook; Save-Data / memory are
   * probed once in the card-film pattern; the battery verdict arrives
   * async where getBattery exists (null = no signal); sound and the
   * player's autoplay verdict are re-read as they change (the 1 Hz
   * sound poll below keeps soundOn current). The matrix itself is
   * detective-degradation.ts — this block only gathers its inputs. */
  const reducedMotion = usePrefersReducedMotion();
  const [connSignals] = useState(readConnectionSignals);
  const [batterySaver, setBatterySaver] = useState<boolean | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  useEffect(() => {
    let live = true;
    void readBatterySaver((saver) => {
      if (live) setBatterySaver(saver);
    }).then((saver) => {
      if (live) setBatterySaver(saver);
    });
    return () => {
      live = false;
    };
  }, []);
  const degradation: DetectiveDegradation = resolveDetectiveDegradation({
    reducedMotion,
    saveData: connSignals.saveData,
    deviceMemory: connSignals.deviceMemory,
    batterySaver,
    soundOn,
    autoSpeechAllowed: detectiveCanAutoPlay(),
  });
  const degradationRef = useRef(degradation);
  degradationRef.current = degradation;
  const degradationAttr = formatDegradation(degradation);

  /* -- speech player -------------------------------------------------- */
  const [speakingWho, setSpeakingWho] = useState<DetectiveSpeaker | null>(null);
  const speakingWhoRef = useRef<DetectiveSpeaker | null>(null);
  const playerRef = useRef<DetectiveSpeechPlayer | null>(null);
  const dwellTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ringTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // dispatch/runEffect are plain per-render closures over refs (the
  // machine, player, and timers all live in refs, so a fresh closure is
  // always current); effects and listeners reach them via dispatchRef.
  const runEffect = (effect: DetectiveEffect) => {
    if (effect.type === "presentClue") {
      presentClue(effect.clueIndex);
      return;
    }
    if (effect.type === "continue") {
      queueMicrotask(() => dispatchRef.current({ type: "speechEnded" }));
      return;
    }
    if (effect.type === "stopSpeech") {
      // The pin wins the voice: a walk-held read is dropped, the
      // current clip stops, the queue flushes — silently for the
      // ladder (the machine is already past the cut). A sheet-open
      // cancel may have deferred a drain; this cut owns the next
      // drain, so that deferred one must not also fire.
      deferredDrainRef.current = false;
      cancelWatsonWalkRef.current(false);
      suppressDrainRef.current = true;
      try {
        playerRef.current?.stopAll();
      } finally {
        suppressDrainRef.current = false;
      }
      return;
    }
    if (effect.type === "caption") {
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
      setCaption({ who: effect.who, text: effect.text });
      captionTimerRef.current = setTimeout(() => {
        captionTimerRef.current = null;
        setCaption(null);
      }, effect.ms);
      return;
    }
    if (effect.type === "speak") {
      // PR B: a clue read may be held by Watson's walk (arrival-
      // gated). beginWatsonWalk returns true only when it took the
      // read; every other speak — and every clue when the walk is
      // off, instant, or visual-only — enqueues exactly as shipped.
      if (
        effect.ref.kind === "clue" &&
        walkBeginRef.current(effect.ref)
      ) {
        return;
      }
      playerRef.current?.enqueue(effect.ref);
      return;
    }
    // dwell: the host owns the timer; the machine stays timer-free.
    if (dwellTimerRef.current) clearTimeout(dwellTimerRef.current);
    dwellTimerRef.current = setTimeout(() => {
      dwellTimerRef.current = null;
      dispatchRef.current({ type: "beatElapsed" });
    }, effect.beatMs);
  };
  const dispatch = (event: DetectiveEvent) => {
    const { state, view: nextView, effects } = transition(machineRef.current, event);
    machineRef.current = state;
    viewRef.current = nextView;
    setView(nextView);
    for (const effect of effects) runEffect(effect);
  };
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  /* -- Watson walk machinery (PR B) -----------------------------------
   * beginWatsonWalk runs from runEffect (above, via walkBeginRef):
   * it returns TRUE when it took ownership of the clue read (auto
   * mode, animated, unconstrained) — the read is then enqueued by
   * arriveWatson and by nothing else. It returns FALSE for the
   * shipped path (flag off, instant placement, tap/off visual-only
   * walks): the caller enqueues immediately. */

  /** The active clue card's vertical centre, measured from the DOM
   * the same way the station anchor is measured (discrete events
   * only — walk starts are discrete). Null when no card is on the
   * page yet: the walk cannot start, so the read is never held. */
  const measureClueCentre = (clueIndex: number): number | null => {
    const card = document.querySelector(
      `article[aria-label^="Clue ${clueIndex}:"]`,
    );
    if (!card) return null;
    const rect = card.getBoundingClientRect();
    return rect.top + rect.height / 2;
  };

  const arriveWatson = (gen: number) => {
    if (walkGenRef.current !== gen) return;
    walkGenRef.current += 1; // consume: transitionend vs timer, first wins
    if (watsonWalkTimerRef.current) {
      clearTimeout(watsonWalkTimerRef.current);
      watsonWalkTimerRef.current = null;
    }
    if (walkRafRef.current) {
      cancelAnimationFrame(walkRafRef.current);
      walkRafRef.current = null;
    }
    setWatsonWalking(false);
    setWatsonWalkGated(false);
    setWatsonWalkMs(0);
    setWatsonWalkOffsetY(0);
    prevStationCentreRef.current = walkTargetCentreRef.current;
    const held = heldClueRef.current;
    heldClueRef.current = null;
    // Arrival releases the held read — and ONLY arrival does. The
    // player's drain after this read is the ladder's real
    // speechEnded (the suppression in onSpeakingChange lifts with
    // heldClueRef now null).
    if (held) playerRef.current?.enqueue(held);
  };
  arriveWatsonRef.current = arriveWatson;

  /** Cancel the walk (sheet opened mid-walk; the case ended or
   * changed mid-walk). The figure's placement completes instantly —
   * he IS at the target card when the pair reappears — and a held
   * read is dropped, never fired late. `deferDrain` is the sheet
   * path only: the machine is still waiting in READING there, so
   * the sheet-close effect advances the ladder past the skipped
   * read; on a case ending the machine has already moved on and
   * no drain is owed. */
  const cancelWatsonWalk = (deferDrain: boolean) => {
    if (!watsonWalkingRef.current && !heldClueRef.current) return;
    walkGenRef.current += 1;
    if (watsonWalkTimerRef.current) {
      clearTimeout(watsonWalkTimerRef.current);
      watsonWalkTimerRef.current = null;
    }
    if (walkRafRef.current) {
      cancelAnimationFrame(walkRafRef.current);
      walkRafRef.current = null;
    }
    setWatsonWalking(false);
    setWatsonWalkGated(false);
    setWatsonWalkMs(0);
    setWatsonWalkOffsetY(0);
    prevStationCentreRef.current = walkTargetCentreRef.current;
    if (heldClueRef.current) {
      if (deferDrain) {
        deferredClueRef.current = heldClueRef.current;
        deferredDrainRef.current = true;
      }
      heldClueRef.current = null;
    }
  };
  cancelWatsonWalkRef.current = cancelWatsonWalk;

  const beginWatsonWalk = (clueRef: { kind: "clue"; clueIndex: number }): boolean => {
    if (!walkOnRef.current) return false;
    const deg = degradationRef.current;
    const isCaseOpenWalk = firstWalkOfCaseRef.current;
    firstWalkOfCaseRef.current = false;
    const target = measureClueCentre(clueRef.clueIndex);
    const instant =
      deg.walkMode === "cut" || deg.companionMode === "dock-only";
    if (instant || target === null) {
      // Instant placement + immediate read (council edge rule), or
      // no card to walk to: the shipped timing, untouched.
      if (target !== null) prevStationCentreRef.current = target;
      return false;
    }
    /* The walk's start is the PREVIOUS clue card's centre, measured
     * now in the same viewport frame as the target. The remembered
     * station centre is in the viewport coords of whenever it was
     * stored — the case-open reading scroll moves the page after
     * that, so reusing it put the clue-2 walk's start hundreds of
     * px off-screen below the fold (PT-1: with no post-guess scroll
     * left to mask it, Watson walked entirely off-screen). */
    const startCentre =
      measureClueCentre(clueRef.clueIndex - 1) ??
      prevStationCentreRef.current;
    const fromBench = isCaseOpenWalk || startCentre === null;
    const offsetY = fromBench
      ? -CASE_OPEN_WALK_START_OFFSET_PX
      : startCentre - target;
    const durationMs = fromBench
      ? CASE_OPEN_WALK_MS
      : watsonWalkDurationMs(offsetY);
    const gated = deg.speechMode === "auto";
    // The held read is installed BEFORE any stopAll below, so the
    // stop's drain signal is suppressed by onSpeakingChange's held
    // check — the ladder must not advance on a flush.
    heldClueRef.current = gated ? clueRef : null;
    walkTargetCentreRef.current = target;
    // Clue advance mid-read (or mid-walk): the current speech stops
    // and the queue flushes; the new read waits for arrival.
    if (speakingWhoRef.current) playerRef.current?.stopAll();
    if (watsonWalkTimerRef.current) clearTimeout(watsonWalkTimerRef.current);
    if (walkRafRef.current) cancelAnimationFrame(walkRafRef.current);
    const gen = ++walkGenRef.current;
    setWatsonWalkGated(gated);
    setWatsonWalkMs(0);
    setWatsonWalkOffsetY(offsetY);
    setWatsonWalking(true);
    // The announcement rides the CASE-OPEN walk only (cap 2 per
    // session; clue 2+ walks are silent). It is enqueued to the
    // player, so it plays DURING the walk; the held clue read is
    // host-side, so the announcement can never block it, and its
    // drain is suppressed while the read is held.
    if (
      shouldAnnounce({
        isCaseOpenWalk,
        announcedThisSession: announceCountRef.current,
        speechMode: deg.speechMode,
      })
    ) {
      announceCountRef.current += 1;
      playerRef.current?.enqueue({
        kind: "fixed",
        id: ANNOUNCEMENT_FIXED_ID,
      });
    }
    /* Two frames, not one: the start offset above must PAINT before
     * the transition to 0 is armed, or the browser batches both
     * style writes into one commit and no transition runs — Watson
     * stands at the destination for the whole walk (a teleport the
     * walk gate caught at tablet width). The first frame runs
     * before that paint; the second runs after it. */
    walkRafRef.current = requestAnimationFrame(() => {
      if (walkGenRef.current !== gen) return;
      walkRafRef.current = requestAnimationFrame(() => {
        walkRafRef.current = null;
        if (walkGenRef.current !== gen) return;
        setWatsonWalkMs(durationMs);
        setWatsonWalkOffsetY(0);
      });
    });
    watsonWalkTimerRef.current = setTimeout(
      () => arriveWatsonRef.current(gen),
      durationMs + WATSON_WALK_FALLBACK_GRACE_MS,
    );
    return gated;
  };
  walkBeginRef.current = beginWatsonWalk;

  useEffect(() => {
    const player = createDetectiveSpeech({
      caseIndex,
      onSpeakingChange: (who) => {
        setSpeakingWho(who);
        speakingWhoRef.current = who;
        if (who === null) {
          // PR B: while a clue read is held by the walk, a drain is
          // NOT the ladder's speechEnded — it is the announcement
          // finishing, or a stopAll flush (mute / mid-read advance).
          // The real drain comes after arrival releases the read.
          // The same holds while a drain is DEFERRED (sheet opened
          // mid-walk and dropped the held read): the cancel cleared
          // heldClueRef, so without this second guard the
          // announcement's own drain would advance the ladder during
          // the sheet and the ack would play behind it. The
          // sheet-close effect consumes deferredDrainRef and
          // dispatches the one real speechEnded itself.
          if (heldClueRef.current || deferredDrainRef.current) return;
          if (suppressDrainRef.current) return;
          dispatchRef.current({ type: "speechEnded" });
        }
      },
    });
    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
    // Created once per host mount; case changes go through setCaseIndex.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sound toggle-off stops speech immediately (PR C, council Q6): the
  // host SUBSCRIBES to the sound module's change listeners —
  // setSoundEnabled notifies synchronously, so a mute from any surface
  // (the screen's SoundToggle, the pair chip below, or a tap on
  // Holmes) stops the current clip and flushes the queued pair lines
  // in the SAME event, through the player's stopAll (its currentStop
  // path). This replaces the old 1 Hz poll, which leaked up to a
  // second of speech after a mute tap. Unmute never resumes a stopped
  // line: stopAll cleared the queue and nothing re-enqueues it. The
  // same subscription keeps the degradation's soundOn input current
  // (U9) and drives the muted badge below.
  useEffect(() => {
    setSoundOn(isSoundEnabled());
    return onSoundChanged((on) => {
      setSoundOn(on);
      if (!on) playerRef.current?.stopAll();
    });
  }, []);

  // The player's speech mode follows the degradation (U9): in "tap"
  // mode its queue drains silently while holding the clue sequence;
  // in "off" it holds nothing; "auto" is the U5 behaviour.
  useEffect(() => {
    playerRef.current?.setSpeechMode(degradation.speechMode);
  }, [degradation.speechMode]);
  useEffect(() => {
    onReadHeldChangeRef.current?.(degradation.speechMode === "tap");
    return () => onReadHeldChangeRef.current?.(false);
  }, [degradation.speechMode]);

  // Unmount: timers die with the host.
  useEffect(() => {
    return () => {
      if (dwellTimerRef.current) clearTimeout(dwellTimerRef.current);
      if (ringTimerRef.current) clearTimeout(ringTimerRef.current);
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    };
  }, []);

  /* -- prop changes → machine events (the observer wiring) ------------ */

  // Case open / case change: reset the ladder and read the latest clue.
  const seenCaseRef = useRef<number | null>(null);
  useEffect(() => {
    if (seenCaseRef.current === caseIndex) return;
    seenCaseRef.current = caseIndex;
    // A new case restarts every prop-diff tracker, so an identical
    // first guess / status / clue count in the new case still fires.
    seenCluesRef.current = cluesRevealed;
    seenGuessRef.current = lastGuessPlaceId;
    seenStatusRef.current = status;
    seenSheetRef.current = sheetOpen;
    machineRef.current = initialDetectiveState();
    const fresh = viewForState(machineRef.current);
    viewRef.current = fresh;
    setView(fresh);
    // Bench + intro duet: the session's first fresh case only.
    const intro = freshDeal && !introPlayedThisSession;
    if (intro) introPlayedThisSession = true;
    setStagingStage(intro ? "bench" : "standing");
    setPresentedClue(freshDeal ? 1 : cluesRevealed);
    if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    captionTimerRef.current = null;
    setCaption(null);
    entryPendingRef.current = false;
    /* Carry-in (e): entry intent recorded during a previous case's
     * bench must not fire into this case — reset it with the other
     * per-case entry state. */
    entryIntentRef.current = false;
    /* PR B: the walk restarts per case (the announcement's
     * case-open walk is this case's first clue walk); the session
     * announcement count is NOT reset — the cap is per session. */
    walkGenRef.current += 1;
    if (watsonWalkTimerRef.current) {
      clearTimeout(watsonWalkTimerRef.current);
      watsonWalkTimerRef.current = null;
    }
    if (walkRafRef.current) {
      cancelAnimationFrame(walkRafRef.current);
      walkRafRef.current = null;
    }
    heldClueRef.current = null;
    deferredClueRef.current = null;
    deferredDrainRef.current = false;
    prevStationCentreRef.current = null;
    firstWalkOfCaseRef.current = true;
    setWatsonWalking(false);
    setWatsonWalkGated(false);
    setWatsonWalkMs(0);
    setWatsonWalkOffsetY(0);
    playerRef.current?.stopAll();
    playerRef.current?.setCaseIndex(caseIndex);
    // Case open FIRST (U8): on a fresh deal the machine starts the
    // instruction duet; the clue below then pends behind it (the
    // machine's pending pattern) instead of racing it. A resumed case
    // skips the duet. freshDeal flips false after the first guess, but
    // the seenCase guard above makes this effect once-per-case, so the
    // value read here is the one from the case's first render.
    dispatch({ type: "caseOpened", freshDeal, intro, openTarget: cluesRevealed });
    if (cluesRevealed >= 1) {
      // A fresh deal opens its starting clues one at a time from
      // clue 1 (the machine's opening sequence); a resumed case
      // re-reads only the clue it stands on.
      dispatch({ type: "clueUnlocked", clueIndex: freshDeal ? 1 : cluesRevealed });
    }
    // cluesRevealed at case-open time is the starting rung; later
    // increments arrive through the clue effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseIndex, freshDeal]);

  // The player's own latest pick → selection read. Ring absence timed
  // here. ORDER MATTERS: a guess commit changes lastGuessPlaceId and
  // cluesRevealed in the SAME render, and effects run in declaration
  // order — the guess must reach the machine FIRST, while it is still
  // in a SEARCH phase. The clue effect below then lands its
  // clueUnlocked inside SELECTION_READ, where the machine stores it as
  // the pending clue and bridges via ASK_NEXT. (Reversed, the clue
  // would start READING and the selection read would be swallowed.)
  const seenGuessRef = useRef<string | null>(null);
  useEffect(() => {
    if (!lastGuessPlaceId || lastGuessPlaceId === seenGuessRef.current) return;
    seenGuessRef.current = lastGuessPlaceId;
    // PR 2a cure 3 (the tap-mode silent guess): the guess read this
    // dispatch emits is the kid's own confirm tap made audible, so
    // the player is armed for exactly this synchronous dispatch —
    // every speak effect it produces is the guess read, and nothing
    // else enqueues inside the window. In tap mode the armed refs
    // play for real instead of resolving as skipped; the drain
    // accounting is untouched (this dispatch's read drains through
    // the ordinary onSpeakingChange path like any other).
    // A pin during the opening opens ONE more starting card, not the
    // whole deal (owner, 2026-11-11: clues open one at a time). The
    // clue the guess just unlocked waits for its own read.
    presentClue(guessPresentTarget(presentedClue, cluesRevealed));
    playerRef.current?.armGuessRead();
    dispatch({ type: "guessConfirmed", placeId: lastGuessPlaceId });
    playerRef.current?.disarmGuessRead();
    if (ringTimerRef.current) clearTimeout(ringTimerRef.current);
    ringTimerRef.current = setTimeout(() => {
      ringTimerRef.current = null;
      dispatchRef.current({ type: "ringAnimationEnded" });
    }, RING_ABSENCE_MS);
  }, [lastGuessPlaceId, dispatch]);

  // New clue revealed mid-case (after a guess): remember it — the
  // machine bridges through the selection read + ASK_NEXT itself.
  const seenCluesRef = useRef(cluesRevealed);
  useEffect(() => {
    if (seenCluesRef.current === cluesRevealed) return;
    seenCluesRef.current = cluesRevealed;
    if (seenCaseRef.current !== caseIndex) return; // case effect owns it
    dispatch({ type: "clueUnlocked", clueIndex: cluesRevealed });
  }, [cluesRevealed, caseIndex, dispatch]);

  // Case endings, from the game's own status.
  const seenStatusRef = useRef(status);
  useEffect(() => {
    if (seenStatusRef.current === status) return;
    seenStatusRef.current = status;
    // The answer's id (U8) crosses only here, on the solve, and only
    // because the props builder already gated it to the post-solve
    // reveal (it is null unless status is "won" — the same commit that
    // flips status supplies it). The machine stores it for DEBRIEF
    // and reads it nowhere else.
    if (status === "won") dispatch({ type: "caseSolved", answerPlaceId });
    else if (status === "lost") dispatch({ type: "caseFailed" });
  }, [status, dispatch, answerPlaceId]);

  // Pity lines (FW-09.11): enqueue as queue asides — same sequential
  // queue as every pair line (never over a guess read), but no machine
  // drain, so FAIL_READ / the clue ladder never advance on a pity line.
  // Declared after the case-open and status effects so an offer queues
  // behind the loss read and Holmes's open line behind the clue chain.
  const seenPityNonceRef = useRef<number | null>(null);
  useEffect(() => {
    if (!pitySpeech || pitySpeech.nonce === seenPityNonceRef.current) return;
    seenPityNonceRef.current = pitySpeech.nonce;
    playerRef.current?.enqueueAside(
      { kind: "fixed", id: pitySpeech.id },
      pitySpeech.gesture,
    );
  }, [pitySpeech]);

  // Bottom sheet overlay flag.
  const seenSheetRef = useRef(sheetOpen);
  useEffect(() => {
    if (seenSheetRef.current === sheetOpen) return;
    seenSheetRef.current = sheetOpen;
    dispatch({ type: sheetOpen ? "sheetOpened" : "sheetClosed" });
    // The pair stays visible under the sheet (2026-11-10), so a
    // berthed Holmes walks home to the dock when the sheet opens:
    // the player is answering the sheet, not pausing over the map.
    if (sheetOpen && berthedRef.current) exitToDockRef.current(false);
  }, [sheetOpen, dispatch]);

  // The player's current pick → the selection read (PR 2a cure: the
  // machine's selectionNamed event had no production dispatcher —
  // Holmes stayed silent from the pick until the guess was spent).
  // One dispatch per pick LANDING: a change to a new non-null id.
  // Re-renders with the same pick, and the pick clearing (cancel /
  // confirm), dispatch nothing — the machine dedups re-names itself,
  // and a confirmed guess rides guessConfirmed, never this path.
  // ORDER: this effect is declared AFTER the sheet effect above on
  // purpose — a pick always arrives WITH the sheet opening (same
  // render), so sheetOpened lands first; the machine stores the pick
  // as its pending selection (sheetOpened never discards it) and the
  // read then waits for the clue chain exactly as designed.
  const seenPickRef = useRef<string | null>(null);
  useEffect(() => {
    if (!selectedPlaceId || selectedPlaceId === seenPickRef.current) return;
    seenPickRef.current = selectedPlaceId;
    // Same window as a guess confirm: the ack that follows the place
    // name is gesture speech, so tap mode plays it instead of holding
    // it on the clue's Listen chain.
    playerRef.current?.armGuessRead();
    dispatch({ type: "selectionNamed", placeId: selectedPlaceId });
    playerRef.current?.disarmGuessRead();
  }, [selectedPlaceId, dispatch]);

  /* PR B: the sheet opening mid-walk cancels the walk (the council's
   * stale-read condition): a held read is dropped and must NEVER
   * fire late. When the sheet closes, the ladder is advanced past
   * the skipped read (deferredDrainRef, set by the cancel) so the
   * case continues — the ack/decode that follow the read play
   * normally in the open. The announcement count is untouched: a
   * cancelled case-open walk already spent its announcement. */
  useEffect(() => {
    if (sheetOpen) {
      cancelWatsonWalkRef.current(true);
      return;
    }
    if (deferredDrainRef.current) {
      deferredDrainRef.current = false;
      const held = deferredClueRef.current;
      deferredClueRef.current = null;
      // Read the clue for real; its drain advances the ladder.
      if (held) playerRef.current?.enqueue(held);
      else dispatchRef.current({ type: "speechEnded" });
    }
  }, [sheetOpen]);

  /* PR B: a case ending mid-walk cancels the walk with no drain
   * owed — the machine has left READING, and the ending's own lines
   * own the queue from here. */
  useEffect(() => {
    if (
      view.phase === "CELEBRATE" ||
      view.phase === "DEBRIEF" ||
      view.phase === "FAIL_READ" ||
      view.phase === "POUT"
    ) {
      cancelWatsonWalkRef.current(false);
    }
  }, [view.phase]);

  /* Staging: the bench holds only while the case opens. The moment
   * the machine leaves CASE_OPEN (the case's questions loading),
   * the pair rise: Watson goes to his station,
   * Holmes stands in the slot until the first map interaction.
   * Flank (STAGE): no slot, no entry walk — the bench unmounts
   * and Holmes is at the flank from the first clue (a resumed
   * deal, which starts at "standing", goes straight there too). */
  useEffect(() => {
    if (!stagingOn) return;
    if (stagingStage === "bench" && view.phase !== "CASE_OPEN") {
      setStagingStage(flankOn ? "gone" : "standing");
    } else if (flankOn && stagingStage === "standing") {
      setStagingStage("gone");
    }
  }, [stagingOn, stagingStage, view.phase, flankOn]);

  /* Staging: once Holmes enters the map, the bench slot finishes
   * collapsing and unmounts — zero height, nothing reserved. */
  useEffect(() => {
    if (stagingStage !== "entering") return;
    const t = setTimeout(
      () => setStagingStage("gone"),
      reducedMotion ? 60 : 750,
    );
    return () => clearTimeout(t);
  }, [stagingStage, reducedMotion]);

  /* Cure C2: entry intent recorded during "bench" fires the moment
   * the stage reaches "standing" — the duet is never cut short, and
   * the interaction handlers themselves are untouched. */
  useEffect(() => {
    if (stagingStage !== "standing" || !entryIntentRef.current) return;
    entryIntentRef.current = false;
    enterMapRef.current();
  }, [stagingStage]);

  /* Cure C3: a case that ends with Holmes never entered (no map
   * interaction ever happened — stage still "standing") forces his
   * entry at case end. This is the structurally cleaner cure: the
   * one existing entry mechanism runs, the bench slot collapses
   * empty, CELEBRATE's station cluster is then the only Holmes on
   * the page (his map wrapper does not render while celebrating),
   * and DEBRIEF keeps its Holmes at the map dock via the existing
   * station-phase dock fallback. Gating the bench figure out per
   * phase instead would have needed a second Holmes source for
   * DEBRIEF and left the slot reserved through the endings.
   *
   * Close-berth cure (2026-11-07, defect 1): C3 as shipped fired
   * only in CELEBRATE / DEBRIEF / FAIL_READ / POUT — it omitted
   * SELECTION_READ, the phase the machine sits in while LoopScreen
   * already shows "Case closed" (the ending is stored as the
   * machine's pendingEnd until the selection-read speech drains).
   * On search-box play the bench therefore stood through the whole
   * closed window (DIAGNOSIS-bench-at-close.md). The cure drives
   * the forced entry from the game's own `status` prop as well:
   * status flips to won/lost in the same commit that renders
   * "Case closed", so entry fires at close, not when the speech
   * queue drains. The phase list stays for the paths where the
   * machine reaches an ending phase in step with the status. */
  useEffect(() => {
    if (!stagingOn) return;
    if (
      view.phase !== "CELEBRATE" &&
      view.phase !== "DEBRIEF" &&
      view.phase !== "FAIL_READ" &&
      view.phase !== "POUT" &&
      status !== "won" &&
      status !== "lost"
    )
      return;
    if (stagingStage !== "standing") return;
    enterMapRef.current();
  }, [stagingOn, view.phase, stagingStage, status]);

  /* -- station anchoring: measure on discrete changes, never per frame  */
  const [anchor, setAnchor] = useState<StationAnchor | null>(null);
  /** Whether the first anchor measure has completed. Under staging
   * the station surfaces wait for it: the pre-measure fallback frame
   * can paint the cluster over below-fold card text while the
   * screen entrance transform is live (measured in the staging
   * E2E sampling audit) - a one-frame overlap the zero-overlap
   * law does not forgive. A measure that finds NO card still counts
   * (that is the genuine anchor-null fallback, rendered as before). */
  const [anchorMeasured, setAnchorMeasured] = useState(false);
  /* Cure C6: the pre-measure suppression must cover TRANSITIONS,
   * not only mount — a clue/case change leaves the previous card's
   * anchor in place, and a case change with the same clue count did
   * not even re-run the measure effect. Reset during render (the
   * React adjust-state pattern: the re-render happens before any
   * paint) whenever the case or clue changes; the measure effect
   * below then re-measures the new card and re-arms the station. */
  const [anchorResetKey, setAnchorResetKey] = useState({
    caseIndex,
    cluesRevealed,
  });
  if (
    anchorResetKey.caseIndex !== caseIndex ||
    anchorResetKey.cluesRevealed !== cluesRevealed
  ) {
    setAnchorResetKey({ caseIndex, cluesRevealed });
    setAnchorMeasured(false);
  }
  const [mapEl, setMapEl] = useState<Element | null>(null);
  /** The flank strip's in-flow slot (LoopScreen renders it above
   * the active clue card when the flank flag is on; the strip
   * portals into it in strip mode). Measured with the anchor, on
   * the same discrete changes — the slot moves with the active
   * card, so a stale element would portal into a detached node. */
  const [stripSlotEl, setStripSlotEl] = useState<Element | null>(null);
  const mapElRef = useRef<Element | null>(null);
  /** Cached map container rect (client coords): measured HERE, on
   * resize / phase / clue changes only — the companion reads the
   * cache, never the layout, while the pointer moves (U6). */
  const mapRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  const phase = view.phase;
  useEffect(() => {
    const measure = () => {
      const mapNode = document.querySelector('[data-testid="loop-map"]');
      setMapEl(mapNode);
      setStripSlotEl(
        document.querySelector('[data-testid="detective-strip-slot"]'),
      );
      mapElRef.current = mapNode;
      if (mapNode) {
        const mr = mapNode.getBoundingClientRect();
        mapRectRef.current = { left: mr.left, top: mr.top, width: mr.width, height: mr.height };
      } else {
        mapRectRef.current = null;
      }
      // The ACTIVE clue card: the article whose aria-label names the
      // latest revealed clue ("Clue 4: The Hook").
      const card = document.querySelector(
        `article[aria-label^="Clue ${anchorClue}:"]`,
      );
      if (card) {
        const rect = card.getBoundingClientRect();
        setAnchor({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
      } else {
        setAnchor(null);
      }
      setAnchorMeasured(true);
    };
    measure();
    /* NOTE (prod-pair fix): a deferred +350 ms re-measure for slow-
     * load anchor staleness (diagnosis RC3) was tried here and
     * REMOVED before merge. Early bisection against the companion
     * E2E (K3 pan-cancels-a-berth) implicated the extra pass. Both
     * builds fail K3-pan in loaded batches, but with different
     * signatures, and the cured build's failure cause is unproven
     * (a mid-pause auto-kill and confirm-chain starvation cannot be
     * separated in the surviving logs) — so the re-measure's guilt
     * is unproven too. A defect cure does not ship an unproven
     * third change: RC3 is self-healing in play (scroll, resize,
     * and the next phase change all re-measure) and ships as a
     * documented follow-up. See BRANCH_STATUS.md. */
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
    // flankOn in the deps (STAGE): flipping the flag changes the
    // card's CSS margins (68/98 row, 0 strip) and renders the
    // strip slot — the anchor and the slot must re-measure on
    // the flip, or the mode would be decided from the pre-flank
    // card rect.
  }, [cluesRevealed, anchorClue, phase, status, caseIndex, flankOn]);

  /* -- the reading moment comes to the player (prod-pair fix, RC2) --
   * On the shipped layout the clue cards render BELOW the map, past a
   * tall header: at phone and desktop widths alike, the station (and
   * the dock) start below the viewport fold, so the case-open duet
   * played off-screen — the pair read as "not in prod" until the
   * player happened to scroll. On case open, bring the ACTIVE card
   * into view once: the station is glued above it, so the pair comes
   * on screen together with the words being read.
   *
   * After a guess this must NOT scroll again: confirming unlocks the
   * next clue, and scrolling to its card yanked the page down 140+ px
   * and pushed the map under the sticky header (play-test, PT-1).
   * That fired twice over — the READING phase re-entered here, and
   * the old per-clue key re-armed while the phase was still
   * CASE_OPEN. So the scroll runs only before the first guess
   * (case open and the first read, once each): the first read still
   * needs it, because the tap that unlocks speech can itself scroll
   * the page up to wherever it landed. Once guessing starts the map
   * is the player's own ground; new clues wait below for their own
   * scroll. */
  const readingScrollKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (phase !== "CASE_OPEN" && phase !== "READING") return;
    if (lastGuessPlaceId !== null) return;
    const key = `${caseIndex}:${phase}`;
    if (readingScrollKeyRef.current === key) return;
    readingScrollKeyRef.current = key;
    const card = document.querySelector(
      `article[aria-label^="Clue ${anchorClue}:"]`,
    );
    if (!card) return;
    /* Scroll the minimum so the card AND the station above it are in
     * view. The distance is computed by hand instead of
     * scrollIntoView({ block: "nearest" }): engines without the
     * options dictionary (Safari ≤15.3 — the dictionary shipped in
     * 15.4) coerce the object to the boolean align-to-top form,
     * which would park the card at the viewport top and the station,
     * glued above it, off-screen again — the very defect being
     * cured, on exactly the older tablets kids use. The numeric
     * scrollBy form works everywhere; smoothness is layered on only
     * where the engine advertises it. */
    const rect = card.getBoundingClientRect();
    let dy = 0;
    if (rect.top < STATION_CLEARANCE_PX) {
      dy = rect.top - STATION_CLEARANCE_PX;
    } else if (rect.bottom > window.innerHeight) {
      dy = rect.bottom - window.innerHeight + 8;
    }
    if (dy === 0) return;
    const smooth =
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      "scrollBehavior" in document.documentElement.style;
    if (smooth) window.scrollBy({ top: dy, behavior: "smooth" });
    else window.scrollBy(0, dy);
  }, [phase, cluesRevealed, anchorClue, caseIndex, lastGuessPlaceId]);

  /* -- waypoint companion (U6) -----------------------------------------
   * Performance shape (council Q2 §10): ONE passive listener set on
   * the map container; samples land in refs; the pause check is a
   * timeout chain (a still pointer emits no events to react to), never
   * a rAF loop and never React state per pointermove. The map rect is
   * cached by the measure effect (resize / phase change only) — no
   * per-frame getBoundingClientRect. Holmes moves by translate3d on
   * his portal wrapper, transition-driven: zero per-frame writes.
   * All decisions live in companion.ts (pure); this section is only
   * the environment wiring around it. */
  const detectorRef = useRef<PauseDetector | null>(null);
  if (!detectorRef.current) detectorRef.current = createPauseDetector();
  const killRef = useRef<AutoKillTracker | null>(null);
  if (!killRef.current) killRef.current = createAutoKillTracker();
  const [companionMode, setCompanionMode] = useState<CompanionMode>("full");
  const companionModeRef = useRef(companionMode);
  companionModeRef.current = companionMode;
  /** Auto-kill state (U6, ownership cured 2026-11-07 — defect 2):
   * the kill used to latch for the host's whole lifetime, so one
   * transient SEARCH-phase dip docked Holmes for every later case
   * (the host persists across cases). The latch now has two exits,
   * both below: the tracker re-qualifies on a sustained healthy
   * window (the feed effect), and this ref is cleared on every case
   * change. While the ref IS set, a degradation change must still
   * never resurrect the companion on its own. */
  const companionKilledRef = useRef(false);
  /* Degradation → companion (U9): dock-only means berth resolutions
   * are ignored and Holmes stays at the dock in SEARCH phases (the
   * berth path below already gates on companionModeRef). A resource
   * signal clearing returns him to full — unless the auto-kill
   * latched. */
  useEffect(() => {
    if (companionKilledRef.current) return;
    setCompanionMode(
      degradation.companionMode === "dock-only" ? "dock" : "full",
    );
  }, [degradation.companionMode]);
  /* Berth cure (defect 2, exit a): a kill never crosses a case
   * boundary. On case change the tracker is reset and the mode is
   * re-derived from the degradation matrix — a resource-docked
   * device stays docked (that path is by design, owner's
   * weak-device rulings), a healthy device starts the new case
   * with a live companion. */
  const seenKillCaseRef = useRef(caseIndex);
  useEffect(() => {
    if (seenKillCaseRef.current === caseIndex) return;
    seenKillCaseRef.current = caseIndex;
    companionKilledRef.current = false;
    killRef.current?.reset();
    setCompanionMode(
      degradationRef.current.companionMode === "dock-only"
        ? "dock"
        : "full",
    );
  }, [caseIndex]);
  /** Holmes's wrapper position, map-relative px (top-left). */
  const [holmesXY, setHolmesXY] = useState({ x: HOLMES_DOCK_X, y: 0 });
  const holmesXYRef = useRef(holmesXY);
  holmesXYRef.current = holmesXY;
  const [holmesTransition, setHolmesTransition] = useState({
    durationMs: 0,
    easing: EASE_OUT,
  });
  const [walking, setWalking] = useState(false);
  const [berthed, setBerthed] = useState(false);
  const [berthHidden, setBerthHidden] = useState(false);
  const berthedRef = useRef(false);
  const walkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dockXY = () => {
    const r = mapRectRef.current;
    return {
      x: HOLMES_DOCK_X,
      y: r ? r.height - DOCK_BOTTOM - HOLMES_BOX.h : 0,
    };
  };

  /** Send Holmes back to the dock (gesture cancel / phase exit). */
  const exitToDock = (instant: boolean) => {
    if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
    walkTimerRef.current = null;
    setWalking(false);
    berthedRef.current = false;
    setBerthed(false);
    setBerthHidden(false);
    setHolmesTransition({
      durationMs: instant ? 0 : EXIT_MS,
      easing: EASE_IN,
    });
    setHolmesXY(dockXY());
  };
  const exitToDockRef = useRef(exitToDock);
  exitToDockRef.current = exitToDock;

  /* Staging entry walk (PR A unit 4): the FIRST map interaction
   * walks Holmes from the bench slot onto the map. The bench
   * figure leaves in the same beat (the slot collapses empty —
   * see the bench render for the zero-overlap reason) while his
   * map wrapper starts offset from the dock — down and to the
   * side, as if stepping up from the bench below the map — and
   * walks to the dock with the walk pose over 700 ms. Not a teleport: the
   * wrapper's transform transition is the walk, and the staging E2E
   * samples it mid-flight. Reduced motion (walkMode "cut") places
   * him at the dock instantly. A berth confirmed during the entry
   * supersedes the dock target (entryPendingRef) — he simply walks
   * on to the berth instead. */
  const enterMap = () => {
    if (!stagingOn) return;
    /* Flank (STAGE): Holmes never enters the map — no entry walk,
     * no dock, no berth. Every entry path (interaction handlers,
     * C2 intent, C3 forced entry) runs through here. */
    if (flankOn) return;
    /* Cure C2: during "bench" the interaction only records intent —
     * the stage must not jump bench -> entering mid-duet. The
     * standing effect above fires the entry when the duet ends. */
    if (stagingStageRef.current === "bench") {
      entryIntentRef.current = true;
      return;
    }
    if (
      stagingStageRef.current === "entering" ||
      stagingStageRef.current === "gone"
    )
      return;
    setStagingStage("entering");
    const dock = dockXY();
    if (degradationRef.current.walkMode === "cut") {
      setHolmesTransition({ durationMs: 0, easing: EASE_OUT });
      setHolmesXY(dock);
      return;
    }
    entryPendingRef.current = true;
    setHolmesTransition({ durationMs: 0, easing: EASE_OUT });
    setHolmesXY({ x: dock.x + 90, y: dock.y + 34 });
    entryRafRef.current = requestAnimationFrame(() => {
      entryRafRef.current = null;
      if (!entryPendingRef.current) return;
      entryPendingRef.current = false;
      setHolmesTransition({ durationMs: 700, easing: EASE_OUT });
      setHolmesXY(dock);
      setWalking(true);
      if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
      walkTimerRef.current = setTimeout(() => {
        walkTimerRef.current = null;
        setWalking(false);
      }, 700);
    });
  };
  const enterMapRef = useRef(enterMap);
  enterMapRef.current = enterMap;

  /* Cure C9: unmount cleanup for the entry machinery — cancel the
   * entry rAF and the walk timer so neither can fire into an
   * unmounted host (the dwell/ring timers already die above). */
  useEffect(() => {
    return () => {
      if (entryRafRef.current !== null) {
        cancelAnimationFrame(entryRafRef.current);
        entryRafRef.current = null;
      }
      if (walkTimerRef.current) {
        clearTimeout(walkTimerRef.current);
        walkTimerRef.current = null;
      }
      /* PR B: Watson's walk timer + rAF die on unmount too. */
      if (watsonWalkTimerRef.current) {
        clearTimeout(watsonWalkTimerRef.current);
        watsonWalkTimerRef.current = null;
      }
      if (walkRafRef.current) {
        cancelAnimationFrame(walkRafRef.current);
        walkRafRef.current = null;
      }
    };
  }, []);

  /* Auto-kill: rAF deltas + long-task observer feed the pure tracker.
   * The feed runs only in the SEARCH phases: the kill criterion guards
   * the companion's own operation (council Q2 §10; K4 measures it
   * during pan+companion), and page-load jank — tile loads, the 11 MB
   * name index — is not companion performance. Measured on the U6
   * smoke rig: load runs 3–34 FPS for ~7 s, then a clean 60 FPS;
   * feeding load frames would kill a companion that would have run
   * perfectly. The rAF loop does nothing per frame but push one
   * timestamp into the tracker.
   *
   * Berth cure (2026-11-07, defect 2, exit b): the feed now ALSO runs
   * while the mode is "killed" — feeding is what lets the tracker
   * judge re-qualification (a sustained healthy window, companion.ts).
   * On recovery the latch ref clears and the mode is re-derived from
   * the degradation matrix, exactly as at case change: a kill is a
   * dock-until-proven-healthy verdict, never a life sentence. (The
   * "dock" mode is NOT fed and never passes through here: that is
   * the degradation matrix's by-design dock-only path, owner's
   * weak-device rulings, and it presents as data-companion="dock",
   * never "killed".) */
  useEffect(() => {
    if (companionMode !== "full" && companionMode !== "killed") return;
    if (phase !== "SEARCH_IDLE" && phase !== "SEARCH_AREA") return;
    let raf = 0;
    let last = performance.now();
    let stopped = false;
    const onKill = () => {
      if (stopped) return;
      stopped = true;
      companionKilledRef.current = true;
      cancelAnimationFrame(raf);
      // eslint-disable-next-line no-console
      console.info(
        `[detective] waypoint companion auto-killed (${killRef.current?.killReason ?? "unknown"}) — Holmes stays docked until the companion re-qualifies`,
      );
      setCompanionMode("killed");
      exitToDockRef.current(true);
    };
    const onRecover = () => {
      if (stopped) return;
      stopped = true;
      companionKilledRef.current = false;
      cancelAnimationFrame(raf);
      // eslint-disable-next-line no-console
      console.info(
        "[detective] waypoint companion re-qualified — Holmes berths again",
      );
      setCompanionMode(
        degradationRef.current.companionMode === "dock-only"
          ? "dock"
          : "full",
      );
    };
    const judge = () => {
      if (killRef.current?.killed) {
        if (!companionKilledRef.current) onKill();
      } else if (companionKilledRef.current) {
        onRecover();
      }
    };
    const tick = (now: number) => {
      if (stopped) return;
      killRef.current?.feedFrame(now - last, now);
      last = now;
      judge();
      if (stopped) return;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    let observer: PerformanceObserver | null = null;
    try {
      observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          killRef.current?.feedLongTask(
            entry.duration,
            entry.startTime + entry.duration,
          );
        }
        judge();
      });
      observer.observe({ entryTypes: ["longtask"] });
    } catch {
      observer = null; // longtask unsupported — FPS kill still guards
    }
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [companionMode, phase]);

  /* Pointer wiring: attached to the map container element itself. */
  useEffect(() => {
    const el = mapElRef.current as HTMLElement | null;
    if (!el) return;
    const detector = detectorRef.current!;
    const cache = new Map<
      number,
      { x: number; y: number; downT: number; downX: number; downY: number }
    >();
    let lastX = 0;
    let lastY = 0;
    let lastPointerType = "mouse";
    let lastMapActivity = 0; // last time the MAP may have moved
    let gestureActive = false;
    let pausePoint: { x: number; y: number } | null = null;
    /** Where the pending pause-confirm timer was scheduled (touch). */
    let confirmAnchor: { x: number; y: number } | null = null;

    const clearPauseTimer = () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    };

    /** Exclusions: screen geometry of things ALREADY VISIBLE to the
     * player — the MapLibre DOM markers inside the map container
     * (measured once, at pause-confirm time; never per frame). The
     * guess rings and ✕ marks are MapLibre GL canvas layers with no
     * DOM geometry, so they cannot be exclusion sources here — see
     * the U6 report. No game data ever enters the solver. */
    const measureExclusions = () => {
      const out: { x: number; y: number; r: number }[] = [];
      el.querySelectorAll(".maplibregl-marker").forEach((m) => {
        const rect = (m as HTMLElement).getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        out.push({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          r: Math.max(rect.width, rect.height) / 2,
        });
      });
      return out;
    };

    const onPauseConfirmed = (point: { x: number; y: number }) => {
      // A desktop hover-pause is a first map interaction too: Holmes
      // enters (his entry walk's dock target is then superseded by
      // the berth below — he walks on to the berth instead).
      enterMapRef.current();
      pausePoint = point;
      dispatchRef.current({ type: "pointerPaused", point });
      if (companionModeRef.current !== "full") return; // dock-only/killed: he thinks at the dock
      const rect = mapRectRef.current;
      if (!rect) return;
      const result = berthFor({
        pausePoint: point,
        holmesBox: HOLMES_BOX,
        viewport: { w: window.innerWidth, h: window.innerHeight },
        dock: {
          x: rect.left + HOLMES_DOCK_X,
          y: rect.top + rect.height - DOCK_BOTTOM - HOLMES_BOX.h,
        },
        exclusions: measureExclusions(),
        pointerType: lastPointerType,
        handSide: point.x >= window.innerWidth / 2 ? "right" : "left",
      });
      /* Cure C4 (entry supersession ownership): entryPendingRef is
       * cleared exactly when another path assumes ownership of
       * holmesXY — only a berth does (it sets the target below).
       * `hide` and `remote` return WITHOUT clearing, so a queued
       * entry walk completes to the dock: a routine desktop far
       * hover-pause as the first interaction used to clear it and
       * strand Holmes at the entry offset dock+(90,34), feet past
       * the map's bottom edge. For `hide`, completing the entry
       * under the hidden wrapper is harmless and uniform. */
      if (result.kind === "hide") {
        setBerthHidden(true);
        return;
      }
      if (result.kind === "remote") return; // thinks at the dock (view pose); the entry walk delivers him there
      entryPendingRef.current = false; // a berth supersedes the entry walk's dock target
      const target = {
        x: result.x - rect.left,
        y: result.y - rect.top,
      };
      const dist = Math.hypot(
        target.x - holmesXYRef.current.x,
        target.y - holmesXYRef.current.y,
      );
      // Walk mode (U9): "cut" (reduced motion) applies the placement
      // with NO walk transition — an instant cut in the think pose
      // (Q2 §11); "animated" walks at the U6 speed/clamps.
      const durationMs =
        degradationRef.current.walkMode === "cut"
          ? 0
          : Math.min(
            WALK_MAX_MS,
            Math.max(WALK_MIN_MS, (dist / WALK_PX_PER_S) * 1000),
          );
      berthedRef.current = true;
      setBerthed(true);
      setHolmesTransition({ durationMs, easing: EASE_OUT });
      setHolmesXY(target);
      if (durationMs > 0) {
        setWalking(true);
        if (walkTimerRef.current) clearTimeout(walkTimerRef.current);
        walkTimerRef.current = setTimeout(() => {
          walkTimerRef.current = null;
          setWalking(false); // arrival: view pose (berth-think) takes over
        }, durationMs);
      }
    };

    const attemptConfirm = (triesLeft: number) => {
      pauseTimerRef.current = null;
      if (viewRef.current.phase !== "SEARCH_IDLE") return;
      if (seenSheetRef.current) return; // the guess sheet is up: no thinking pause
      if (companionModeRef.current === "killed") return;
      const now = performance.now();
      const point = detector.check(now, now - lastMapActivity);
      if (point) {
        onPauseConfirmed(point);
        return;
      }
      if (triesLeft > 0) {
        pauseTimerRef.current = setTimeout(
          () => attemptConfirm(triesLeft - 1),
          120,
        );
      }
    };
    const scheduleConfirm = () => {
      clearPauseTimer();
      // Pause-confirm threshold (U9): 460 ms in animated mode (the
      // detector's own 350/450 ms rule confirms inside the retries);
      // 600 ms when walks are cut — reduced-motion berthing happens
      // after a 600 ms pause, same offsets (council Q2 §11).
      const delayMs =
        degradationRef.current.walkMode === "cut"
          ? REDUCED_MOTION_PAUSE_MS
          : 460;
      pauseTimerRef.current = setTimeout(() => attemptConfirm(12), delayMs);
    };

    const startGesture = () => {
      enterMapRef.current();
      if (!gestureActive) {
        gestureActive = true;
        detector.notifyGestureStart();
      }
      clearPauseTimer();
      if (viewRef.current.phase === "SEARCH_AREA") {
        dispatchRef.current({ type: "gestureStarted" });
      }
      if (berthedRef.current || walking) exitToDockRef.current(false);
      if (berthHidden) setBerthHidden(false);
    };
    const endGesture = () => {
      if (!gestureActive) return;
      gestureActive = false;
      detector.notifyGestureEnd(performance.now());
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      lastPointerType = e.pointerType;
      const prev = cache.get(e.pointerId);
      if (prev) cache.set(e.pointerId, { ...prev, x: e.clientX, y: e.clientY });
      const moved = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
      if ((e.pointerType === "touch" || e.buttons > 0) && moved > 2) {
        lastMapActivity = now;
      }
      // Berth cancel: a real move away from the pause point.
      if (
        pausePoint &&
        viewRef.current.phase === "SEARCH_AREA" &&
        Math.hypot(e.clientX - pausePoint.x, e.clientY - pausePoint.y) >
          GESTURE_CANCEL_PX
      ) {
        startGesture();
        if (cache.size === 0) endGesture(); // hover move: gesture is over
        return;
      }
      detector.feed({
        x: e.clientX,
        y: e.clientY,
        t: now,
        pointerType: e.pointerType,
        pointersDown:
          e.pointerType === "touch" ? cache.size : e.buttons > 0 ? 1 : 0,
      });
      if (viewRef.current.phase === "SEARCH_IDLE") {
        // A held finger jitters; restarting the timer on each tiny move
        // would mean a held finger never confirms its pause.
        if (
          shouldRestartPauseTimer({
            pointerType: e.pointerType,
            timerPending: pauseTimerRef.current !== null,
            anchor: confirmAnchor,
            x: e.clientX,
            y: e.clientY,
          })
        ) {
          confirmAnchor = { x: e.clientX, y: e.clientY };
          scheduleConfirm();
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      enterMapRef.current();
      const now = performance.now();
      lastPointerType = e.pointerType;
      lastMapActivity = now;
      cache.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        downT: now,
        downX: e.clientX,
        downY: e.clientY,
      });
      if (cache.size >= 2) startGesture(); // pinch: pan/zoom wins instantly
      // A tap (<250 ms, <10 px) must NOT summon or move Holmes: nothing
      // happens on pointerdown. If he is already berthed he freezes.
    };

    const onUp = (e: PointerEvent) => {
      const rec = cache.get(e.pointerId);
      cache.delete(e.pointerId);
      if (rec) {
        const travel = Math.hypot(e.clientX - rec.downX, e.clientY - rec.downY);
        const isTap = performance.now() - rec.downT < 250 && travel < 10;
        if (!isTap && travel > GESTURE_CANCEL_PX && berthedRef.current) {
          startGesture();
        }
      }
      if (cache.size === 0) endGesture();
    };

    const onWheel = () => {
      lastMapActivity = performance.now();
      startGesture();
      endGesture(); // wheel is momentary: the 500 ms re-arm runs from now
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("pointerup", onUp, { passive: true });
    el.addEventListener("pointercancel", onUp, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      clearPauseTimer();
      cache.clear();
    };
    // mapEl state mirrors mapElRef; the effect re-runs when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapEl]);

  /* Once the map is measured, park the wrapper at the dock. */
  useEffect(() => {
    if (mapEl && !berthedRef.current) setHolmesXY(dockXY());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapEl]);

  /* Phase exits: leaving the SEARCH phases parks Holmes at the dock
   * and resets the detector, so no stale candidate can fire later. */
  useEffect(() => {
    if (phase !== "SEARCH_IDLE" && phase !== "SEARCH_AREA") {
      detectorRef.current?.reset();
      if (berthedRef.current || walking || berthHidden) {
        exitToDockRef.current(true);
      }
      // Snap the wrapper home even when he never berthed (cheap no-op
      // when already docked) so SELECTION_READ renders him at the dock.
      /* Cure C4 (Sr Dev nit 3): the snap moves holmesXY, so it owns
       * it — consume any queued entry walk, or the entry rAF would
       * fire after the snap and walk him in place with the walk
       * pose (the tap-first-interaction case). */
      entryPendingRef.current = false;
      setHolmesXY(dockXY());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /* -- render ---------------------------------------------------------- */
  if (view.hidden || view.phase === "OFF") return null;

  /* Cure C1 (panel round, PR #361): while the bench stage holds,
   * the pair exist ONLY on the bench — Watson's station cluster is
   * suppressed whole (figure, replay, Listen, sound chip) so the
   * page never carries two Watsons, and the bench rigs speak the
   * CASE_OPEN duet (see benchEl). Holmes's station suppression
   * below already had this shape; Watson's is now symmetric. */
  const benchStage = stagingOn && stagingStage === "bench";
  /** Moment-line bubble over the figure that says it. */
  const bubbleFor = (who: "holmes" | "watson") =>
    caption?.who === who ? (
      <span className="detective-bubble" data-testid="detective-bubble" data-who={who}>
        {caption.text}
      </span>
    ) : null;
  const holmesEl =
    view.holmes.placement !== "hidden" ? (
      <div className="detective-host-figure" data-detective="holmes">
        {bubbleFor("holmes")}
        <HolmesRig
          pose={view.holmes.pose}
          facing="right"
          speaking={speakingWho === "holmes"}
          halo={stagingOn}
        />
      </div>
    ) : null;
  const watsonEl =
    view.watson.placement !== "hidden" ? (
      <div className="detective-host-figure" data-detective="watson">
        {bubbleFor("watson")}
        <WatsonRig
          pose={
            watsonWalking && view.watson.placement === "station"
              ? "walk"
              : view.watson.pose
          }
          facing="left"
          speaking={speakingWho === "watson"}
          halo={stagingOn}
        />
      </div>
    ) : null;

  const celebratingEarly =
    view.phase === "CELEBRATE" &&
    view.holmes.placement === "station" &&
    view.watson.placement === "station" &&
    holmesEl !== null &&
    watsonEl !== null;
  /* Flank (STAGE): Holmes's frozen slot at the clue card. The mode
   * comes from the MEASURED card left (watson-walk.ts): row when
   * the card leaves room for Holmes + the gaps, else the bookend
   * strip above the card. No anchor, no flank — the anchor-null
   * state keeps today's behaviour until the measure lands. The
   * flank engages once the bench is gone (stage "gone"): during
   * bench the pair are on the bench, and a resumed deal passes
   * through "standing" for one frame before the effect above
   * sends it to "gone" — the stage gate keeps Holmes
   * single-cast through both. CELEBRATE keeps its shipped
   * cluster (celebratingEarly); every other phase flanks him,
   * including the endings (DEBRIEF / FAIL_READ / POUT) — he
   * stays at the clue's side. */
  const flankMode =
    flankOn && anchor ? flankModeForCardLeft(anchor.left) : null;
  const holmesFlanked =
    flankOn &&
    flankMode !== null &&
    !celebratingEarly &&
    !benchStage &&
    stagingStage === "gone" &&
    view.holmes.placement !== "hidden";
  const stationFigures: ReactElement[] = [];
  /* Cure C1: during the bench stage Watson's station figure is
   * suppressed with the rest of his cluster — the bench Watson is
   * the only Watson on the page. */
  /* Flank strip: Watson leaves the gutter for the strip (below) —
   * the station cluster must not also cast him. */
  // Win-dock/celebrate order: Holmes left, Watson right (owner
  // reference). Non-celebrate station keeps Watson-only gutter.
  if (celebratingEarly && holmesEl) stationFigures.push(<span key="h">{holmesEl}</span>);
  if (
    view.watson.placement === "station" &&
    watsonEl &&
    !benchStage &&
    flankMode !== "strip"
  )
    stationFigures.push(<span key="w">{watsonEl}</span>);
  /* Staging (PR A): Holmes NEVER joins the station cluster — that is
   * what keeps the zero-overlap law: Watson alone stands in the
   * gutter beside the card, Holmes waits in the bench slot (before
   * entry) or lives on the map (after entry). The one exception is
   * the shipped CELEBRATE cluster, which keeps its choreography. */
  if (view.holmes.placement === "station" && holmesEl && !stagingOn) stationFigures.push(<span key="h">{holmesEl}</span>);

  /* CELEBRATE layout (U8): the pair stands side-by-side in a fixed
   * cluster — Holmes at the origin, Watson offset by exactly
   * CELEBRATE_LAYOUT.watsonOffsetPx, so in the high-five step the two
   * HIGH_FIVE_CONTACT anchors coincide (palm meets palm; the rig test
   * pins the arithmetic). The positions never change between steps —
   * only the poses do — so the choreography reads as one held frame.
   * The spark sits ABOVE the contact point (its box ends 8 px over the
   * hands): it crowns the contact, it never masks it. */
  const celebrating = celebratingEarly;
  /* #371 cure: the celebration plays ON THE MAP (bottom-left, the dock
   * corner), never at the clue column. At the station its 147×104
   * cluster sat over the card above the active one — and on a solve
   * every card is revealed, so it always covered clue text. The map
   * corner is open ground (the zero-overlap law). Without a map
   * element the shipped station cluster remains the fallback. */
  const celebrateOnMap = celebrating && mapEl !== null;
  /* #371, the loss half (owner order 2026-11-10): the fail read and the
   * cheer-up play in the same map corner as the celebration. On a loss
   * every card is revealed too, so Watson's station spot always sat on
   * clue text. Both figures stand together in the dock for the
   * cheer-up; without a map element the station stays the fallback. */
  /* …and the rest of the closed case (2026-11-10 review): from the
   * moment the case closes (the game's own status, the same render that
   * shows "Case closed") every card is revealed, so any station spot sits
   * on clue text — the closing pick read (SELECTION_READ), the debrief
   * after a solve, the fail read and the cheer-up all play in the map
   * corner. */
  const failOnMap =
    !celebrating &&
    (status !== "playing" ||
      view.phase === "FAIL_READ" ||
      view.phase === "POUT" ||
      view.phase === "DEBRIEF") &&
    mapEl !== null;
  const celebrateEl = celebrating ? (
    <div
      className="detective-host-celebrate"
      data-testid="detective-celebrate"
      data-celebrate-step={view.holmes.pose}
    >
      <div className="detective-celebrate-holmes">{holmesEl}</div>
      <div
        className="detective-celebrate-watson"
        style={{
          transform: `translate(${CELEBRATE_LAYOUT.watsonOffsetPx.x}px, ${CELEBRATE_LAYOUT.watsonOffsetPx.y}px)`,
        }}
      >
        {watsonEl}
      </div>
      {view.holmes.pose === "high-five" ? (
        <span
          className="detective-celebrate-spark"
          data-testid="detective-spark"
          style={{
            left: CELEBRATE_LAYOUT.holmesContactPx.x,
            top: CELEBRATE_LAYOUT.holmesContactPx.y,
          }}
          aria-hidden="true"
        >
          ✦
        </span>
      ) : null}
    </div>
  ) : null;

  /* Map-side rendering (U6): Holmes rides his own transform wrapper
   * so the companion can walk him between the dock and a berth
   * without touching Watson or the map. Watson's U5 dock cluster
   * below is now only a fallback — since the 2026-11-08 station cure
   * the machine's view holds Watson at his clue-card station through
   * the guessing phases, so in normal play Holmes docks alone and
   * `watsonOnMap` stays false. data-companion / data-holmes-placement
   * are the U10 spec surface. */
  /* Staging: before entry Holmes is in the bench slot, NOT on the
   * map — his map figure (and its mute alias) render only once he
   * has entered. After entry, a station phase finds him at his map
   * dock instead of the station cluster (see stationFigures). */
  const holmesDockFallback =
    stagingOn &&
    !flankOn &&
    holmesEntered &&
    view.holmes.placement === "station" &&
    !celebrating;
  const holmesOnMap =
    (view.holmes.placement === "dock" ||
      view.holmes.placement === "berth" ||
      holmesDockFallback) &&
    (!stagingOn || holmesEntered) &&
    /* Flank (STAGE): no guessing-phase dock/berth presence — he
     * holds the flank slot instead (row or strip, below). */
    !flankOn;
  const watsonOnMap = view.watson.placement === "dock";
  /* Bench-removal cure: standing stage has no bench slot, so Holmes
   * waits at his map dock (left, Watson right) instead of vanishing
   * until entry. Flank mode keeps its slot choreography. */
  const holmesStandingDock =
    stagingOn &&
    !flankOn &&
    stagingStage === "standing" &&
    !celebrating &&
    /* Single-casting: once entered holmesMapEl casts him at the
     * dock/berth, and a closed case casts him in the ending dock
     * (failOnMap) — the standing dock is only for pre-entry play. */
    !holmesOnMap &&
    !failOnMap &&
    status === "playing";
  const effectivePlacement = berthHidden
    ? "hidden"
    : view.holmes.placement === "berth"
      ? "berth"
      : view.holmes.placement;
  const holmesMapEl = holmesOnMap ? (
    <div
      className={
        berthHidden
          ? "detective-host-holmes detective-host-holmes-hidden"
          : "detective-host-holmes"
      }
      data-testid="detective-holmes-wrapper"
      data-walk-mode={degradation.walkMode}
      style={{
        transform: `translate3d(${holmesXY.x}px, ${holmesXY.y}px, 0)`,
        transition:
          holmesTransition.durationMs > 0
            ? `transform ${holmesTransition.durationMs}ms ${holmesTransition.easing}`
            : "none",
      }}
    >
      <div className="detective-host-figure" data-detective="holmes">
        {bubbleFor("holmes")}
        <HolmesRig
          pose={walking ? "walk" : view.holmes.pose}
          facing="right"
          speaking={speakingWho === "holmes"}
          halo={stagingOn}
        />
      </div>
    </div>
  ) : null;

  /* Listen button (U9): tap speech mode only, clue/guessing phases
   * only. It lives OUTSIDE the aria-hidden station cluster — a button
   * inside aria-hidden could never be reached — but is positioned in
   * the cluster, beside the pair at the active clue card. Tapping it
   * replays the player's held clue sequence; the sound gate is
   * re-checked inside the player at play time. */
  const stationReady = !stagingOn || anchorMeasured;
  /* Owner, 2026-11-10: "there is no speaker" — the Listen chip is
   * retired; tapping either figure repeats the line instead, and the
   * one mute lives in the screen's top-left controls. */
  const LISTEN_BUTTON_RETIRED = true;
  const showListen =
    !LISTEN_BUTTON_RETIRED &&
    degradation.speechMode === "tap" &&
    !view.hidden &&
    !benchStage &&
    /* Cure C7: the Listen element waits for the first anchor
     * measure like its sibling station surfaces (stationReady) —
     * an unmeasured Listen could paint over the card it serves. */
    stationReady &&
    LISTEN_PHASES.has(view.phase);
  /* Gutter station (staging): the station cluster stands IN the
   * gutter LoopScreen reserves beside the clue cards (118 px,
   * derived in watson-walk.ts: 6 card gap + 100 Watson figure +
   * 12 edge clear), vertically centred on the active card — never
   * over its text. */
  const gutterStation =
    stagingOn &&
    !celebrating &&
    anchor !== null &&
    view.watson.placement === "station" &&
    /* Flank strip: no gutter station — Watson stands in the strip
     * above the card, and the side controls ride with him there. */
    flankMode !== "strip";
  const gutterLeft = anchor ? anchor.left + anchor.width + GUTTER_CARD_GAP_PX : 0;
  const gutterCentreTop = anchor ? anchor.top + anchor.height / 2 : 0;
  /* PR B: while Watson walks, the whole gutter cluster (figure,
   * replay, Listen, chip) travels together on the same transform —
   * their relative geometry, and every pairwise separation PR C
   * proved, is preserved mid-walk. The station/replay wrappers
   * centre on the card (translateY(-50%) base); the side controls
   * ride a plain translateY of the same offset. */
  const walkShiftPx = watsonWalking || watsonWalkOffsetY !== 0 ? watsonWalkOffsetY : 0;
  const gutterWalkTransform = `translateY(calc(-50% + ${walkShiftPx}px))`;
  const gutterSideTransform = `translateY(${walkShiftPx}px)`;
  const gutterWalkTransition =
    watsonWalkMs > 0
      ? `transform ${watsonWalkMs}ms cubic-bezier(0.22, 0.61, 0.36, 1)`
      : undefined;
  /* The Listen button itself (factored: in strip mode it rides
   * inside the strip portal, in the middle of the bookend strip,
   * instead of its fixed wrapper here). */
  const listenButton = (
    <button
      type="button"
      className="detective-listen-button"
      aria-label="Listen to this clue"
      onClick={() => {
        void playerRef.current?.playHeldSequence();
      }}
    >
      <span aria-hidden="true">🔊</span> Listen
    </button>
  );
  const listenEl = showListen && flankMode !== "strip" ? (
    <div
      className="detective-host-listen"
      data-testid="detective-listen"
      style={
        gutterStation
          ? {
              left: gutterLeft,
              top: gutterCentreTop + GUTTER_BELOW_FIGURE_PX,
              transform: gutterSideTransform,
              transition: gutterWalkTransition,
            }
          : anchor
            ? { left: anchor.left + 152, top: anchor.top }
            : { left: 164, bottom: 96, top: "auto", transform: "none" }
      }
    >
      {listenButton}
    </div>
  ) : null;

  /* Tap-Watson replay (Unit A): tapping Watson himself asks him to
   * repeat the current clue. The control is a REAL button sized over
   * Watson's figure (≥44×44 px, keyboard-operable), rendered OUTSIDE
   * the aria-hidden station/map clusters — same placement pattern as
   * the Listen button — in whichever spot Watson currently occupies:
   * fixed over his figure at the clue-card station, or absolute over
   * his figure at the map dock. It carries the discoverability cue
   * (the ↻ badge; detective.css pulses it gently, static under
   * reduced motion). Visibility is the pure U9-matrix rule
   * (watsonReplayCueVisible): clue/guessing phases only, Watson
   * present, pair not absent, speech mode "auto" or "tap" — in
   * "off" mode nothing is held, so no cue is offered. Absence law is
   * untouched: while the sheet / rings own the screen the view is
   * hidden and, like Watson himself, the control is simply not there.
   * Pointer tap and keyboard activation run the same path: the
   * player's replay, which restarts the held sequence from item 1
   * and re-checks the sound gate at play time. */
  const showWatsonReplay =
    watsonReplayCueVisible({
      phase: view.phase,
      watsonPlacement: view.watson.placement,
      hidden: view.hidden,
      speechMode: degradation.speechMode,
    }) &&
    /* PR B: during a speech-gated walk the current clue has not
     * been read yet — the player's held sequence is still the
     * PREVIOUS clue's, so the replay cue hides until arrival. At
     * the station after arrival it is instant, with no re-walk
     * (council Q3 edge rule). Visual-only walks (tap mode) keep
     * the cue: their held sequence is already the current clue. */
    !(watsonWalking && watsonWalkGated);
  const onWatsonReplay = () => {
    void playerRef.current?.playHeldSequence();
  };
  const watsonReplayBadge = (
    <span className="detective-watson-replay-badge" aria-hidden="true">
      ↻
    </span>
  );
  const watsonReplayStationEl =
    showWatsonReplay &&
    view.watson.placement === "station" &&
    stationReady &&
    !benchStage &&
    /* Flank strip: the replay rides inside the strip portal over
     * Watson's strip figure — the fixed station wrapper below
     * would paint it over the card's top-left instead. */
    flankMode !== "strip" ? (
      <div
        className={
          gutterStation
            ? "detective-host-watson-replay detective-host-watson-replay-gutter"
            : "detective-host-watson-replay"
        }
        style={
          gutterStation
            ? {
                left: gutterLeft,
                top: gutterCentreTop,
                transform: gutterWalkTransform,
                transition: gutterWalkTransition,
              }
            : anchor
              ? { left: anchor.left, top: anchor.top }
              : { left: 12, bottom: 96, top: "auto", transform: "none" }
        }
      >
        <button
          type="button"
          className="detective-watson-replay detective-watson-replay-station"
          data-testid="detective-watson-replay"
          aria-label="Ask Watson to repeat this clue"
          onClick={onWatsonReplay}
        >
          {watsonReplayBadge}
        </button>
      </div>
    ) : null;
  const watsonReplayDockEl =
    showWatsonReplay && view.watson.placement === "dock" ? (
      <button
        type="button"
        className="detective-watson-replay detective-watson-replay-dock"
        data-testid="detective-watson-replay"
        aria-label="Ask Watson to repeat this clue"
        onClick={onWatsonReplay}
      >
        {watsonReplayBadge}
      </button>
    ) : null;

  /* Sound Everywhere (PR C, council Q6) — three surfaces, ONE action:
   * every one of them flips the same persisted master toggle
   * (meridian.sound via setSoundEnabled / SoundToggle); there is no
   * second key and no pair-only mute.
   *
   * 1. The speaker CHIP: a real SoundToggle instance (≥44 px) riding
   *    the pair cluster — beside the figures at the clue-card station,
   *    above the dock cluster on the map. Its Volume2/VolumeX icon is
   *    the toggle's own muted display.
   * 2. The muted BADGE: a slashed-speaker disc latched on the cluster
   *    while muted, so the state reads at a glance. The figures
   *    themselves are never greyed or altered (Brand ruling, Q6).
   * 3. Tap-HOLMES alias: Holmes's figure body is a transparent button
   *    over his rendered box (station, celebrate, and berth — the map
   *    one rides his transform wrapper's exact geometry), wired to
   *    the same toggle. PR C narrowed the dock alias to a 44 px strip
   *    because the staging of the day painted Holmes over Watson's
   *    replay box; PR #358 moved his dock beside Watson (the boxes
   *    are disjoint: [12,112] vs [120,190]), so PR A restored the
   *    full 70 px dock alias — the narrowing was voluntary the
   *    moment the overlap died. Watson's replay
   *    button is a separate element over a separate figure; both
   *    handlers stop propagation, so a Holmes tap can never fire a
   *    replay and a Watson tap can never mute. Muting stops the
   *    speaking clip in the same event via the onSoundChanged
   *    subscription above. */
  /* Owner, 2026-11-10: "tapping on character will repeat the line
   * and the mute is on the top left side" — a tap on Holmes repeats
   * the current clue chain like a tap on Watson; muting moved to the
   * screen's own top-left SoundToggle. The alias buttons keep their geometry and testids. */
  const toggleSoundFromHolmes = (e: { stopPropagation(): void }) => {
    e.stopPropagation();
    void playerRef.current?.playHeldSequence();
  };
  const mutedBadge = !soundOn ? (
    <span
      className="detective-muted-badge"
      data-testid="detective-muted-badge"
      aria-hidden="true"
    >
      <VolumeX className="size-4" aria-hidden="true" />
    </span>
  ) : null;
  /* The pair's own speaker chip is retired (no speaker by the pair);
   * the screen's top-left SoundToggle is the one mute. */
  const soundChip = null;
  const watsonAtStation = view.watson.placement === "station";
  const holmesAtStation = view.holmes.placement === "station";
  // Station geometry (rendered boxes at 104 px tall): Watson
  // WATSON_DOCK_W wide, Holmes HOLMES_BOX wide, STATION_GAP_PX of
  // clear air in the plain station cluster; in the celebrate cluster
  // Holmes is at the origin (CELEBRATE_LAYOUT).
  // PR A re-derivation: every offset below is arithmetic on the
  // constants of record — WATSON_DOCK_W (100), HOLMES_BOX (70x104),
  // STATION_GAP_PX (4), CHIP_CLEAR_PX (8), CELEBRATE_LAYOUT — never a
  // bare literal and never a third Watson-width constant.
  // - holmesStationOffset = Watson's width + the station gap.
  // - chipStationOffset = whatever stands left of the chip + the
  //   chip clear: celebrate cluster (Watson's celebrate offset +
  //   his width) / Watson + Holmes / Watson alone / Holmes alone.
  /* PR B (carry-in c): the offset arithmetic now lives in the pure
   * stationChipOffsetPx / stationHolmesOffsetPx (watson-walk.ts),
   * unit-pinned for every figure combination — including the
   * Holmes-alone branch (HOLMES_BOX.w + CHIP_CLEAR_PX = 78) that
   * PR A recorded as unreachable from viewForState. It stays
   * unreachable in PR B: WALKING moves Watson WITHIN the station
   * cluster and never puts Holmes alone at the station. */
  const holmesStationOffset = stationHolmesOffsetPx({
    celebrating,
    watsonAtStation,
  });
  const celebrateClusterW = Math.round(
    CELEBRATE_LAYOUT.watsonOffsetPx.x + WATSON_DOCK_W,
  );
  const chipStationOffset = stationChipOffsetPx({
    celebrating,
    celebrateClusterW,
    watsonAtStation,
    holmesAtStation,
  });
  /* Listen clearance (cure, panel round 1 BLOCK): in tap speech mode
   * the Listen button sits at anchor.left + 152, ≈108 px wide →
   * [+152, +260], in the same z-31 band as the chip and the station
   * Holmes-mute — the chip's [+182, +226] box sat ON Listen's centre
   * and the mute's [+104, +174] box ate its left edge, leaving Listen
   * a ≈32 px hittable strip (< the 44 px floor) whose mis-taps muted
   * (muting flips speech off, which unmounts Listen itself). While
   * Listen shows, the three controls are separated geometrically:
   * - the chip row LIFTS one row up (LISTEN_CLEARANCE_PX above the
   *   anchor line): the Listen button is at most 48 px tall, so the
   *   lifted chip's bottom edge clears Listen's top edge by ≥ 8 px
   *   at any horizontal position;
   * - the station Holmes-mute NARROWS to a 44 px strip (the
   *   accessibility floor, detective.css) at [+104, +148], 4 px
   *   clear of Listen's left edge at +152.
   * The anchor-null fallback (Listen at left 164, right edge ≈272)
   * fits the same rules inside 390 px: chip at 12 + 182 = 194 lifted
   * to bottom 96 + 56 = 152, mute strip [116, 160] vs Listen from
   * 164. Pairwise separation is proven in
   * tests/e2e/detective-sound.spec.ts (tap-mode station proof). */
  const LISTEN_CLEARANCE_PX = 56;
  const stationSoundShown =
    stationReady && (stationFigures.length > 0 || celebrateEl != null);
  const stationSoundEl = stationSoundShown ? (
    <div
      className={
        gutterStation
          ? "detective-host-sound detective-host-sound-gutter"
          : "detective-host-sound"
      }
      style={
        gutterStation
          ? {
              left: gutterLeft,
              top:
                gutterCentreTop +
                (showListen
                  ? GUTTER_CHIP_BELOW_LISTEN_PX
                  : GUTTER_BELOW_FIGURE_PX),
              transform: gutterSideTransform,
              transition: gutterWalkTransition,
            }
          : anchor
            ? {
                left: anchor.left + chipStationOffset,
                top: showListen
                  ? anchor.top - LISTEN_CLEARANCE_PX
                  : anchor.top,
              }
            : {
                left: 12 + chipStationOffset,
                bottom: showListen ? 96 + LISTEN_CLEARANCE_PX : 96,
                top: "auto",
                transform: "none",
              }
      }
    >
      {soundChip}
      {mutedBadge}
    </div>
  ) : null;
  const stationHolmesMuteEl = holmesAtStation && (!stagingOn || celebrating) ? (
    <div
      className="detective-host-holmes-mute"
      style={
        anchor
          ? { left: anchor.left + holmesStationOffset, top: anchor.top }
          : {
              left: 12 + holmesStationOffset,
              bottom: 96,
              top: "auto",
              transform: "none",
            }
      }
    >
      <button
        type="button"
        className={
          showListen && holmesStationOffset > 0
            ? "detective-holmes-mute detective-holmes-mute-listen"
            : "detective-holmes-mute"
        }
        data-testid="detective-holmes-mute"
        aria-label="Ask Holmes to repeat this clue"
        onClick={toggleSoundFromHolmes}
      />
    </div>
  ) : null;
  /* Exactly ONE chip + badge in every state (cure, Game Developer):
   * the guards are mutually exclusive — the station cluster wins
   * whenever it renders, the map cluster only when it does not.
   * During NOTE_MARK the placement splits (Watson at the station,
   * Holmes at the dock), so the old independent guards BOTH fired
   * and painted two chips + two badges with duplicate testids. */
  const mapSoundEl =
    !stationSoundShown && (holmesOnMap || watsonOnMap) ? (
      <div className="detective-host-sound-map">
        {soundChip}
        {mutedBadge}
      </div>
    ) : null;
  /* No tap-Holmes alias on the map (PT-1): the invisible 70x104
   * button over his figure swallowed map taps meant as guesses.
   * Holmes's figure is pointer-events: none, so a tap where he
   * stands now places a guess like anywhere else on the map. The
   * sound chip above stays the tappable mute on the map; Watson's
   * replay and the station/flank Holmes aliases are unchanged. */

  /* Flank row (STAGE): Holmes at the left of the clue card,
   * vertically centred on it like Watson's station — the same
   * top as the gutter station (translateY(-50%)), only the left
   * differs (flankHolmesX, watson-walk.ts). Frozen: no walk
   * transform, no transition — he appears at his post. The mute
   * alias rides over his figure, preserving the tap-Holmes mute
   * from the map dock he no longer visits. */
  const flankHolmesEl =
    holmesFlanked && flankMode === "row" && anchor ? (
      <div
        className="detective-host-flank"
        data-testid="detective-flank"
        data-flank-mode="row"
        data-holmes-placement={effectivePlacement}
        data-phase={view.phase}
        aria-hidden="true"
        style={{
          left: flankHolmesX(anchor.left),
          top: gutterCentreTop,
          transform: "translateY(-50%)",
        }}
      >
        {holmesEl}
      </div>
    ) : null;
  const flankHolmesMuteEl =
    holmesFlanked && flankMode === "row" && anchor ? (
      <div
        className="detective-host-flank-mute"
        style={{
          left: flankHolmesX(anchor.left),
          top: gutterCentreTop,
          transform: "translateY(-50%)",
        }}
      >
        <button
          type="button"
          className="detective-holmes-mute"
          data-testid="detective-holmes-mute"
          aria-label="Ask Holmes to repeat this clue"
          onClick={toggleSoundFromHolmes}
        />
      </div>
    ) : null;

  /* Flank strip (STAGE): the bookend strip above the active clue
   * card, in-flow via the LoopScreen slot — Holmes at the left
   * end, Watson at the right end (his station side), Listen +
   * the sound chip in the clear middle. Plain page flow: no
   * transition, no animation, no travel — the figures are simply
   * there when the clue opens. The tap aliases ride over their
   * figures (mute over Holmes, replay over Watson), preserving
   * the tap behaviours from the dock/station they replace. The
   * strip renders exactly when the flank engages in strip mode;
   * the slot stays empty (zero height) otherwise. */
  const stripEl =
    holmesFlanked && flankMode === "strip" && stripSlotEl ? (
      createPortal(
        <div
          className="detective-flank-strip"
          data-testid="detective-flank-strip"
          data-flank-mode="strip"
          data-holmes-placement={effectivePlacement}
          data-phase={view.phase}
        >
          <div className="detective-flank-strip-figure">
            {holmesEl}
            <button
              type="button"
              className="detective-holmes-mute detective-flank-strip-alias"
              data-testid="detective-holmes-mute"
              aria-label="Ask Holmes to repeat this clue"
              onClick={toggleSoundFromHolmes}
            />
          </div>
          <div className="detective-flank-strip-middle">
            {showListen ? (
              <div data-testid="detective-listen">{listenButton}</div>
            ) : null}
            <div className="detective-flank-strip-sound">
              {soundChip}
              {mutedBadge}
            </div>
          </div>
          <div className="detective-flank-strip-figure">
            {watsonEl}
            {showWatsonReplay ? (
              <button
                type="button"
                className="detective-watson-replay detective-flank-strip-alias"
                data-testid="detective-watson-replay"
                aria-label="Ask Watson to repeat this clue"
                onClick={onWatsonReplay}
              >
                {watsonReplayBadge}
              </button>
            ) : null}
          </div>
        </div>,
        stripSlotEl,
      )
    ) : null;

  /* The bench (staging): in-flow, rendered where LoopScreen mounts
   * the host — directly under the map. Seated stage: both figures
   * behind the bench board (it paints over their legs), a coffee
   * cup in each hand — one mug for Holmes, one for Watson, sip
   * and talk — Holmes's watch glance running (CSS). Standing
   * stage: the board has faded and the cups are GONE with the
   * seated scene (owner ruling 2026-12-16: no cups left on the
   * bench, none in standing Holmes's hands), Watson is at his
   * station, Holmes stands in the slot. Entering: the slot collapses to zero height
   * behind his step onto the map; then this element unmounts. */
  const cupSvg = (cls: string, testId: string) => (
    <svg className={cls} data-testid={testId} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7,3 q1.5,2 0,4 M12,3 q1.5,2 0,4 M17,3 q1.5,2 0,4" stroke="#b9c4cc" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M4,10 h15 v5 a5,5 0 0 1 -5,5 h-5 a5,5 0 0 1 -5,-5 Z" fill="#fffdf6" stroke="#171310" strokeWidth="1.7" />
      <path d="M19,11 h1.5 a2.8,2.8 0 0 1 0,5.6 H19" fill="none" stroke="#171310" strokeWidth="1.7" />
      <ellipse cx="11.5" cy="10.2" rx="7" ry="1.1" fill="#6b4423" />
    </svg>
  );
  /* Close-berth cure (2026-11-07, defect 1): the bench exists only
   * while the case is PLAYING. The gate as shipped keyed off the
   * staging stage alone, so any non-"gone" stage re-rendered the
   * furniture (board + standing Holmes) over
   * the already-closed state for as long as the selection read took
   * to drain — indefinitely if that speech stalled. With `status`
   * in the gate the closed state is structurally bench-free from
   * the same render that first shows "Case closed", whatever the
   * stage machine does; the status-driven C3 entry above still runs
   * so Holmes lands at his designed dock/station positions for the
   * endings instead of vanishing with the slot. Bench during
   * CASE_OPEN (status "playing") is exactly as shipped. */
  const benchEl =
    stagingOn && stagingStage === "bench" && status === "playing" ? (
      <div
        className="detective-bench"
        data-testid="detective-bench"
        data-staging-stage={stagingStage}
        aria-hidden="true"
      >
        {/* Cure C1 (iii): while muted, the pair's muted badge
            latches on the bench slot — the badge only; the sound
            chip stays suppressed with Watson's station cluster, so
            PR C's exactly-one-chip invariant holds in this state
            too (zero chips on the bench, one badge). */}
        {benchStage && mutedBadge ? (
          <div className="detective-bench-muted">{mutedBadge}</div>
        ) : null}
        <div className="detective-bench-figures">
          {stagingStage === "bench" ? (
            <>
              {/* Cure C1 (ii): the bench rigs speak the CASE_OPEN
                  duet — speaking follows speakingWho, so Holmes's
                  instruction line is visibly spoken by bench Holmes
                  and Watson's by bench Watson. Their poses stay the
                  seated bench poses; only the mouth flap follows
                  the speaker. */}
              {/* Owner reference order: Holmes left, Watson right. */}
              <div className="detective-bench-figure" data-bench="holmes" data-detective="holmes">
                <HolmesRig pose="dock" facing="right" speaking={speakingWho === "holmes"} halo={stagingOn} />
              </div>
              <div className="detective-bench-figure" data-bench="watson" data-detective="watson">
                <WatsonRig pose="station-idle" facing="left" speaking={speakingWho === "watson"} halo={stagingOn} />
              </div>
            </>
          ) : null}
          {/* No bench figure mid-case (review cure): standing stage
              shows no figure in the slot; Holmes is at his dock. */}
          {/* Entering: NO bench figure. Holmes leaves WITH the
              map-side entry walk (same beat); the slot collapses
              empty. A lingering bench figure — even fading — could
              paint over the first clue card: on a sheet dismiss the
              card scrolls up inside its own scroller by the full
              slot height while the slot is still mid-collapse
              (staging E2E entry window measured the overlap). The
              zero-overlap law outranks the bench-exit fade. */}
        </div>
        {/* Cups exist ONLY in the seated scene: one mug in each
            figure's hand while they sip and talk. When the pair
            rise the cups leave with that scene — none rest on the
            bench and none appear in standing Holmes's hands
            (owner ruling 2026-12-16). */}
        {cupSvg("detective-bench-cup detective-bench-cup-watson", "detective-coffee-watson")}
        {cupSvg("detective-bench-cup detective-bench-cup-holmes", "detective-coffee-holmes")}
        <svg
          className="detective-bench-board"
          data-testid="detective-bench-board"
          viewBox="0 0 340 62"
          aria-hidden="true"
        >
          <rect x="6" y="6" width="328" height="13" rx="4" fill="#8a5a33" stroke="#171310" strokeWidth="2" />
          <rect x="6" y="24" width="328" height="22" rx="4" fill="#a06a3a" stroke="#171310" strokeWidth="2" />
          <rect x="22" y="46" width="12" height="14" fill="#8a5a33" stroke="#171310" strokeWidth="2" />
          <rect x="306" y="46" width="12" height="14" fill="#8a5a33" stroke="#171310" strokeWidth="2" />
        </svg>
      </div>
    ) : null;
  return (
    <>
      {benchEl}
      <p className="sr-only" role="status" aria-live="polite" data-testid="detective-caption-live">
        {caption?.text ?? ""}
      </p>
      {listenEl}
      {watsonReplayStationEl}
      {stationSoundEl}
      {stationHolmesMuteEl}
      {flankHolmesEl}
      {flankHolmesMuteEl}
      {stripEl}
      {stationReady && !celebrateOnMap && !failOnMap && (stationFigures.length > 0 || celebrateEl) ? (
        <div
          className={
            gutterStation
              ? "detective-host-station detective-host-station-gutter"
              : "detective-host-station"
          }
          data-testid="detective-station"
          data-companion={companionMode}
          data-holmes-placement={effectivePlacement}
          data-phase={view.phase}
          data-degradation={degradationAttr}
          data-walk-mode={degradation.walkMode}
          data-speech-mode={degradation.speechMode}
          data-staging={stagingOn ? stagingStage : "off"}
          data-watson-walk={
            walkOn ? (watsonWalking ? "walking" : "idle") : "off"
          }
          aria-hidden="true"
          onTransitionEnd={(e) => {
            // PR B arrival: the cluster's own transform transition
            // ending is the primary arrival signal (the fallback
            // timer in beginWatsonWalk covers its absence).
            if (
              e.propertyName === "transform" &&
              e.target === e.currentTarget
            ) {
              arriveWatsonRef.current(walkGenRef.current);
            }
          }}
          style={
            gutterStation
              ? {
                  left: gutterLeft,
                  top: gutterCentreTop,
                  transform: gutterWalkTransform,
                  transition: gutterWalkTransition,
                }
              : anchor
                ? { left: anchor.left, top: anchor.top }
                : { left: 12, bottom: 96, top: "auto", transform: "none" }
          }
        >
          {celebrateEl ?? stationFigures}
        </div>
      ) : null}
      {(holmesOnMap || holmesStandingDock || watsonOnMap || celebrateOnMap || failOnMap) && mapEl
        ? createPortal(
            <>
              {failOnMap ? (
                <div
                  className="detective-host-map detective-host-map-celebrate"
                  data-testid="detective-ending-map"
                  data-phase={view.phase}
                  aria-hidden="true"
                >
                  <div className="detective-host-dock">
                    {holmesEl && !holmesOnMap && !holmesFlanked ? <span key="h">{holmesEl}</span> : null}
                    {watsonEl && !watsonOnMap ? <span key="w">{watsonEl}</span> : null}
                  </div>
                </div>
              ) : null}
              {celebrateOnMap ? (
                <div
                  className="detective-host-map detective-host-map-celebrate"
                  data-testid="detective-celebrate-map"
                  data-phase={view.phase}
                  aria-hidden="true"
                >
                  <div className="detective-host-dock">{celebrateEl}</div>
                </div>
              ) : null}
              <div
                className="detective-host-map"
                data-testid="detective-host"
                data-companion={companionMode}
                data-holmes-placement={effectivePlacement}
                data-phase={view.phase}
                data-degradation={degradationAttr}
                data-walk-mode={degradation.walkMode}
                data-speech-mode={degradation.speechMode}
                aria-hidden="true"
              >
                {watsonOnMap && watsonEl ? (
                  <div className="detective-host-dock detective-host-dock-watson" data-testid="detective-dock">
                    {watsonEl}
                  </div>
                ) : null}
                {holmesStandingDock && holmesEl ? (
                  <div className="detective-host-dock" data-testid="detective-standing-dock">
                    {holmesEl}
                  </div>
                ) : null}
                {holmesMapEl}
              </div>
              {/* Unit A: the tap-Watson control rides the same portal
                  but OUTSIDE the aria-hidden map root, over Watson's
                  dock figure (see the station element above). */}
              {watsonReplayDockEl}
              {/* PR C: the pair's sound chip rides the same portal,
                  likewise OUTSIDE the aria-hidden map root — real
                  buttons must stay reachable. */}
              {mapSoundEl}
            </>,
            mapEl,
          )
        : null}
    </>
  );
}
