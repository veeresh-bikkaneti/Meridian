/**
 * Home actions (TD-06.20c): the Home-surface actions — the two
 * manual map-mode toggles, the focus landing after a forced exit,
 * the "Start over" reset, the review-deck start and the first-run
 * tutorial handlers — moved verbatim out of
 * src/routes/-game-app.tsx into a named hook so each can be tested
 * alone. It sits beside the composer in the shell layer, like
 * use-run-flow.ts: the composer is its only consumer.
 *
 * Call order is load-bearing: the hook is called exactly where
 * handleManualMapMode used to be defined — after the boot effect
 * and after every input exists (the last-created are openRun /
 * startReview from useRunController and replaceSession from
 * useShellSession), before every use (the notice builders and both
 * frame contexts), and above the composer's `if (!ready)` early
 * return. The two effects inside (focus landing, tutorial
 * figure-dismiss) register at that point instead of further down;
 * neither shares state with the ready or pagehide effects that now
 * follow them, so the order change is unobservable.
 *
 * The storage writers and platform functions are imported directly
 * (the use-run-flow pattern); only composer-owned state, the two
 * focus refs and other hooks' returns arrive as deps.
 * writeStoredMapMode stays a dep on purpose: useMapMode surfaces it
 * so the shell never imports src/map/capability.ts itself.
 */
import {
  useCallback,
  useEffect,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import type { Edition, Run } from "@/game/run";
import type { PickerDifficulty } from "@/game/tier-filter";
import type { Session } from "@/game/session";
import { isChallengeRun } from "@/game/shell-helpers";
import { clearDrop } from "@/routes/-game-app/run-storage";
import type { Menu } from "@/routes/-game-app/menu";
import type { RunStartError, RunStarting } from "@/components/use-run-controller";
import type { MapMode } from "@/lib/map-mode";
import type { MapModeSource } from "@/map/capability.ts";
import { SCOUT_COPY } from "@/components/scout-copy.ts";
import { SHELF_TITLE_ID } from "@/components/map-games-shelf-title.ts";
import { setReportMapMode } from "@/lib/observability";
import { STORAGE_KEYS } from "@/platform/storage/keys.ts";
import { removeSessionStorageItem } from "@/platform/storage/browser-storage.ts";
import { writeLoopOpen } from "@/game/loop/store";
import { writeColdTrailOpen } from "@/game/coldtrail";
import { resetHistory, type ResetHistoryResult } from "@/game/reset-history";
import {
  TUTORIAL_EDITION,
  TUTORIAL_REGION_ID,
  TUTORIAL_REGION_NAME,
  markTutorialSeen,
  TUTORIAL_INVITE_DISMISS_EVENT,
  type TutorialBeat,
} from "@/game/tutorial";

export type HomeActionsDeps = {
  run: Run | null;
  runStartGenRef: RefObject<number>;
  setStarting: Dispatch<SetStateAction<RunStarting | null>>;
  setStartError: Dispatch<SetStateAction<RunStartError | null>>;
  setRun: Dispatch<SetStateAction<Run | null>>;
  setMenu: Dispatch<SetStateAction<Menu | null>>;
  setTutorial: Dispatch<SetStateAction<TutorialBeat | null>>;
  setLoopOpen: Dispatch<SetStateAction<boolean>>;
  setColdTrailOpen: Dispatch<SetStateAction<boolean>>;
  setInviteDismissed: Dispatch<SetStateAction<boolean>>;
  setMapMode: Dispatch<SetStateAction<MapMode>>;
  setMapModeAnnouncement: Dispatch<SetStateAction<string>>;
  setMapSwitchedNote: Dispatch<SetStateAction<MapMode | null>>;
  setAutoScoutNote: Dispatch<SetStateAction<boolean>>;
  setScoutUpgradeEligible: Dispatch<SetStateAction<boolean>>;
  writeStoredMapMode: (mode: MapMode, source: Exclude<MapModeSource, "default">) => void;
  homeHeadingRef: RefObject<HTMLHeadingElement | null>;
  landHomeFocusRef: RefObject<boolean>;
  replaceSession: (value: Session | null) => void;
  showResetSuccess: () => void;
  openRun: (
    edition: Edition,
    regionId: string,
    regionName: string,
    choice: PickerDifficulty,
    opts?: { fresh?: boolean; tutorial?: boolean },
  ) => Promise<void>;
  startReview: () => void;
  difficultyChoice: PickerDifficulty;
};

export type HomeActions = {
  handleManualMapMode: (mode: MapMode) => void;
  handleHomeMapMode: (mode: MapMode) => void;
  handleResetHistory: () => ResetHistoryResult;
  handleReviewDeck: () => void;
  onTakeTour: () => void;
  onDismissInvite: () => void;
  endTutorial: () => void;
};

export function useHomeActions(deps: HomeActionsDeps): HomeActions {
  const {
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
  } = deps;

  /**
   * Manual toggle (owner ruling, 2026-10-20: "Force home on manual
   * switch (my remedy)"). The map is built once per game with the mode
   * as a constructor input, so a new mode can only take effect in a new
   * game — the old "applies from the next place" queue flipped only the
   * labels while the map itself never changed. So: persist the manual
   * record, apply the mode immediately, and exit the run — the SESSION
   * (score, banked places) survives; the in-progress run is DISCARDED.
   * Discarding follows the endTutorial / killIdleSession pattern: the
   * persisted run record is removed too, so a later reload cannot
   * resurrect a game the popover just told the player "ends here"
   * (the Editions exit deliberately keeps its record — switching
   * editions pauses the run; switching the map ends it). Any tutorial
   * beat state belongs to the discarded run and goes with it. The next
   * game the player starts builds its map with the new mode.
   *
   * The exit also carries the accessibility landing (Block A): it
   * sets the hoisted announcement (the toggle's own region unmounts
   * with Play and could never speak) and flags focus to move to the
   * home heading once home renders (the switch that had focus is
   * destroyed by this very exit).
   *
   * And the exit must be the ONLY thing standing between the player
   * and Home (re-vote BLOCK-4 + BLOCK-1): it retires this boot's
   * auto-switch note (the switched notice below supersedes it — Home
   * must never show both, stacked and contradicting each other), and
   * it closes every other full-screen state, because the render
   * branches below run in precedence order and ANY lurking flag
   * would render its screen instead of Home. loopOpen is the sharp
   * case: it can only be true in-session now (B7 — tap-in sets it,
   * boot never restores it), and the Editions exit keeps the run
   * record, so a restored run can sit on top of an in-session
   * GeoDetective flag — without the clears, the flip would drop
   * the run and land on LoopScreen, stranding the focus landing
   * and hiding the notice.
   */
  const handleManualMapMode = useCallback((mode: MapMode) => {
    // A challenge run is NEVER ended by the map switch (owner ruling,
    // 2026-10-29): the force-home below would kill the challenge AND
    // delete the player's preserved normal run (STORAGE_KEYS.pausedRun) — the run
    // the challenge promised to keep safe underneath. A challenge's
    // map is picked at challenge open (the welcome card), and the
    // in-challenge toggle renders its challenge context with no switch
    // at all; this guard is the choke-point backstop so no present or
    // future caller can force-home out of a challenge either.
    if (run && isChallengeRun(run)) return;
    // BLOCK-A: cancel any in-flight run start. Bumping the generation
    // makes the parked openRun stale, so when its chunk load resolves
    // it bails instead of committing the run this exit just ended.
    runStartGenRef.current += 1;
    writeStoredMapMode(mode, "manual");
    setReportMapMode(mode);
    setMapMode(mode);
    setMapModeAnnouncement(
      mode === "scout" ? SCOUT_COPY.toggleAnnounceOn : SCOUT_COPY.toggleAnnounceOff,
    );
    // Block B: the visible landing notice (the announcement's sibling).
    setMapSwitchedNote(mode);
    landHomeFocusRef.current = true;
    setStartError(null);
    clearDrop();
    try {
      removeSessionStorageItem(STORAGE_KEYS.pausedRun);
    } catch {
      // Storage blocked; the in-memory run is dropped below regardless.
    }
    setRun(null);
    setTutorial(null);
    setMenu(null);
    // BLOCK-1: retire this boot's auto-switch note — the switched
    // notice set above supersedes it (see the docstring).
    setAutoScoutNote(false);
    // #330 cure: an explicit manual choice disarms any pending trial
    // upgrade — the upgrade must never override the player's pick.
    setScoutUpgradeEligible(false);
    // BLOCK-4: close every other full-screen state so the render
    // precedence below cannot hand the landing to a lurking flag
    // (see the docstring). writeLoopOpen mirrors LoopScreen's own
    // onLeave, which clears state and persisted flag together.
    writeLoopOpen(false);
    setLoopOpen(false);
    writeColdTrailOpen(false);
    setColdTrailOpen(false);
    setStarting(null);
  }, [run]);

  /**
   * The same toggle, hosted on Home (Block C cure): the player can
   * see the current mode and flip it WITHOUT starting a game. No run
   * exists here, so there is nothing to force home FROM and nothing
   * is discarded: write the manual record (a manual choice stands
   * forever, like any manual toggle), apply the mode immediately —
   * the next game builds its map with it — announce it on the hoisted
   * region (home wording: no "back home" clause), and retire the
   * boot auto-switch note, whose "picked for this device" framing the
   * player's own choice has superseded.
   *
   * It also retires the visible switched notice (re-vote BLOCK-2):
   * that notice describes the PREVIOUS in-game switch, and this flip
   * supersedes it — left standing, its "your next game uses the full
   * map" would outlive the flip back to Scout and resurface, stale,
   * on a later Home render.
   */
  const handleHomeMapMode = useCallback((mode: MapMode) => {
    writeStoredMapMode(mode, "manual");
    setReportMapMode(mode);
    setMapMode(mode);
    setMapModeAnnouncement(
      mode === "scout" ? SCOUT_COPY.homeAnnounceOn : SCOUT_COPY.homeAnnounceOff,
    );
    setAutoScoutNote(false);
    // #330 cure: an explicit manual choice disarms any pending trial
    // upgrade — the upgrade must never override the player's pick.
    setScoutUpgradeEligible(false);
    // BLOCK-2: this flip supersedes any earlier switched notice.
    setMapSwitchedNote(null);
  }, []);

  // Block A: land focus on the landing screen's heading after a
  // forced exit (manual switch) or summary Done. Runs after every
  // commit while the flag is set — the heading only exists once the
  // landing screen has mounted (Choose for Home, the lazy shelf for
  // a shelf-opened game), so the flag clears only when the focus
  // actually moves. Home wins when both could exist.
  useEffect(() => {
    if (!landHomeFocusRef.current) return;
    const heading =
      homeHeadingRef.current ??
      (typeof document === "undefined"
        ? null
        : document.getElementById(SHELF_TITLE_ID));
    if (!heading) return;
    landHomeFocusRef.current = false;
    heading.focus({ preventScroll: true });
  });

  /**
   * The "Start over" reset flow (manifest 2026-10-28, D4/D6/D13/D15):
   * wipe the history stores via resetHistory(); only on a fully clean
   * result (failed empty) drop the in-memory session, notify listeners,
   * bump the epoch that remounts the home surfaces, and show the
   * success toast. The run/drop pair is already gone at that point —
   * resetHistory clears it from session storage (D13), so a paused run
   * can never re-seed a session after the wipe. A partial failure
   * changes nothing on screen: the dialog stays open with its retry.
   */
  const handleResetHistory = useCallback((): ResetHistoryResult => {
    const result = resetHistory();
    if (result.failed.length === 0) {
      replaceSession(null);
      window.dispatchEvent(new CustomEvent("meridian:history-reset"));
      showResetSuccess();
    }
    return result;
  }, [replaceSession, showResetSuccess]);

  /**
   * Start a review session over the currently-due deck cards. The session is
   * a synthetic Run (regionId "review-deck") whose pool is the due queue in
   * due order. Deliberately no ensureSession: review answers never bank
   * into the session — review is practice, not scoring.
   */
  /**
   * "Review my misses" from the end-game summary: the session already ended
   * there, so just leave the summary behind and start the review session.
   */
  const handleReviewDeck = useCallback(() => {
    clearDrop();
    setRun(null);
    setMenu(null);
    // #188: the review session replaces the ended one — retire the
    // switched notice here too, or it would resurface when the
    // review lands back on Home.
    setMapSwitchedNote(null);
    startReview();
  }, [startReview]);

  /**
   * First-run tutorial handlers. The invitation marks the tour seen whether
   * the player takes it or dismisses it — it is shown at most once ever.
   * endTutorial tears down a practice round and returns to the menu: the
   * tour run is removed from storage (it must never resume — see
   * isTutorialRunPool), and the player keeps a clean menu.
   */
  const onTakeTour = useCallback(() => {
    // The seen-flag is marked inside openRun once the tour run actually
    // starts: a failed chunk load leaves the invitation for next visit
    // instead of silently consuming it. inviteDismissed hides it for this
    // page load either way.
    setInviteDismissed(true);
    void openRun(TUTORIAL_EDITION, TUTORIAL_REGION_ID, TUTORIAL_REGION_NAME, difficultyChoice, {
      tutorial: true,
    });
  }, [openRun, difficultyChoice]);
  const onDismissInvite = useCallback(() => {
    markTutorialSeen();
    setInviteDismissed(true);
  }, []);
  // Mascot tap while the invite is up uses the same dismiss. The host
  // starts the greeting inside that click, so this must not start audio.
  useEffect(() => {
    const onFigureDismiss = () => onDismissInvite();
    window.addEventListener(TUTORIAL_INVITE_DISMISS_EVENT, onFigureDismiss);
    return () =>
      window.removeEventListener(TUTORIAL_INVITE_DISMISS_EVENT, onFigureDismiss);
  }, [onDismissInvite]);
  const endTutorial = useCallback(() => {
    setStartError(null);
    clearDrop();
    try {
      removeSessionStorageItem(STORAGE_KEYS.pausedRun);
    } catch {
      // Storage blocked; the in-memory run is dropped below regardless.
    }
    setRun(null);
    setTutorial(null);
    setMenu(null);
  }, []);
  return {
    handleManualMapMode,
    handleHomeMapMode,
    handleResetHistory,
    handleReviewDeck,
    onTakeTour,
    onDismissInvite,
    endTutorial,
  };
}
