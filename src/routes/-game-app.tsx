import { distanceKm } from "@/game/geo";
import { placesFor, storyForBand } from "@/game/generated-places";
import { CURRENT_BUILD_ID, isNewBuildDeployed, staleRefreshRecentlyUsed } from "@/game/build-staleness";
import {
  handlePageHide,
  stampCleanExitDirty,
} from "@/game/clean-exit";
import { findRegion, STATES, greaterSideKm } from "@/game/regions";
import { shouldFireAiStory } from "@/game/story-ai";
import { continueRun, dropPin, endRun, isResumable, resumeRun, startRun, type Run, type RunPhase } from "@/game/run";
import { dealingPoolFor } from "@/game/easy-curation";
import { startSession } from "@/game/session-facade";
import {
  DIFFICULTY_LABELS,
  EDITION_LABELS,
} from "@/game/session-constants";
import { scoreRingForEdition } from "@/game/score";
// Phase 0 shell split (slice 1): pure helpers moved verbatim to
// src/game/shell-helpers.ts; the shell imports them back.
import {
  boundsFor,
  isDrop,
  isReviewRun,
  isScoredPlace,
  runResultsTotals,
  trailDate,
  type DiscardedNotice,
  type Drop,
} from "@/game/shell-helpers";
import { createDealer, wasClearedCelebrated, markClearedCelebrated, clearClearedMark, memorySeenStore, isBandCleared } from "@/game/trail";
// Run storage helpers (TD-06.18a): the saved-game readers and
// clearers live in their own module beside the composer.
import {
  clearDrop,
  clearMc2Run,
  clearMc3Run,
  poolForRunStart,
  readMc2Run,
  readMc3Run,
  readRun,
} from "@/routes/-game-app/run-storage";
// TD-06.18b: the remaining top-level helpers live in their own
// modules beside the composer (see each file's header).
import { SessionLoadingFallback } from "@/routes/-game-app/-session-loading-fallback";
import { revealStory } from "@/routes/-game-app/story-rewrite";
import { type Menu } from "@/routes/-game-app/menu";
import { globeTierSplitFor } from "@/routes/-game-app/globe-tier-split";
import { buildPreBootNotices, buildShellNotices } from "@/routes/-game-app/-shell-notices";
import { MapErrorBoundary } from "@/components/map-error-boundary";
import { fillSessionFrame, type SessionFrameCtx } from "@/components/frame-sessions";
import { fillHomeFrame, type HomeFrameCtx } from "@/components/frame-home";
import {
  shellMainPropsForScreen,
  usePlayMainProps,
  type ShellFrame,
  type ShellScreenKind,
} from "@/components/use-play-main-props";
import { CHOOSE_MAIN_CLASSNAME } from "@/components/choose";
import { AtlasBackdrop, HeroTrailOverlay, HeroTrekkerOverlay } from "@/components/hero-overlays";
// Home media slots (TD-06.16): the composer owns the @/assets/** and
// passport imports and passes them to Choose as props — choose.tsx
// may not import them directly.
import { EarnedBadgeRow } from "@/components/passport/EarnedBadgeRow";
import { SatelliteMapHost } from "@/map/satellite-map-host";
import { BootSplash } from "@/components/boot-splash";
import "@/components/home-v5.css";
import {
  useBfcacheHomeReset,
  useBootEffects,
} from "@/routes/-game-app/use-boot-effects";
import { useJournalPrefetch } from "@/routes/-game-app/use-journal-prefetch";
import { useRunStartState } from "@/routes/-game-app/use-run-start-state";
import { useRunFlow, withCardTap } from "@/routes/-game-app/use-run-flow";
import { useScreenDiscovery } from "@/routes/-game-app/use-screen-discovery";
import { useHomeActions } from "@/routes/-game-app/use-home-actions";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { directionalHint } from "@/components/ui/hint-logic";
import { canUseHint } from "@/game/age-profile/run-config.ts";
import { RunSummaryCard } from "@/components/run-summary";
// Storyteller banner host (owner directive 2026-10-09): the Storyteller
// sits IN THE BANNER beside the Meridian branding — always visible, mobile
// and desktop. React.lazy — the host (and its copy chunk) never lands in
// the initial bundle. The shell (skeleton + error boundary) is a light
// module bundled with the main chunk; the boundary fails closed to a static
// figure so the banner never breaks home. Comet is retired as a host: a
// silent ~30px emblem stays in the eyebrow row (aria-hidden, decorative,
// never speaks).
// Age-profile system: the parent-set group (7-10 / 10-18 / 18+). Game
// screens use ONLY this facade — the store is never imported directly.
// The settings screen is React.lazy: zero initial-bundle cost.
import { getAgeGroup, isLoopLocked } from "@/game/age-profile";
import { useAgeProfileHost } from "@/components/age-profile/use-age-profile-host";
import { SubjectsHost } from "@/subjects/shared/SubjectsHost";
import { useShellSession } from "@/components/use-shell-session";
import { useOverlayQueue } from "@/components/use-overlay-queue";
import { useRunController } from "@/components/use-run-controller";
import { useShellRouter } from "@/components/use-shell-router";
import { useChallengeSurface } from "@/components/use-challenge-surface";

import {
  REVEAL_WATCHDOG_MS,
  shouldArmRevealWatchdog,
} from "@/components/reveal-watchdog";
import { isEnabled, loadFlags, getObservabilityEndpoint } from "@/lib/flags";
import {
  installChunkLoadRecovery,
  isChunkLoadError,
  shouldReportChunkFailure,
} from "@/lib/chunk-recovery";
import { consumeRetryScreen } from "@/lib/persisted-screen";
import {
  emitEvent,
  installGlobalErrorHandlers,
  noteRecoverySignal,
  recordMilestone,
  sanitizeError,
  setObservabilityEndpoint,
  wasMapAttributedCrash,
} from "@/lib/observability";
import type { MapMark, MapVariation, ScoutRestoreView } from "@/lib/map-view-types";
import { useMapMode } from "@/map/use-map-mode";
import { TILE_FALLBACK_COPY } from "@/lib/tile-fallback-copy.ts";
import {
  writeLoopOpen,
  peekLoopProgress,
} from "@/game/loop/store";
// F2 bundle split: GeoDetective (Loop) and Cold Trail are play-intent
// screens — they render only when the player opens them (B7: never on
// boot from a saved loopOpen flag — tap-in only). Both screens statically
// import LoopMap, which value-imports maplibre-gl (~1.1 MB) and its
// stylesheet, so a static import here pulled the whole map library into
// the preloaded route chunk. They load through the screen registry
// instead (TD-06.19c): the composer discovers the screen modules once
// at boot and the frame helper renders the claimed one behind Suspense
// + MapErrorBoundary. The hosts still React.lazy their screens — the
// SatelliteMap pattern — so MapLibre loads on demand. The screens have
// no default export, so the lazy factories adapt their named exports
// (the HomeGlobe idiom above).
import { useDifficultyChoice } from "@/components/use-difficulty-choice";
import { useDeckStatus } from "@/components/use-deck-status";
import { useChunkReloadNotice } from "@/components/use-chunk-reload-notice";
import { useResetHistoryToast } from "@/components/use-reset-history-toast";

/**
 * Watched by the inline crash watchdog injected into _shell.html
 * (scripts/crash-watchdog.mjs): set to true once the React root has
 * mounted and painted. The watchdog treats its absence after ~28s as a
 * boot failure. Same local `declare global` pattern as sports-ai.ts.
 */
declare global {
  interface Window {
    __meridian_ready?: boolean;
  }
}

import {
  buildCreationSources,
  buildFreshChallengeShareText,
  CHALLENGE_BROKEN_LINK_COPY,
  CHALLENGE_CHILD_COPY,
  CHALLENGE_FAIRNESS_COPY,
  CHALLENGE_LOAD_FAILURE_COPY,
  CHALLENGE_MAX_PLACES,
  CHALLENGE_MC3_PREFIX,
  CHALLENGE_MIN_PLACES,
  CHALLENGE_REGION_ID,
  CHALLENGE_REGION_NAME,
  CHALLENGE_SHARE_LABEL,
  CHALLENGE_EXACT_SHARE_LABEL,
  CHALLENGE_RESHARE_LABEL,
  CHALLENGE_UNKNOWN_CONTENT_COPY,
  CHALLENGE_UNKNOWN_REGION_COPY,
  CHALLENGE_VERSION_COPY,
  CHALLENGE_VERSION_LINE,
  CHALLENGE_WELCOME_TITLE,
  challengeFreshRouteLabel,
  challengeMidRunLabel,
  challengeRadiusOf,
  challengeRevealLabel,
  challengeRunFields,
  createChallengeRoute,
  dealChallenge,
  encodeChallenge,
  routeCeiling,
  type ChallengeCreation,
  type ChallengeRoute,
} from "@/game/challenge";

export function GameApp() {
  // Boot effects (TD-06.20a): the SFX autoplay gate and the boot
  // palette live in ./-game-app/use-boot-effects.ts.
  useBootEffects();
  // Exactly-once guard for the crash-watchdog ready signal below.
  const readySignaledRef = useRef(false);
  const [run, setRun] = useState<Run | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  // B1 (TD-06.16): the composer's single `<main>` carries the Play
  // branch's class + data attributes — use-play-main-props.ts owns
  // the derivation, so the composer stays under its line ceiling.
  const {
    playMainProps,
    setPlayPlacesState,
    verdictSettled,
    verdictSettledByGesture,
    settleVerdict,
    settleVerdictByGesture,
  } = usePlayMainProps(run);
  // Map-mode cluster (game-app-map step 8): the hook in src/map
  // owns the mode state, its notices and announcement, the boot
  // qualification and the apply paths. GameApp threads the values
  // down as props; the manual toggles' handlers live in
  // use-home-actions.ts (TD-06.20c) — they force-home the run
  // and land focus (shell business).
  const {
    mapMode,
    bootQualified,
    mapModeAnnouncement,
    mapSwitchedNote,
    autoScoutNote,
    scoutUpgradeEligible,
    welcomeMapPick,
    setMapMode,
    setMapModeAnnouncement,
    setMapSwitchedNote,
    setAutoScoutNote,
    setScoutUpgradeEligible,
    setWelcomeMapPick,
    applyMapMode,
    applySessionMapMode,
    applyScoutUpgrade,
    handleWelcomeMapMode,
    qualifyBootMapMode,
    readStoredMapMode,
    writeStoredMapMode,
  } = useMapMode();

  /**
   * Focus landing for the manual switch's forced exit: the switch
   * that had focus is destroyed with Play, so on landing home focus
   * moves to the home h1 (WCAG 2.4.3). handleManualMapMode sets the
   * flag; the effect in use-home-actions fires once Choose
   * has mounted and attached the ref.
   */
  const homeHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const landHomeFocusRef = useRef(false);

  /** "Why Do We Learn This?" Home card: live for everyone since the
   * subjects launch (owner rule, Nov 13: release progressively). It
   * used to be flag-gated behind scalePlay / ?scale=1; the card no
   * longer reads that flag. */

  // GeoDetective mounts its own screen outside the endless-run state
  // machine; it persists under meridian.loop.v2 and never touches the
  // run/drop keys. B7 (owner ruling, 2026-11-09): a new session always
  // lands on Home — the loop NEVER auto-opens from the persisted open
  // flag (meridian.loop.open). The flag is still written on tap-in /
  // leave, and the saved loop (deck/progress/streak in meridian.loop.v2)
  // stays intact, so tapping in resumes the saved mystery where it left
  // off; only the boot auto-open is gone.
  // The 368 rule (owner condition, Stream N Phase 2): the one
  // exception to the bare-visit rule above is the error screen's
  // Try again — its reload carries a one-shot session marker, and
  // boot restores exactly that screen, exactly once. The marker is
  // consumed here, before either open state initialises, so both
  // screens read the one answer.
  const bootRetryRef = useRef<string | null | undefined>(undefined);
  if (bootRetryRef.current === undefined) {
    bootRetryRef.current = consumeRetryScreen();
  }
  const [loopOpen, setLoopOpen] = useState<boolean>(() => bootRetryRef.current === "GeoDetective");
  // Subject picker: session-only open state, set by the why-learn
  // card tap. Never persisted — a reload lands on Home, like the
  // loop's tap-in rule.
  const [subjectsOpen, setSubjectsOpen] = useState<boolean>(false);
  // Age-profile state and overlays (game-app-map step 4): the host
  // hook in ./age-profile owns the profile state, the ask-first
  // hold, the settings wiring and the toast — GameApp only passes
  // the values and slots on to the screens and Home.
  const {
    ageBand,
    ageAsk,
    clearAgeAsk,
    askAgeFirst,
    ageAskGate,
    ageSettingsOpen,
    openAgeSettings,
    ageSettings,
    ageToast,
    ageToastNode,
    lockedLoop,
    readAloudPrefSettings,
    readAloudPrefEntry,
  } = useAgeProfileHost();

  // bfcache restore (TD-06.20a): the pageshow listener lives in
  // ./-game-app/use-boot-effects.ts (useBfcacheHomeReset); the reset
  // itself stays here because it drives this component's state. The
  // callback is stable — clearAgeAsk is a []-deps useCallback in the
  // host and the rest are setState/imports — so the listener
  // registers once, like the inline effect it replaces.
  const restoreHomeOnBfcache = useCallback(() => {
    setSubjectsOpen(false);
    clearAgeAsk();
    writeLoopOpen(false);
    setLoopOpen(false);
  }, [clearAgeAsk]);
  useBfcacheHomeReset(restoreHomeOnBfcache);
  // Journal prefetch (TD-06.20a): the pre-warm effect and its
  // warmed-ids ref live in ./-game-app/use-journal-prefetch.ts.
  useJournalPrefetch(run, loopOpen);
  // Cold Trail (vertical slice): its own screen outside the run machine,
  // persisted under meridian.coldtrail.v2. The open flag
  // (meridian.coldtrail.open) used to restore the screen after a
  // reload (PR #203 panel). The 368 rule supersedes that for boot:
  // a bare visit always lands on Home, and the only boot restore is
  // the error screen's Try-again retry (the session marker consumed
  // above, next to loopOpen). The flag is still written on tap-in /
  // leave; in-progress cases resume from the store when the player
  // taps in.
  const [coldTrailOpen, setColdTrailOpen] = useState<boolean>(() => bootRetryRef.current === "Cold Trail");
  // Post-reload notice (chunk-recovery): set once at boot when the
  // previous page's reload left a notice flag. Deliberately NO
  // auto-dismiss timer (unlike the age toast): a timed status can be
  // deleted before a screen reader reaches it. Close button only.
  const { chunkReloadNotice, consumeChunkReloadNoticeOnce, dismissChunkReloadNotice } =
    useChunkReloadNotice();
  // "Start over" reset (manifest 2026-10-28): the success toast reuses
  // the age-toast styling/lifetime, and historyResetEpoch is the
  // refresh pin (D14) — bumping it remounts Choose (re-reading the
  // mount-only home surfaces) and re-runs useDeckStatus in place.
  const { resetToast, historyResetEpoch, showResetSuccess } = useResetHistoryToast();
  // The ask-first gate overlay: the gate element is the age-profile
  // host's; the Suspense + error boundary stay with the composer
  // (the boundary is a components/root module — see the host file).
  const ageAskOverlay = ageAskGate ? (
    <Suspense fallback={null}>
      <MapErrorBoundary surface="Age picker">
      {ageAskGate}
      </MapErrorBoundary>
    </Suspense>
  ) : null;
  // Step 6 — overlay queue: first-visit, tutorial / invite, celebration / cleared.
  const {
    cleared,
    setCleared,
    celebration,
    setCelebration,
    dismissCelebration,
    celebrationOverlay,
    tutorial,
    setTutorial,
    inviteDismissed,
    setInviteDismissed,
    bumpPromptQueue,
    firstVisitModalOpen,
    setFirstVisitModalOpen,
  } = useOverlayQueue(mapMode);

  // Difficulty picker: one choice applies across Globe → Country → State and
  // survives edition switches. Persisted so it survives reloads too.
  const [difficultyChoice, setDifficultyChoice] = useDifficultyChoice();
  // Run-start state (TD-06.20b): the region-loading state, the
  // start-error state, the run-start generation ref and the
  // start-notice lifecycle live in ./-game-app/use-run-start-state.ts.
  const {
    starting,
    setStarting,
    startError,
    setStartError,
    runStartGenRef,
    dismissStartError,
  } = useRunStartState(run);
  // Step 5 — session, idle watchdog, discarded notice (use-shell-session).
  const {
    session,
    updateSession,
    replaceSession,
    getSession,
    ensureSession,
    killIdleSession,
    idleWarn,
    idleEndedNote,
    discardedNotice,
    discardedNoticeAnnouncement,
    idleTimeoutMs,
    idleWarnMs,
    setDiscardedNotice,
    setIdleWarn,
    setIdleEndedNote,
  } = useShellSession({
    setRun,
    setMenu,
    setTutorial,
    setStartError,
    setMapSwitchedNote,
    clearDrop,
    readRun,
    readMc2Run,
    clearMc2Run,
    clearMc3Run,
  });

  // Step 7 — run controller: commit, openRun, startReview (use-run-controller).
  const { commit, openRun, startReview } = useRunController({
    runStartGenRef,
    setRun,
    setMenu,
    setStarting,
    setStartError,
    setTutorial,
    setCleared,
    setDiscardedNotice,
    ensureSession,
    difficultyChoice,
    readRun,
    poolForRunStart,
    globeTierSplitFor,
  });

  // Step 9 (TD-06.9): the challenge receive/preview surface owns the
  // pending + preview state the router hook writes into, and the
  // commit-on-action callbacks. The composer keeps the render sites.
  const {
    challengeBootNotice,
    setChallengeBootNotice,
    pendingChallenge,
    setPendingChallenge,
    friendChallengesOn,
    challengePreview,
    setChallengePreview,
    challengePickError,
    setChallengePickError,
    startPendingChallenge,
    handleChallengeDone,
    openChallengePicker,
    pickChallengeRegion,
    handleReviewChallenge,
  } = useChallengeSurface({
    commit,
    ensureSession,
    difficultyChoice,
    welcomeMapPick,
    setWelcomeMapPick,
    mapMode,
    handleWelcomeMapMode,
    setMenu,
    setRun,
    setStartError,
    readRun,
    clearMc2Run,
    clearMc3Run,
    clearDrop,
  });

  // Step 10 (TD-06.7): the shell router + boot live in use-shell-router.ts.
  // It owns `ready`, the derived `inAppScreen`, the hash / history writer
  // and listeners, and the boot effect that restores a saved run.
  const { ready, inAppScreen } = useShellRouter({
    commit,
    ensureSession,
    killIdleSession,
    idleTimeoutMs,
    difficultyChoice,
    replaceSession,
    setDiscardedNotice,
    setChallengeBootNotice,
    setMenu,
    setPendingChallenge,
    clearDrop,
    bootRetryRef,
    readRun,
    readMc2Run,
    readMc3Run,
    clearMc2Run,
    clearMc3Run,
    run,
    loopOpen,
    coldTrailOpen,
    subjectsOpen,
    starting,
    menu,
    setLoopOpen,
    setColdTrailOpen,
    setSubjectsOpen,
  });

  /**
   * Adopt the stored session when it is still live (same day, not ended),
   * otherwise start a fresh one. A fresh session seeded from a run that
   * already has results backfills exactly once: those places were never
   * banked into any live session.
   */

  /** Idle kill: end the session and return the player to the home screen.
   * skipNotice (fix round M1) suppresses ONLY the inactivity notice set:
   * the kill, the session clear, and the shadow clear always run. The
   * body boot passes it when an mc2 notice is preserved. */
  useEffect(() => {
    // Observability boots in the router (use-shell-router.ts) at the
    // start of the boot effect, before the crash-loop breaker reads the
    // clean-exit state — see there. This effect installs the global
    // error handlers and the stale-chunk recovery hook.
    installGlobalErrorHandlers();
    // Stale-chunk auto-recovery: registered at boot, before any lazy
    // screen import can fire, so a deploy that lands mid-session
    // reloads the tab once onto the current build instead of stranding
    // the player on a chunk-404 error card (see src/lib/chunk-recovery.ts).
    installChunkLoadRecovery(undefined, {
      buildId: CURRENT_BUILD_ID,
      onRecoverySignal: (signal, facts) => noteRecoverySignal(signal, facts),
    });
    // Scout Map boot qualification (step 8): the map-mode hook
    // resolves the mode pre-mount — before any map instance exists —
    // and settles bootQualified. See src/map/use-map-mode.ts for the
    // write policy (Q3) and the silent auto-switch rules.
    qualifyBootMapMode();
    void loadFlags().then(() => {
      setObservabilityEndpoint(getObservabilityEndpoint());
    });
  }, [qualifyBootMapMode]);

  // Home actions (TD-06.20c): the manual map-mode toggles, the
  // focus landing, the "Start over" reset, the review-deck start
  // and the tutorial handlers live in
  // ./-game-app/use-home-actions.ts.
  const {
    handleManualMapMode,
    handleHomeMapMode,
    handleResetHistory,
    handleReviewDeck,
    onTakeTour,
    onDismissInvite,
    endTutorial,
  } = useHomeActions({
    run,
    runStartGenRef,
    setStarting,
    setStartError,
    setRun,
    setMenu,
    setTutorial,
    setLoopOpen,
    setColdTrailOpen,
    setInviteDismissed,
    setMapMode,
    setMapModeAnnouncement,
    setMapSwitchedNote,
    setAutoScoutNote,
    setScoutUpgradeEligible,
    writeStoredMapMode,
    homeHeadingRef,
    landHomeFocusRef,
    replaceSession,
    showResetSuccess,
    openRun,
    startReview,
    difficultyChoice,
  });

  useEffect(() => {
    if (ready) recordMilestone("boot_ready");
    // Crash-watchdog ready signal: the inline watchdog in _shell.html
    // watches window.__meridian_ready and treats its absence after ~28s
    // as a boot failure. Set it via requestAnimationFrame so the flag
    // lands after first paint, not just after the state commit. Fires
    // exactly once; never throws (SSR/edge-safe).
    if (ready && !readySignaledRef.current) {
      readySignaledRef.current = true;
      // F7d: the post-reload notice is consumed HERE, at the point
      // readiness is signalled — not in the mount effect. A page that
      // mounts then stalls before ready must still hold its notice
      // at the crash watchdog's 28 s check, where a surviving fresh
      // notice is the recovery evidence that stands the watchdog's
      // boot_failure report down.
      consumeChunkReloadNoticeOnce();
      try {
        if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(() => {
            try {
              window.__meridian_ready = true;
            } catch {
              /* flag write is best-effort */
            }
          });
        } else if (typeof window !== "undefined") {
          window.__meridian_ready = true;
        }
      } catch {
        /* the watchdog simply treats a missing flag as not-ready */
      }
    }
  }, [ready, consumeChunkReloadNoticeOnce]);

  useEffect(() => {
    // Crash-loop breaker: a normal unload (reload, tab close, navigation)
    // fires pagehide; a jetsam/WebKit process kill never does. The flag
    // this leaves behind tells the boot effect whether the saved run is
    // safe to auto-resume. handlePageHide takes no event, so it is wrapped
    // here rather than registered directly.
    const onPageHide = () => handlePageHide();
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  // Session actions (TD-06.20b): the reload pair, the scored-place
  // bank, the GeoDetective tap-in and End game live in
  // ./-game-app/use-run-flow.ts.
  const {
    refreshForNewBuild,
    retryLastOpen,
    bankScoredPlace,
    openGeoDetective,
    handleEndGame,
  } = useRunFlow({
    updateSession,
    getSession,
    setCelebration,
    setLoopOpen,
    ageBand,
  });

  // Review-deck status for the picker entry (flag-gated; re-read whenever
  // the app returns to the picker — see useDeckStatus).
  const deckStatus = useDeckStatus(run, historyResetEpoch);

  const { resetToastEl, idleToast, mapModeAnnouncer } = buildPreBootNotices({
    resetToast,
    idleWarn,
    mapModeAnnouncement,
  });

  // Screen discovery (TD-06.20b): the once-at-mount registry
  // discovery lives in ./-game-app/use-screen-discovery.ts.
  const { screens, screensError } = useScreenDiscovery();

  if (!ready) {
    // The boot splash lives in boot-splash.tsx: the index route
    // paints the very same component as its served-HTML fallback
    // (the route is ssr:false — see src/routes/index.tsx), so the
    // markup here and the markup in the prerender can never drift
    // apart and trip a hydration mismatch.
    return <BootSplash />;
  }

  // TD-06.19b: the post-boot notice elements are built by the
  // shell-notices module beside the composer (pure, no hooks) — the
  // composer keeps the state and every placement site below.
  const {
    runStartNotice,
    loadNotice,
    discardedNoticeEl,
    discardedNoticeAnnouncer,
    idleNotice,
    mapSwitchedNotice,
    challengeBootNoticeEl,
    challengeWelcomeEl,
    firstVisitPrompts,
  } = buildShellNotices({
    run,
    starting,
    startError,
    retryLastOpen,
    dismissStartError,
    refreshForNewBuild,
    discardedNotice,
    setDiscardedNotice,
    setIdleEndedNote,
    landHomeFocusRef,
    discardedNoticeAnnouncement,
    idleEndedNote,
    mapSwitchedNote,
    setMapSwitchedNote,
    autoScoutNote,
    setAutoScoutNote,
    challengeBootNotice,
    pendingChallenge,
    welcomeMapPick,
    mapMode,
    setWelcomeMapPick,
    setPendingChallenge,
    startPendingChallenge,
    inviteDismissed,
    onTakeTour,
    onDismissInvite,
    readAloudPrefEntry,
    bumpPromptQueue,
  });

  // TD-06.4: the single shell frame — every branch below fills it in.
  const frame: ShellFrame = { screen: "fragment", content: null, inert: undefined, wrapInert: false,
    before: null, footerAfterMain: null, after: null };

  // TD-06.19c: the five session branches live in fillSessionFrame
  // (src/components/frame-sessions.tsx). The composer keeps the frame,
  // the discovery state, and the menu / Home branches below.
  const sessionCtx: SessionFrameCtx = {
    run,
    loopOpen,
    coldTrailOpen,
    subjectsOpen,
    starting,
    screens,
    screensError,
    satelliteMapHost: SatelliteMapHost,
    subjectsHost: SubjectsHost,
    sessionLoadingFallback: SessionLoadingFallback,
    celebrationOverlay,
    idleToast,
    runStartNotice,
    resetToastEl,
    globeTierSplitFor,
    revealStory,
    clearDrop,
    poolForRunStart,
    session,
    commit,
    bankScoredPlace,
    handleEndGame,
    tutorial,
    setTutorial,
    endTutorial,
    handleChallengeDone,
    startPendingChallenge,
    handleReviewDeck,
    handleResetHistory,
    handleReviewChallenge,
    mapMode,
    handleManualMapMode,
    applyMapMode,
    applySessionMapMode,
    scoutUpgradeEligible,
    applyScoutUpgrade,
    readStoredMapMode,
    ageBand,
    setPlayPlacesState,
    verdictSettled,
    verdictSettledByGesture,
    settleVerdict,
    settleVerdictByGesture,
    cleared,
    setStartError,
    setRun,
    setMenu,
    setCleared,
    setDifficultyChoice,
    openRun,
    replaceSession,
    startSession,
    trailDate,
    setMapSwitchedNote,
    landHomeFocusRef,
    setLoopOpen,
    setColdTrailOpen,
    setCelebration,
    getAgeGroup,
    setSubjectsOpen,
    peekLoopProgress,
    isLoopLocked,
    askAgeFirst,
    openGeoDetective,
    openAgeSettings,
    ageSettings,
    ageSettingsOpen,
    ageAsk,
    ageAskOverlay,
    ageToastNode,
  };
  if (fillSessionFrame(frame, sessionCtx)) {
    // A session branch filled the frame; the menu / Home branches
    // below do not run.
  } else {
    // TD-06.19d: challenge menu, region lists, and Home.
    const homeCtx: HomeFrameCtx = {
      menu,
      setMenu,
      challengeBootNoticeEl,
      challengePickError,
      challengePreview,
      setChallengePreview,
      pickChallengeRegion,
      celebrationOverlay,
      idleToast,
      loadNotice,
      difficultyChoice,
      openRun,
      challengeWelcomeEl,
      ageSettingsOpen,
      ageAsk,
      firstVisitModalOpen,
      historyResetEpoch,
      withCardTap,
      setColdTrailOpen,
      startReview,
      friendChallengesOn,
      askAgeFirst,
      openGeoDetective,
      setSubjectsOpen,
      openChallengePicker,
      handleResetHistory,
      deck: deckStatus,
      setDifficultyChoice,
      firstVisitPrompts,
      setFirstVisitModalOpen,
      bootQualified,
      ageBand,
      openAgeSettings,
      homeHeadingRef,
      mapMode,
      handleHomeMapMode,
      lockedLoop,
      earnedBadgeRow: <EarnedBadgeRow />,
      mapSwitchedNotice,
      discardedNoticeAnnouncer,
      discardedNoticeEl,
      idleNotice,
      chunkReloadNotice,
      ageToast,
      dismissChunkReloadNotice,
      readAloudPrefSettings,
      onTakeTour,
      run,
      loopOpen,
      ageSettings,
      ageAskOverlay,
      ageToastNode,
      resetToastEl,
    };
    fillHomeFrame(frame, homeCtx);
  }

  const mainProps = shellMainPropsForScreen(frame.screen, playMainProps, CHOOSE_MAIN_CLASSNAME);
  const inner = (
    <>
      {mainProps ? <main {...mainProps}>{frame.content}</main> : frame.content}
      {frame.footerAfterMain}
    </>
  );
  return (
    <>
      {mapModeAnnouncer}
      {frame.before}
      {/* The grown-up gate/picker is a full-viewport overlay: the page
          underneath is inert — non-interactive, out of the tab order. The
          ask-first picker and first-visit sheet hold the page the same way
          (the sheet portals outside this subtree, so inert never traps it).
          Home and Subjects always keep the wrapper mounted (frame.wrapInert):
          toggling it with the sheet would remount the whole screen. */}
      {frame.wrapInert ? <div inert={frame.inert}>{inner}</div> : inner}
      {frame.after}
    </>
  );
}
