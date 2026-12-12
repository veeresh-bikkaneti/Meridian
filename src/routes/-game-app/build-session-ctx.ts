/**
 * Session frame ctx assembly (TD-06.20d): the SessionFrameCtx the
 * composer hands to fillSessionFrame, assembled here beside the
 * composer in the shell layer (the -shell-notices pattern). PURE
 * function, no hooks: the composer owns all state and calls every
 * hook; this builder only picks the fields each hook's return
 * contributes, plus the cross-area hosts and leaf helpers the frame
 * helper may not import itself (frame-sessions.tsx is components/
 * root, so the hosts arrive through the ctx, as before). Field
 * order and values are exactly the composer's old inline literal.
 */
import type { ReactNode } from "react";
import { startSession } from "@/game/session-facade";
import { getAgeGroup, isLoopLocked } from "@/game/age-profile";
import { trailDate } from "@/game/shell-helpers";
import { peekLoopProgress } from "@/game/loop/store";
import type { Run } from "@/game/run";
import { SatelliteMapHost } from "@/map/satellite-map-host";
import { SubjectsHost } from "@/subjects/shared/SubjectsHost";
import { SessionLoadingFallback } from "@/routes/-game-app/-session-loading-fallback";
import { revealStory } from "@/routes/-game-app/story-rewrite";
import { globeTierSplitFor } from "@/routes/-game-app/globe-tier-split";
import { clearDrop, poolForRunStart } from "@/routes/-game-app/run-storage";
import type { SessionFrameCtx } from "@/components/frame-sessions";
import type { useMapMode } from "@/map/use-map-mode";
import type { useShellSession } from "@/components/use-shell-session";
import type { useRunController } from "@/components/use-run-controller";
import type { useChallengeSurface } from "@/components/use-challenge-surface";
import type { useAgeProfileHost } from "@/components/age-profile/use-age-profile-host";
import type { useOverlayQueue } from "@/components/use-overlay-queue";
import type { usePlayMainProps } from "@/components/use-play-main-props";
import type { useHomeActions } from "@/routes/-game-app/use-home-actions";
import type { useRunFlow } from "@/routes/-game-app/use-run-flow";
import type { ScreenDiscovery } from "@/routes/-game-app/use-screen-discovery";

/** The notice elements the composer builds before the frame fill. */
export interface SessionCtxNotices {
  idleToast: ReactNode;
  runStartNotice: ReactNode;
  resetToastEl: ReactNode;
}

/** The values the composer itself owns: screen state, the shell
 *  setters the session branches call with null, and the ask-first
 *  overlay element (the Suspense + error boundary stay with the
 *  composer, so the element arrives ready-made). */
export interface SessionCtxOwn {
  run: Run | null;
  loopOpen: boolean;
  coldTrailOpen: boolean;
  subjectsOpen: boolean;
  starting: SessionFrameCtx["starting"];
  setRun: SessionFrameCtx["setRun"];
  setMenu: SessionFrameCtx["setMenu"];
  setStartError: SessionFrameCtx["setStartError"];
  setCleared: SessionFrameCtx["setCleared"];
  setDifficultyChoice: SessionFrameCtx["setDifficultyChoice"];
  setLoopOpen: SessionFrameCtx["setLoopOpen"];
  setColdTrailOpen: SessionFrameCtx["setColdTrailOpen"];
  setSubjectsOpen: SessionFrameCtx["setSubjectsOpen"];
  setMapGamesOpen: SessionFrameCtx["setMapGamesOpen"];
  landHomeFocusRef: SessionFrameCtx["landHomeFocusRef"];
  ageAskOverlay: ReactNode;
}

export function buildSessionCtx(parts: {
  mapMode: ReturnType<typeof useMapMode>;
  shellSession: ReturnType<typeof useShellSession>;
  runController: ReturnType<typeof useRunController>;
  challengeSurface: ReturnType<typeof useChallengeSurface>;
  homeActions: ReturnType<typeof useHomeActions>;
  runFlow: ReturnType<typeof useRunFlow>;
  ageProfile: ReturnType<typeof useAgeProfileHost>;
  overlayQueue: ReturnType<typeof useOverlayQueue>;
  playMain: ReturnType<typeof usePlayMainProps>;
  discovery: ScreenDiscovery;
  notices: SessionCtxNotices;
  own: SessionCtxOwn;
}): SessionFrameCtx {
  const {
    mapMode,
    shellSession,
    runController,
    challengeSurface,
    homeActions,
    runFlow,
    ageProfile,
    overlayQueue,
    playMain,
    discovery,
    notices,
    own,
  } = parts;
  return {
    run: own.run,
    loopOpen: own.loopOpen,
    coldTrailOpen: own.coldTrailOpen,
    subjectsOpen: own.subjectsOpen,
    starting: own.starting,
    screens: discovery.screens,
    screensError: discovery.screensError,
    satelliteMapHost: SatelliteMapHost,
    subjectsHost: SubjectsHost,
    sessionLoadingFallback: SessionLoadingFallback,
    celebrationOverlay: overlayQueue.celebrationOverlay,
    idleToast: notices.idleToast,
    runStartNotice: notices.runStartNotice,
    resetToastEl: notices.resetToastEl,
    globeTierSplitFor,
    revealStory,
    clearDrop,
    poolForRunStart,
    session: shellSession.session,
    commit: runController.commit,
    bankScoredPlace: runFlow.bankScoredPlace,
    handleEndGame: runFlow.handleEndGame,
    tutorial: overlayQueue.tutorial,
    setTutorial: overlayQueue.setTutorial,
    endTutorial: homeActions.endTutorial,
    handleChallengeDone: challengeSurface.handleChallengeDone,
    startPendingChallenge: challengeSurface.startPendingChallenge,
    handleReviewDeck: homeActions.handleReviewDeck,
    handleResetHistory: homeActions.handleResetHistory,
    handleReviewChallenge: challengeSurface.handleReviewChallenge,
    mapMode: mapMode.mapMode,
    handleManualMapMode: homeActions.handleManualMapMode,
    applyMapMode: mapMode.applyMapMode,
    applySessionMapMode: mapMode.applySessionMapMode,
    scoutUpgradeEligible: mapMode.scoutUpgradeEligible,
    applyScoutUpgrade: mapMode.applyScoutUpgrade,
    readStoredMapMode: mapMode.readStoredMapMode,
    ageBand: ageProfile.ageBand,
    setPlayPlacesState: playMain.setPlayPlacesState,
    verdictSettled: playMain.verdictSettled,
    verdictSettledByGesture: playMain.verdictSettledByGesture,
    settleVerdict: playMain.settleVerdict,
    settleVerdictByGesture: playMain.settleVerdictByGesture,
    cleared: overlayQueue.cleared,
    setStartError: own.setStartError,
    setRun: own.setRun,
    setMenu: own.setMenu,
    setCleared: own.setCleared,
    setDifficultyChoice: own.setDifficultyChoice,
    openRun: runController.openRun,
    replaceSession: shellSession.replaceSession,
    startSession,
    trailDate,
    setMapSwitchedNote: mapMode.setMapSwitchedNote,
    landHomeFocusRef: own.landHomeFocusRef,
    setLoopOpen: own.setLoopOpen,
    setColdTrailOpen: own.setColdTrailOpen,
    setCelebration: overlayQueue.setCelebration,
    getAgeGroup,
    setSubjectsOpen: own.setSubjectsOpen,
    setMapGamesOpen: own.setMapGamesOpen,
    peekLoopProgress,
    isLoopLocked,
    askAgeFirst: ageProfile.askAgeFirst,
    openGeoDetective: runFlow.openGeoDetective,
    openAgeSettings: ageProfile.openAgeSettings,
    ageSettings: ageProfile.ageSettings,
    ageSettingsOpen: ageProfile.ageSettingsOpen,
    ageAsk: ageProfile.ageAsk,
    ageAskOverlay: own.ageAskOverlay,
    ageToastNode: ageProfile.ageToastNode,
  };
}
