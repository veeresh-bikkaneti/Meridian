import {
  lazy,
  Suspense,
  type ComponentProps,
  type ComponentType,
  type LazyExoticComponent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { withChunkTimeout } from "@/lib/chunk-timeout";
import { Play } from "@/components/play";
import {
  ClearedCelebrationDialog,
  type ClearedInfo,
} from "@/components/cleared-celebration";
import { StartingView } from "@/components/region-list";
import { MapErrorBoundary } from "@/components/map-error-boundary";
import {
  VERDICT_GRANDPA_POSTER_URL,
  VERDICT_GRANDPA_VIDEO_URL,
} from "@/assets/verdict/grandpa-media";
import type {
  ScreenModule,
  ScreenProps,
  ScreenState,
} from "@/game/screens/contract";
import { pickScreen, sessionScreenFace } from "@/game/screens/pick-screen";
import { pendingDiscovery, PENDING_SCREEN_LABEL } from "@/game/screens/pending-discovery";
import type { CelebrationSpec } from "@/components/ui/celebration-copy";
import type { ShellFrame } from "@/components/use-play-main-props";
import type { Edition, Run } from "@/game/run";
import type { Session } from "@/game/session";
import type { PickerDifficulty } from "@/game/tier-filter";
import type * as AgeProfile from "@/game/age-profile";

/**
 * Session frame filler (TD-06.19c): the five session branches of the
 * game composer, moved verbatim out of `src/routes/-game-app.tsx`.
 *
 * The composer keeps `const frame: ShellFrame = …`, calls this helper
 * once after `if (!ready)`, and if it returns false falls through to
 * the menu / Home branches (TD-06.19d). Priority stays as the composer
 * had it: `run` beats `loopOpen` beats `coldTrailOpen` beats
 * `subjectsOpen` beats `starting`.
 *
 * Layer: this file is `components/root`, so it imports only same-area
 * components (`Play`, `ClearedCelebrationDialog`, `StartingView`,
 * `MapErrorBoundary`), assets (the verdict Grandpa URLs, content
 * layer), and types. Shell-only pieces and cross-area hosts arrive in
 * `SessionFrameCtx` from the composer, which already imports them —
 * so this file needs no `SHELL_REGISTRY` / `HEADER_BASELINE` entry
 * and renders no main element (the composer keeps the one main element).
 */

type PlayProps = ComponentProps<typeof Play>;

/** Every value the five session branches read, supplied by the composer. */
export interface SessionFrameCtx {
  // Flags (priority order: run > loopOpen > coldTrailOpen > subjectsOpen > starting).
  run: Run | null;
  loopOpen: boolean;
  coldTrailOpen: boolean;
  subjectsOpen: boolean;
  starting: {
    edition: Edition;
    regionId: string;
    regionName: string;
    choice: PickerDifficulty;
  } | null;
  // Registry: discovered once by the composer at boot. Null until
  // that settles (TD-06.19d: Home does not wait). A stored error is
  // thrown from this helper only when a registry flag is open.
  screens: ScreenModule[] | null;
  screensError: unknown;
  // Cross-area / shell components (the composer already imports them).
  satelliteMapHost: PlayProps["mapHost"];
  subjectsHost: ComponentType<any>;
  sessionLoadingFallback: ComponentType<{ label: string }>;
  // Shared elements.
  celebrationOverlay: ReactNode;
  idleToast: ReactNode;
  runStartNotice: ReactNode;
  resetToastEl: ReactNode;
  // Play branch (types derived from Play's own props where they match).
  globeTierSplitFor: PlayProps["globeTierSplitFor"];
  revealStory: PlayProps["revealStory"];
  clearDrop: PlayProps["clearDrop"];
  poolForRunStart: PlayProps["poolForRunStart"];
  session: PlayProps["session"];
  commit: PlayProps["onRun"];
  bankScoredPlace: PlayProps["onBankPlace"];
  handleEndGame: PlayProps["onEndGame"];
  tutorial: PlayProps["tutorial"];
  setTutorial: PlayProps["onTutorialAdvance"];
  endTutorial: PlayProps["onTutorialEnd"];
  handleChallengeDone: PlayProps["onChallengeDone"];
  startPendingChallenge: NonNullable<PlayProps["onChallengeRetry"]>;
  handleReviewDeck: PlayProps["onReviewDeck"];
  handleResetHistory: PlayProps["onResetHistory"];
  handleReviewChallenge: PlayProps["onReviewChallenge"];
  mapMode: PlayProps["mapMode"];
  handleManualMapMode: PlayProps["onManualMapMode"];
  applyMapMode: PlayProps["applyMapMode"];
  applySessionMapMode: PlayProps["applySessionMapMode"];
  scoutUpgradeEligible: PlayProps["scoutUpgradeEligible"];
  applyScoutUpgrade: PlayProps["onScoutUpgrade"];
  readStoredMapMode: PlayProps["readStoredMapMode"];
  ageBand: PlayProps["ageBand"];
  setPlayPlacesState: PlayProps["onPlacesChange"];
  verdictSettled: PlayProps["verdictSettled"];
  verdictSettledByGesture: PlayProps["verdictSettledByGesture"];
  settleVerdict: PlayProps["onSettleVerdict"];
  settleVerdictByGesture: PlayProps["onSettleVerdictByGesture"];
  cleared: ClearedInfo | null;
  // Play-branch callbacks that are not Play props (narrowed to the calls
  // this helper actually makes, so no shell type needs importing).
  setStartError: (error: null) => void;
  setRun: (run: null) => void;
  setMenu: (menu: null) => void;
  setCleared: (cleared: ClearedInfo | null) => void;
  setDifficultyChoice: (choice: PickerDifficulty) => void;
  openRun: (
    edition: Edition,
    regionId: string,
    regionName: string,
    choice: PickerDifficulty,
    opts?: { fresh?: boolean; tutorial?: boolean },
  ) => Promise<void>;
  replaceSession: (session: Session | null) => void;
  // TD-06.17c: the composer's startSession comes from the session
  // facade; null means the module has not landed (unreachable after
  // boot — replaceSession accepts null, so the type stays honest).
  startSession: (dateKey: string, now: number) => Session | null;
  trailDate: () => string;
  setMapSwitchedNote: (note: null) => void;
  landHomeFocusRef: { current: boolean };
  // Registry screens.
  setLoopOpen: (open: boolean) => void;
  setColdTrailOpen: (open: boolean) => void;
  /** Clear the Map Games shelf flag: a child's header Home goes
   *  straight Home, never back to the shelf. End-of-flow Done is
   *  different: it keeps the flag, so a game opened from the shelf
   *  returns to the shelf — the same place Browser Back pops to. */
  setMapGamesOpen: (open: boolean) => void;
  setCelebration: (spec: CelebrationSpec) => void;
  // Subjects branch.
  getAgeGroup: typeof AgeProfile.getAgeGroup;
  setSubjectsOpen: (open: boolean) => void;
  peekLoopProgress: () => { inProgress: boolean };
  isLoopLocked: typeof AgeProfile.isLoopLocked;
  askAgeFirst: (callback: () => void) => void;
  openGeoDetective: () => boolean;
  openAgeSettings: (e?: ReactMouseEvent<HTMLElement>) => void;
  ageSettings: (inProgress: boolean) => ReactNode;
  ageSettingsOpen: boolean;
  ageAsk: { proceed: () => void } | null;
  ageAskOverlay: ReactNode;
  ageToastNode: ReactNode;
}

// One lazy component per screen id, created once and reused: creating
// lazy() during render would remount + re-suspend the screen on every
// GameApp render. The cache lives in module scope because the helper
// itself is a plain function, not a component.
const screenComponents = new Map<
  string,
  LazyExoticComponent<ComponentType<ScreenProps>>
>();

function screenComponentFor(
  screen: ScreenModule,
): LazyExoticComponent<ComponentType<ScreenProps>> {
  const cached = screenComponents.get(screen.id);
  if (cached) return cached;
  // #209: load() is a dynamic import of the host chunk. A hung import
  // never settles, so without this race the session fallback spins
  // forever and MapErrorBoundary never shows its card. The lazy
  // component is still created once per id (see the cache above).
  const lazyScreen = lazy(() => withChunkTimeout(screen.load(), `${screen.id} host`));
  screenComponents.set(screen.id, lazyScreen);
  return lazyScreen;
}

// load() erases a module's richer props to the contract type; this cast
// restores them at the one site that renders a screen. The contract
// cannot carry these props itself: onCelebrate's type (CelebrationSpec)
// lives in shared-ui, and the layer rule gives the contract no
// import-type exemption to name it. Each module's adapter declares
// exactly these optional props, so the cast cannot hide a missing
// callback — and the retargeted lazy-boundary test pins the onLeave
// wiring in this file's source.
type ScreenWithSessionCallbacks = LazyExoticComponent<
  ComponentType<
    ScreenProps & {
      onLeave?: () => void;
      /** End-of-flow Done: release the screen flag but keep the
       *  Map Games shelf flag (see setMapGamesOpen above). */
      onDone?: () => void;
      onCelebrate?: (spec: CelebrationSpec) => void;
    }
  >
>;

// One closer per shell flag. A module names the flag it releases;
// adding a flag means one entry here, not a screen-id ternary.
// Header Home (keepShelf false) also clears the shelf flag; Done
// keeps it, so a shelf-opened game lands back on the shelf.
const releaseOpenFlag: Record<
  string,
  (ctx: SessionFrameCtx, keepShelf: boolean) => void
> = {
  loopOpen: (ctx, keepShelf) => {
    ctx.setLoopOpen(false);
    if (!keepShelf) ctx.setMapGamesOpen(false);
  },
  // Cold Trail never calls onDone today, so its keepShelf branch is
  // unreachable until a Cold Trail summary Done exists (follow-up);
  // the uniform signature keeps one closer shape per flag.
  coldTrailOpen: (ctx, keepShelf) => {
    ctx.setColdTrailOpen(false);
    if (!keepShelf) ctx.setMapGamesOpen(false);
  },
};

/**
 * Fill the shell frame with one of the five session branches. Returns
 * true when a session branch filled the frame, false when no session
 * branch applies (the composer then falls through to menu / Home).
 */
export function fillSessionFrame(
  frame: ShellFrame,
  ctx: SessionFrameCtx,
): boolean {
  const SessionLoadingFallback = ctx.sessionLoadingFallback;
  if (ctx.run) {
    frame.screen = "play";
    frame.content = (
      <Play
        mapHost={ctx.satelliteMapHost}
        globeTierSplitFor={ctx.globeTierSplitFor}
        revealStory={ctx.revealStory}
        verdictGrandpaPosterUrl={VERDICT_GRANDPA_POSTER_URL}
        verdictGrandpaVideoUrl={VERDICT_GRANDPA_VIDEO_URL}
        clearDrop={ctx.clearDrop}
        poolForRunStart={ctx.poolForRunStart}
        run={ctx.run}
        session={ctx.session}
        onRun={ctx.commit}
        onBankPlace={ctx.bankScoredPlace}
        onEndGame={ctx.handleEndGame}
        tutorial={ctx.tutorial}
        onTutorialAdvance={ctx.setTutorial}
        onTutorialEnd={ctx.endTutorial}
        onEditions={() => {
          // The in-game Home control goes Home — never to the Map
          // Games shelf underneath, however the run was opened —
          // WITHOUT ending the game: the session (and its score)
          // stays alive. Browser Back is the way back to the shelf.
          ctx.setStartError(null);
          ctx.clearDrop();
          ctx.setRun(null);
          ctx.setMenu(null);
          ctx.setMapGamesOpen(false);
        }}
        onChallengeDone={ctx.handleChallengeDone}
        onChallengeRetry={(route) => ctx.startPendingChallenge(route)}
        onSummaryDone={() => {
          // End game already ended the session; drop it and return
          // to where the run was opened from: the shelf flag is
          // still set for a shelf-opened run, clear for hero/chips.
          // 3C focus return rides the landHomeFocusRef effect: the flag
          // below arms it, and the effect retries after every commit,
          // clearing only once the home heading actually takes focus —
          // so the return survives Choose mounting after this commit.
          ctx.landHomeFocusRef.current = true;
          ctx.setStartError(null);
          ctx.clearDrop();
          ctx.setRun(null);
          ctx.setMenu(null);
          ctx.replaceSession(null);
          // #188: session end retires the switched notice (same
          // lifecycle rule as killIdleSession) — it must not carry
          // into the fresh session the player starts from Home.
          ctx.setMapSwitchedNote(null);
        }}
        onReplayed={() => {
          // Play again after End game: the old session ended with the
          // summary, so the replay starts a brand-new session.
          ctx.replaceSession(ctx.startSession(ctx.trailDate(), Date.now()));
          // #188: a fresh session never inherits the old session's
          // switched notice — same retirement as summary-done.
          ctx.setMapSwitchedNote(null);
        }}
        onReviewDeck={ctx.handleReviewDeck}
        onResetHistory={ctx.handleResetHistory}
        onReviewChallenge={ctx.handleReviewChallenge}
        onCleared={(info) => ctx.setCleared(info)}
        mapMode={ctx.mapMode}
        onManualMapMode={ctx.handleManualMapMode}
        applyMapMode={ctx.applyMapMode}
        applySessionMapMode={ctx.applySessionMapMode}
        scoutUpgradeEligible={ctx.scoutUpgradeEligible}
        onScoutUpgrade={ctx.applyScoutUpgrade}
        readStoredMapMode={ctx.readStoredMapMode}
        celebrationOpen={ctx.cleared !== null}
        ageBand={ctx.ageBand}
        onPlacesChange={ctx.setPlayPlacesState}
        verdictSettled={ctx.verdictSettled}
        verdictSettledByGesture={ctx.verdictSettledByGesture}
        onSettleVerdict={ctx.settleVerdict}
        onSettleVerdictByGesture={ctx.settleVerdictByGesture}
      />
    );
    frame.after = (
      <>
        {ctx.cleared ? (
          <ClearedCelebrationDialog
            info={ctx.cleared}
            onDismiss={() => ctx.setCleared(null)}
            onPlayBand={(edition, regionId, regionName, choice) => {
              // The player's explicit band choice follows them: persist it
              // so the picker's highlighted button matches after a
              // promotion (the promoted band used to live on
              // run.difficultyChoice only, leaving the picker stale).
              ctx.setDifficultyChoice(choice);
              // Dismiss first: the new run replaces the screen (openRun's
              // loading state), and its own backstop decides whether the
              // fresh band deserves a celebration.
              ctx.setCleared(null);
              // Celebration buttons always start a FRESH run in the chosen
              // band — never resume the just-finished one.
              void ctx.openRun(edition, regionId, regionName, choice, { fresh: true });
            }}
            onBrowseEditions={() => {
              // Back to the edition picker WITHOUT ending the game: the
              // session (and its score) stays alive, like the Editions
              // button mid-run.
              ctx.setStartError(null);
              ctx.setCleared(null);
              ctx.clearDrop();
              ctx.setRun(null);
              ctx.setMenu(null);
            }}
          />
        ) : null}
        {ctx.celebrationOverlay}
        {ctx.runStartNotice}
        {ctx.resetToastEl}
        {ctx.idleToast}
      </>
    );
    return true;
  }

  // Registry screens. GeoDetective and Cold Trail claim themselves
  // from the shell flags (`wants` reads `open`); pickScreen applies
  // priority, so the helper never names a screen id. An open flag
  // with no claimant throws — a dropped screen must not fall through
  // to Home. Leave clears only the flag that module releases, so a
  // GeoDetective leave while Cold Trail is also open still reveals
  // Cold Trail.
  const open = { loopOpen: ctx.loopOpen, coldTrailOpen: ctx.coldTrailOpen };
  if (ctx.loopOpen || ctx.coldTrailOpen) {
    // TD-06.19d: a registry flag opened before discovery settled
    // shows the session fallback, never Home. A failed discovery
    // throws here — the same error-boundary path as before, now
    // only when a session screen was actually requested.
    const gate = pendingDiscovery(ctx.screens, ctx.screensError, true);
    if (gate.kind === "failed") throw gate.error;
    if (gate.kind === "loading") {
      frame.screen = "fragment";
      frame.content = (
        <SessionLoadingFallback label={PENDING_SCREEN_LABEL} />
      );
      return true;
    }
    if (ctx.screens === null) {
      throw new Error("frame-sessions: registry flag open with no modules");
    }
    const state: ScreenState = { screen: "", subjectId: null, open };
    const screen = pickScreen(ctx.screens, state);
    if (!screen) {
      throw new Error(
        `frame-sessions: no screen module claims an open shell flag ` +
          `(discovered: ${ctx.screens.map((candidate) => candidate.id).join(", ") || "none"})`,
      );
    }
    const face = sessionScreenFace(screen);
    const release = releaseOpenFlag[face.releaseFlag];
    if (!release) {
      throw new Error(
        `frame-sessions: "${screen.id}" release flag "${face.releaseFlag}" is not a shell flag`,
      );
    }
    const Screen = screenComponentFor(screen) as unknown as ScreenWithSessionCallbacks;
    frame.screen = "fragment";
    frame.content = (
      <MapErrorBoundary surface={face.surface}>
        <Suspense fallback={<SessionLoadingFallback label={face.loadingLabel} />}>
          <Screen
            state={state}
            onLeave={() => release(ctx, false)}
            onDone={() => {
              // Summary Done arms the same focus landing as the
              // Expeditions onSummaryDone path: without the flag a
              // keyboard user returning to the shelf (or Home) loses
              // their place when the Done button unmounts.
              ctx.landHomeFocusRef.current = true;
              release(ctx, true);
            }}
            onCelebrate={(spec) => ctx.setCelebration(spec)}
          />
        </Suspense>
      </MapErrorBoundary>
    );
    frame.after = (<>{ctx.celebrationOverlay}{ctx.idleToast}</>);
    return true;
  }

  if (ctx.subjectsOpen) {
    // Subject picker lives beside the loop screens: its own branch,
    // reached from the why-learn card. TD-06.4/TD-05.2: the shell
    // main element wraps this content; the picker/case render sections.
    frame.screen = "subjects";
    frame.inert = ctx.ageSettingsOpen || ctx.ageAsk !== null || undefined;
    frame.wrapInert = true;
    const SubjectsHost = ctx.subjectsHost;
    frame.content = (
      <MapErrorBoundary surface="Subjects">
        <Suspense fallback={<SessionLoadingFallback label="Loading subjects…" />}>
          <SubjectsHost
            group={ctx.getAgeGroup()}
            tier="full"
            onExit={() => ctx.setSubjectsOpen(false)}
            onCelebrate={(spec: CelebrationSpec) => ctx.setCelebration(spec)}
            onResetHistory={() => {
              const result = ctx.handleResetHistory();
              if (result.failed.length === 0) ctx.setSubjectsOpen(false);
              return result;
            }}
            // Item 17: only a live subject round defers the
            // picker's band-change event. A GeoDetective case
            // left open (loopOpen) is not a round on this page —
            // counting it deferred the event to a boundary the
            // picker never hits, so its counts never re-dealt.
            // The settings mounts keep `|| loopOpen`: leaving a
            // case IS a run in progress for their confirm flow.
            bandChangeRunInProgress={ctx.run !== null}
            onOpenAgeSettings={ctx.openAgeSettings}
          />
        </Suspense>
      </MapErrorBoundary>
    );
    frame.after = (
      <>
        {ctx.ageSettingsOpen ? (
          <Suspense fallback={null}>
            <MapErrorBoundary surface="Age settings">
              {ctx.ageSettings(ctx.run !== null || ctx.loopOpen)}
            </MapErrorBoundary>
          </Suspense>
        ) : null}
        {ctx.ageAskOverlay}
        {ctx.ageToastNode}
        {ctx.celebrationOverlay}
        {ctx.idleToast}
      </>
    );
    return true;
  }

  if (ctx.starting) {
    // Chunk loading state: the region's places are being fetched. The menu is
    // replaced (no double-taps) until the load resolves or fails closed.
    frame.screen = "starting";
    frame.content = <StartingView regionName={ctx.starting.regionName} />;
    frame.after = (<>{ctx.celebrationOverlay}{ctx.idleToast}</>);
    return true;
  }

  return false;
}
