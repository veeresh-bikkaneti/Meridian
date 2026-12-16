/**
 * Shell notices (TD-06.19b): the home and run notice elements, moved
 * verbatim out of the game composer (src/routes/-game-app.tsx). They
 * sit beside the composer in the shell layer; the composer is their
 * only consumer.
 *
 * Both builders are PURE functions (no hooks): the composer owns all
 * notice state and every placement site, these builders only turn the
 * state into elements. buildPreBootNotices runs before the composer's
 * `if (!ready)` early return, exactly where its three constructions
 * stood; buildShellNotices is called once, immediately after that
 * return, so the boot path does no post-return notice work.
 */
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { discardedNoticeText, type DiscardedNotice } from "@/game/shell-helpers";
import type { Edition, Run } from "@/game/run";
import type { PickerDifficulty } from "@/game/tier-filter";
import { hasSeenTutorial } from "@/game/tutorial";
import type { ChallengeRoute } from "@/game/challenge";
import type { MapMode } from "@/lib/map-mode";
import { SCOUT_COPY } from "@/components/scout-copy.ts";
import { Button } from "@/components/ui/button";
import { RunStartNotice } from "@/components/run-start-notice";
import { ChallengeWelcome } from "@/components/challenge-welcome";
import { TutorialInvite } from "@/components/tutorial-overlay";
import type { FirstVisitPrompt } from "@/components/ui/first-visit-queue";
import { startNoticeTarget } from "@/routes/-game-app/start-notice";

/** The three notice elements the composer builds before its boot return. */
export interface PreBootNoticesInput {
  resetToast: string | null;
  idleWarn: boolean;
  mapModeAnnouncement: string;
}

export interface PreBootNotices {
  resetToastEl: ReactNode;
  idleToast: ReactNode;
  mapModeAnnouncer: ReactNode;
}

export function buildPreBootNotices(input: PreBootNoticesInput): PreBootNotices {
  const { resetToast, idleWarn, mapModeAnnouncement } = input;
  // Any interaction keeps the session alive; also dismisses the idle warning.
  // Reset success toast: rendered in the run branch (ReviewComplete is
  // a Play surface) and the home branch alike, like idleToast below.
  const resetToastEl = resetToast ? (
    <div className="agep-toast" role="status" data-testid="reset-history-toast">
      {resetToast}
    </div>
  ) : null;
  // Non-blocking idle warning. Rendered on EVERY screen where a session
  // can be live — in-game and the edition picker alike — so the 2-minute
  // kick never surprises. (The "Editions" button leaves the run while the
  // session stays alive, so picker-only rendering would miss it.)
  const idleToast = idleWarn ? (
    <div
      role="status"
      className="fixed inset-x-4 top-16 z-50 mx-auto max-w-md rounded-xl border border-line bg-surface p-4 text-center text-sm text-fg shadow-xl"
    >
      Still there? Your game ends after 2 minutes of no activity — do anything to keep playing.
    </div>
  ) : null;
  // Block A: the manual-switch live region. Rendered as the FIRST
  // child of every screen branch below, so React reconciles the same
  // DOM node across the Play → home branch switch and the node
  // survives holding the new text — a live region only announces when
  // an existing node's text changes. (A region inside the toggle
  // could never do this: it unmounted with Play in the very commit
  // that set its text.)
  const mapModeAnnouncer = (
    <p className="sr-only" role="status" data-testid="map-mode-announcer">
      {mapModeAnnouncement}
    </p>
  );
  return { resetToastEl, idleToast, mapModeAnnouncer };
}

/** What a run start is loading or failed to load (the composer's start state). */
export interface ShellNoticeStartTarget {
  edition: Edition;
  regionId: string;
  regionName: string;
  choice: PickerDifficulty;
}

/** A validated mc2 challenge waiting on its welcome card (Package A). */
export interface ShellNoticePendingChallenge {
  route: ChallengeRoute;
  hasSavedRun: boolean;
}

/**
 * Everything the post-boot notices read: the notice state itself plus
 * the setters and handlers their dismiss and retry buttons call. All
 * of it stays owned by the composer; this is a read view of it.
 */
export interface ShellNoticesInput {
  run: Run | null;
  starting: ShellNoticeStartTarget | null;
  startError: (ShellNoticeStartTarget & { message: string; staleBuild: boolean }) | null;
  retryLastOpen: () => void;
  dismissStartError: () => void;
  refreshForNewBuild: () => void;
  discardedNotice: DiscardedNotice | null;
  setDiscardedNotice: Dispatch<SetStateAction<DiscardedNotice | null>>;
  setIdleEndedNote: Dispatch<SetStateAction<boolean>>;
  landHomeFocusRef: { current: boolean };
  discardedNoticeAnnouncement: string;
  idleEndedNote: boolean;
  mapSwitchedNote: MapMode | null;
  setMapSwitchedNote: Dispatch<SetStateAction<MapMode | null>>;
  autoScoutNote: boolean;
  setAutoScoutNote: Dispatch<SetStateAction<boolean>>;
  challengeBootNotice: { title: string; detail: string | null } | null;
  pendingChallenge: ShellNoticePendingChallenge | null;
  welcomeMapPick: MapMode | null;
  mapMode: MapMode;
  setWelcomeMapPick: Dispatch<SetStateAction<MapMode | null>>;
  setPendingChallenge: Dispatch<SetStateAction<ShellNoticePendingChallenge | null>>;
  startPendingChallenge: () => void;
  inviteDismissed: boolean;
  onTakeTour: () => void;
  onDismissInvite: () => void;
  readAloudPrefEntry: (onAnswered: () => void) => FirstVisitPrompt | null;
  bumpPromptQueue: Dispatch<SetStateAction<number>>;
}

export interface ShellNotices {
  runStartNotice: ReactNode;
  loadNotice: ReactNode;
  discardedNoticeEl: ReactNode;
  discardedNoticeAnnouncer: ReactNode;
  idleNotice: ReactNode;
  mapSwitchedNotice: ReactNode;
  autoScoutNotice: ReactNode;
  challengeBootNoticeEl: ReactNode;
  challengeWelcomeEl: ReactNode;
  firstVisitPrompts: FirstVisitPrompt[];
}

export function buildShellNotices(input: ShellNoticesInput): ShellNotices {
  const {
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
  } = input;
  // In-run run-start feedback. Only while a run is on screen: from the menu the
  // existing "Loading places" screen and loadNotice already cover it, and the
  // very first run (no run yet) never shows this. The status region inside is
  // always mounted while a run exists so announcements are reliable.
  const startTarget = starting ?? startError;
  const noticeTarget = run && startTarget ? startNoticeTarget(run, startTarget) : null;
  const runStartNotice = run ? (
    <RunStartNotice
      loadingLabel={starting && noticeTarget ? noticeTarget.label : null}
      error={
        !starting && startError && noticeTarget
          ? {
              label: noticeTarget.label,
              scope: noticeTarget.scope,
              staleBuild: startError.staleBuild,
              onTryAgain: retryLastOpen,
              onKeepPlaying: dismissStartError,
              onRefresh: refreshForNewBuild,
            }
          : null
      }
    />
  ) : null;

  // TD-06.4: hoisted — the single-return frame needs every branch's
  // notices computed up front (pure JSX/storage reads, no effects).
  const loadNotice = startError ? (
    startError.staleBuild ? (
      <div
        role="alert"
        className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-fg"
      >
        <p>A new version of Meridian is available.</p>
        <Button type="button" onClick={refreshForNewBuild}>
          Refresh
        </Button>
      </div>
    ) : (
      <div
        role="alert"
        className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-fg/30 bg-surface p-4 text-base text-fg"
      >
        <p>{startError.message}</p>
        {/* F8: never a button-less soft-strand — mirror the in-run
            start notice's Try again (a plain reload). */}
        <Button type="button" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    )
  ) : null;

  // Wave 1 P0 Item 1: the one shared discarded-run notice. When it is
  // present it IS the idle card too (the inactivity copy keeps the old
  // sentence verbatim, plus the played summary), so the old card is
  // suppressed while it stands — home shows one notice, never two.
  const discardedNoticeEl = discardedNotice ? (
    <div
      data-testid="discarded-notice"
      className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-fg"
    >
      <p>{discardedNoticeText(discardedNotice)}</p>
      <Button
        type="button"
        variant="secondary"
        onClick={() => {
          setDiscardedNotice(null);
          setIdleEndedNote(false);
          // Fix round L1: dismissing the discarded notice lands focus
          // on the home heading (the landHomeFocusRef target), not
          // <body>. The idle notice's own Dismiss is untouched.
          landHomeFocusRef.current = true;
        }}
      >
        Dismiss
      </Button>
    </div>
  ) : null;

  // Fix round L2: the discarded notice's sole live region. Always
  // rendered on home (never conditional on the notice), mirroring the
  // map-mode announcer: the effect near the discardedNotice state
  // fills it after mount and clears it on dismiss, so each notice is
  // a real text change. The visible notice carries no live role, so
  // this text is announced exactly once per notice, never twice.
  const discardedNoticeAnnouncer = (
    <p className="sr-only" role="status" data-testid="discarded-notice-announcer">
      {discardedNoticeAnnouncement}
    </p>
  );

  // Shown once on the home screen after the idle kill.
  const idleNotice = idleEndedNote && !discardedNotice ? (
    <div
      role="status"
      className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-fg"
    >
      <p>Your game ended after 2 minutes of inactivity. Pick an edition to start a new game.</p>
      <Button type="button" variant="secondary" onClick={() => setIdleEndedNote(false)}>
        Dismiss
      </Button>
    </div>
  ) : null;

  // Block B: shown on the home screen after a manual map switch lands
  // the player there — the deliberate switch gets at least the visible
  // acknowledgement the idle kill above already had. Same pattern and
  // slot as the idle notice; the text adds the fact the popover
  // warning could not carry: the score was kept.
  //
  // Deliberately NO role="status" here (re-vote BLOCK-3): the manual
  // handler sets the hoisted announcer's text in the same commit that
  // mounts this notice, so a second live region would announce the
  // same event twice on some screen readers. The announcer is the
  // sole speaker; this notice is the persistent visual record only.
  const mapSwitchedNotice = mapSwitchedNote ? (
    <div
      data-testid="map-switched-notice"
      className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-fg"
    >
      <p>
        {mapSwitchedNote === "scout"
          ? SCOUT_COPY.switchedNoticeOn
          : SCOUT_COPY.switchedNoticeOff}
      </p>
      <Button type="button" variant="secondary" onClick={() => setMapSwitchedNote(null)}>
        Dismiss
      </Button>
    </div>
  ) : null;

  // Block C: shown on the home screen when THIS boot silently
  // auto-switched to Scout — non-blocking, dismissible, same slot.
  // No role="status" either (re-vote BLOCK-3): the hoisted announcer
  // is the screen's one speaking region for map-mode events.
  const autoScoutNotice = autoScoutNote ? (
    <div
      data-testid="scout-auto-notice"
      className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-fg"
    >
      <p>{SCOUT_COPY.autoSwitchNote}</p>
      <Button type="button" variant="secondary" onClick={() => setAutoScoutNote(false)}>
        Dismiss
      </Button>
    </div>
  ) : null;

  // Friend-challenge boot notice: shown on Home when this boot followed
  // a tapped `#c=` link that could not be loaded with the flag on (see
  // challengeBootNotice above). role="status" makes it a live region, so
  // a screen reader announces it as Home appears; it stays for the whole
  // boot (no dismiss, no timer) because the link is already gone from
  // the URL — this notice is the only record the failure happened.
  const challengeBootNoticeEl = challengeBootNotice !== null ? (
    <div
      role="status"
      data-testid="challenge-boot-notice"
      className="mb-4 rounded-xl border border-line bg-surface p-4 text-base text-fg"
    >
      <p>{challengeBootNotice.title}</p>
      {challengeBootNotice.detail ? (
        <p className="mt-1">{challengeBootNotice.detail}</p>
      ) : null}
    </div>
  ) : null;

  /**
   * The mc2 welcome card (Package A): shown on Home after a challenge
   * link validates, BEFORE anything is displaced. It states the route
   * (places + region), the circle, the fairness line, and — when the
   * player has a game in progress — that their game is saved and waiting.
   * One action: Start. The displacement commits on that tap, never on
   * the link's arrival (manifest C6).
   */
  // The received-challenge welcome card: an overlay on Home, shown
  // only between a validated mc2 boot and the player's Start tap.
  const challengeWelcomeEl = pendingChallenge ? (
    <ChallengeWelcome
      route={pendingChallenge.route}
      hasSavedRun={pendingChallenge.hasSavedRun}
      mapMode={welcomeMapPick ?? mapMode}
      onMapModeSelect={setWelcomeMapPick}
      onStart={() => startPendingChallenge()}
      onDismiss={() => {
        setWelcomeMapPick(null);
        setPendingChallenge(null);
      }}
    />
  ) : null;

  // The first-run tutorial invitation: an inline banner on the top-level
  // menu only. It never blocks play — every edition button stays one tap
  // away — and it appears at most once ever (the seen-flag persists).
  const showTutorialInvite = !inviteDismissed && !hasSeenTutorial();

  // Item 9 (INV4): the first-visit prompts share one queue — Scout Map
  // notice → tour banner → read-aloud sheet — so at most one is visible
  // at any moment. Each prompt keeps its own seen-store and dismiss
  // path; the queue only sequences visibility: this list holds the
  // prompts that currently want to show, in queue order, and
  // FirstVisitQueue renders the first of them. PT-4: the storyteller
  // greeting on the Map Games shelf is held while this list is
  // non-empty, and a friend-challenge welcome card goes first — the
  // queue waits behind it instead of stacking under its overlay.
  const firstVisitPrompts: FirstVisitPrompt[] = [];
  if (pendingChallenge) {
    return {
      runStartNotice,
      loadNotice,
      discardedNoticeEl,
      discardedNoticeAnnouncer,
      idleNotice,
      mapSwitchedNotice,
      autoScoutNotice,
      challengeBootNoticeEl,
      challengeWelcomeEl,
      firstVisitPrompts,
    };
  }
  if (autoScoutNotice) firstVisitPrompts.push({ id: "scout-notice", node: autoScoutNotice });
  if (showTutorialInvite) {
    firstVisitPrompts.push({
      id: "tour-invite",
      node: <TutorialInvite onTakeTour={onTakeTour} onDismiss={onDismissInvite} />,
    });
  }
  // The read-aloud sheet entry is the age-profile host's (it owns the
  // prompt); the queue order here is unchanged — scout, tour, sheet.
  const readAloudEntry = readAloudPrefEntry(() => bumpPromptQueue((n) => n + 1));
  if (readAloudEntry) firstVisitPrompts.push(readAloudEntry);
  return {
    runStartNotice,
    loadNotice,
    discardedNoticeEl,
    discardedNoticeAnnouncer,
    idleNotice,
    mapSwitchedNotice,
    autoScoutNotice,
    challengeBootNoticeEl,
    challengeWelcomeEl,
    firstVisitPrompts,
  };
}
