import {
  lazy,
  Suspense,
  type ComponentProps,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { playCardTap } from "@/game/audio/sfx";
import { writeColdTrailOpen } from "@/game/coldtrail";
import { ADMIN1_BY_COUNTRY, COUNTRIES } from "@/game/regions";
import { poolSizeFor } from "@/game/generated-places";
import type { Edition } from "@/game/run";
import type { PickerDifficulty } from "@/game/tier-filter";
import { FIRST_VISIT_QUEUE_KEY } from "@/platform/storage/keys.ts";
import { Choose } from "@/components/choose";
import { MapGamesHost } from "@/components/map-games-host";
import { isResumable, type Run } from "@/game/run";
import { trailDate } from "@/game/shell-helpers";
import { RegionList } from "@/components/region-list";
import { ChallengeMenu } from "@/components/challenge-menu";
import { EndOfFlowHome } from "@/components/ui/end-of-flow-home";
import { SiteFooter } from "@/components/ui/site-footer";
import { FirstVisitQueue } from "@/components/ui/first-visit-queue";
import { MapModeToggle } from "@/components/map-mode-toggle.tsx";
import { MapErrorBoundary } from "@/components/map-error-boundary";
import type { ShellFrame } from "@/components/use-play-main-props";
import type { MapMode } from "@/lib/map-mode";
import heroMountainUrl from "@/assets/home-v5/hero-mountain.webp";
import {
  GEODETECTIVE_FILM,
  GROWNUPS_FILM,
  JOURNAL_FILM,
  coldtrailMediaForBand,
  reviewMediaForBand,
  whyLearnMediaForBand,
} from "@/assets/home-v5/card-media";

/**
 * Home frame filler (TD-06.19d): the challenge menu, the three region
 * lists, and Home, moved verbatim out of `src/routes/-game-app.tsx`.
 *
 * The composer keeps `const frame: ShellFrame`, calls
 * `fillSessionFrame` first, and calls this helper when that returns
 * false. Priority stays as the composer had it: challenge menu, then
 * countries, states, admin1, then Home.
 *
 * Layer: this file is `components/root`. It imports same-area
 * components, shared UI, domain helpers, platform keys, and assets.
 * Shell state and the passport badge row arrive on `HomeFrameCtx`.
 * No hook calls. No main element — the composer keeps the one main.
 * The Menu union is restated here so this file does not import the
 * shell module that defines it.
 */

type ChooseProps = ComponentProps<typeof Choose>;
// Home greeting beat (review cure): lazy + detectivePair-gated inside
// PairHost, so flag-off Home is byte-identical and entry stays lean.
const PairHost = lazy(() => import("@/components/ui/pair-host").then((m) => ({ default: m.PairHost })));
type ChallengeMenuProps = ComponentProps<typeof ChallengeMenu>;

/** Same union as the shell's Menu. Restated so this file stays below the shell. */
export type HomeMenu =
  | { kind: "countries" }
  | { kind: "states" }
  | { kind: "challengeRegions" }
  | { kind: "admin1"; countryId: string; countryName: string; from: "countries" | "states" };

/** Every value the menu, region-list, and Home branches read. */
export interface HomeFrameCtx {
  menu: HomeMenu | null;
  setMenu: (menu: HomeMenu | null) => void;
  challengeBootNoticeEl: ReactNode;
  challengePickError: ChallengeMenuProps["pickError"];
  challengePreview: ChallengeMenuProps["preview"];
  setChallengePreview: (preview: ChallengeMenuProps["preview"]) => void;
  pickChallengeRegion: (edition: Edition, regionId: string) => void;
  celebrationOverlay: ReactNode;
  idleToast: ReactNode;
  loadNotice: ReactNode;
  difficultyChoice: PickerDifficulty;
  openRun: (
    edition: Edition,
    regionId: string,
    regionName: string,
    choice: PickerDifficulty,
    opts?: { fresh?: boolean; tutorial?: boolean },
  ) => Promise<void>;
  challengeWelcomeEl: ReactNode;
  ageSettingsOpen: boolean;
  ageAsk: { proceed: () => void } | null;
  firstVisitModalOpen: boolean;
  historyResetEpoch: number;
  withCardTap: (edition: string, open: () => void) => (event: ReactMouseEvent) => void;
  setColdTrailOpen: (open: boolean) => void;
  startReview: ChooseProps["onReview"];
  friendChallengesOn: boolean;
  askAgeFirst: (proceed: () => void) => void;
  openGeoDetective: () => boolean;
  setSubjectsOpen: (open: boolean) => void;
  mapGamesOpen: boolean;
  setMapGamesOpen: (open: boolean) => void;
  /** Saved-run peek for the shelf's explicit Expeditions Continue. */
  peekSavedRun: () => Run | null;
  openChallengePicker: () => void;
  handleResetHistory: () => import("@/game/reset-history").ResetHistoryResult;
  deck: ChooseProps["deck"];
  setDifficultyChoice: ChooseProps["onDifficultyChoice"];
  firstVisitPrompts: ComponentProps<typeof FirstVisitQueue>["prompts"];
  setFirstVisitModalOpen: (open: boolean) => void;
  bootQualified: boolean;
  ageBand: ChooseProps["ageBand"];
  openAgeSettings: (event?: ReactMouseEvent<HTMLElement>) => void;
  homeHeadingRef: RefObject<HTMLHeadingElement | null>;
  mapMode: MapMode;
  handleHomeMapMode: (mode: MapMode) => void;
  lockedLoop: ReactNode;
  earnedBadgeRow: ReactNode;
  mapSwitchedNotice: ReactNode;
  discardedNoticeAnnouncer: ReactNode;
  discardedNoticeEl: ReactNode;
  idleNotice: ReactNode;
  chunkReloadNotice: boolean;
  ageToast: string | null;
  dismissChunkReloadNotice: () => void;
  readAloudPrefSettings: ReactNode;
  onTakeTour: () => void;
  run: unknown;
  loopOpen: boolean;
  ageSettings: (runInProgress: boolean) => ReactNode;
  ageAskOverlay: ReactNode;
  ageToastNode: ReactNode;
  resetToastEl: ReactNode;
}

/**
 * Fill the shell frame with the challenge menu, a region list, or
 * Home. The session filler has already returned false.
 */
export function fillHomeFrame(frame: ShellFrame, ctx: HomeFrameCtx): void {
  // Back/Home from a menu or region list lands on Home proper:
  // the menu closes and the shelf does not reopen behind it.
  const goHome = () => {
    ctx.setMenu(null);
    ctx.setMapGamesOpen(false);
  };
  if (ctx.menu?.kind === "challengeRegions") {
    frame.screen = "challengeRegions";
    frame.content = (
      <>
        <EndOfFlowHome onHome={goHome} variant="secondary" />
        <ChallengeMenu
          notice={ctx.challengeBootNoticeEl}
          pickError={ctx.challengePickError}
          preview={ctx.challengePreview}
          onDismissPreview={() => ctx.setChallengePreview(null)}
          onPickRegion={(edition, regionId) => {
            playCardTap();
            void ctx.pickChallengeRegion(edition, regionId);
          }}
        />
      </>
    );
    frame.after = (<>{ctx.celebrationOverlay}{ctx.idleToast}</>);
    return;
  }

  if (ctx.menu?.kind === "countries") {
    // Only countries with a playable pool — never a dead end.
    const regions = COUNTRIES.filter((country) => poolSizeFor("country", country.id) > 0);
    frame.screen = "regionList";
    frame.content = (
      <RegionList
        title="Country"
        subtitle="Play a country whole — or drill into its states where available."
        regions={regions}
        notice={<>{ctx.challengeBootNoticeEl}{ctx.loadNotice}</>}
        kind="home"
        onBack={goHome}
        onChoose={(region) => {
          const subdivisions = ADMIN1_BY_COUNTRY[region.id] ?? [];
          if (subdivisions.length > 0) {
            ctx.setMenu({ kind: "admin1", countryId: region.id, countryName: region.name, from: "countries" });
          } else {
            ctx.openRun("country", region.id, region.name, ctx.difficultyChoice);
          }
        }}
      />
    );
    frame.after = (<>{ctx.celebrationOverlay}{ctx.idleToast}</>);
    return;
  }

  if (ctx.menu?.kind === "states") {
    // Only countries with a playable pool AND states/provinces — never a dead end.
    // The poolSize half matches the Country list's invariant (line above): a country
    // whose admin-1 map lands before its question pool must not be listed, or every
    // state click would hit the fail-closed deal-time gate. Today that is just the
    // United States; more countries appear here as admin-1 pools land, with no USA
    // hardcoding in the picker itself.
    const regions = COUNTRIES.filter(
      (country) =>
        poolSizeFor("country", country.id) > 0 && (ADMIN1_BY_COUNTRY[country.id] ?? []).length > 0,
    );
    frame.screen = "regionList";
    frame.content = (
      <RegionList
        title="State"
        subtitle="Choose a country, then one of its states."
        regions={regions}
        kind="home"
        onBack={goHome}
        onChoose={(region) =>
          ctx.setMenu({ kind: "admin1", countryId: region.id, countryName: region.name, from: "states" })
        }
      />
    );
    frame.after = (<>{ctx.celebrationOverlay}{ctx.idleToast}</>);
    return;
  }

  if (ctx.menu?.kind === "admin1") {
    const menu = ctx.menu;
    const regions = ADMIN1_BY_COUNTRY[menu.countryId] ?? [];
    frame.screen = "regionList";
    frame.content = (
      <RegionList
        title={menu.countryName}
        subtitle={`Play the whole ${menu.countryName}, or pick a state.`}
        regions={regions}
        notice={<>{ctx.challengeBootNoticeEl}{ctx.loadNotice}</>}
        headerAction={{
          label: `Play entire ${menu.countryName}`,
          onClick: () => ctx.openRun("country", menu.countryId, menu.countryName, ctx.difficultyChoice),
        }}
        kind="back"
        onBack={() => ctx.setMenu({ kind: menu.from })}
        onHome={goHome}
        onChoose={(region) => ctx.openRun("state", region.id, region.name, ctx.difficultyChoice)}
      />
    );
    frame.after = (<>{ctx.celebrationOverlay}{ctx.idleToast}</>);
    return;
  }

  // Shared tap handlers: the umbrella card's chips and the shelf's
  // cards open the same games through the same paths (one entry
  // behaviour per game, wherever it is tapped from).
  const onLoop = ctx.withCardTap("mystery", () => {
    // Ask-first (owner decision, 2026-11-14): every case start —
    // resume or fresh deal — is gated the same way. With no band
    // set the age picker answers first and the tap-in runs off the
    // pick, so a case never deals silently at the unset profile's
    // full-access default band while other surfaces ask.
    ctx.askAgeFirst(() => {
      ctx.openGeoDetective();
    });
  });
  const onColdTrail = ctx.withCardTap("coldtrail", () => {
    writeColdTrailOpen(true);
    ctx.setColdTrailOpen(true);
  });

  // Shelf and Home share the inert wrapper (age settings / ask-first
  // / first-visit modal hold the page behind them).
  frame.inert = ctx.ageSettingsOpen || ctx.ageAsk !== null || ctx.firstVisitModalOpen || undefined;
  frame.wrapInert = true;
  if (ctx.mapGamesOpen) {
    // Map Games shelf (lazy host): a picker like Home — same main
    // class (home-v5 tokens), same footer and overlays below, no
    // PWA update claim. Child games opened from here leave
    // mapGamesOpen set underneath, so Browser Back pops to the
    // shelf; their header Home clears it (frame-sessions).
    const saved = ctx.peekSavedRun();
    const expeditionsContinue =
      saved && isResumable(saved, { ...saved, dateKey: trailDate() })
        ? {
            label: `Continue: ${saved.regionName} · ${saved.difficultyChoice[0].toUpperCase()}${saved.difficultyChoice.slice(1)}`,
            onContinue: ctx.withCardTap("Globe", () =>
              ctx.openRun(saved.edition, saved.regionId, saved.regionName, saved.difficultyChoice),
            ),
          }
        : null;
    frame.screen = "home";
    frame.content = (
      <MapErrorBoundary surface="Map Games">
        <Suspense fallback={null}>
          <MapGamesHost
            key={ctx.historyResetEpoch}
            ageBand={ctx.ageBand}
            deck={ctx.deck}
            challengeEnabled={ctx.friendChallengesOn}
            expeditionsContinue={expeditionsContinue}
            lockedLoop={ctx.lockedLoop}
            earnedBadgeRow={ctx.earnedBadgeRow}
            cardMedia={{
              geodetectiveFilm: GEODETECTIVE_FILM,
              coldtrailMediaForBand,
              reviewMediaForBand,
            }}
            onBack={() => ctx.setMapGamesOpen(false)}
            onState={ctx.withCardTap("State", () => ctx.setMenu({ kind: "states" }))}
            onCountry={ctx.withCardTap("Country", () => ctx.setMenu({ kind: "countries" }))}
            onGlobe={ctx.withCardTap("Globe", () => ctx.openRun("globe", "globe", "Globe", ctx.difficultyChoice))}
            onLoop={onLoop}
            onColdTrail={onColdTrail}
            onReview={ctx.startReview}
            storytellerGreetingHeld={ctx.firstVisitPrompts.length > 0}
            onChallenge={ctx.withCardTap("challenge", ctx.openChallengePicker)}
            onResetHistory={ctx.handleResetHistory}
          />
        </Suspense>
      </MapErrorBoundary>
    );
  } else {
    frame.screen = "home";
    frame.before = ctx.challengeWelcomeEl;
    frame.content = (
      <Choose
        key={ctx.historyResetEpoch}
        onBegin={ctx.withCardTap("Globe", () => ctx.openRun("globe", "globe", "Globe", ctx.difficultyChoice))}
        onMapGames={ctx.withCardTap("map-games", () => ctx.setMapGamesOpen(true))}
        onLoop={onLoop}
        onColdTrail={onColdTrail}
        onReview={ctx.startReview}
        whyLearnEnabled
        onWhyLearn={ctx.withCardTap("why-learn", () => {
          // Ask-first (owner decision, 2026-11-14), contained in the
          // Why Learn workflow (Radhae, voice call 2026-11-15): the
          // picker opens directly — its page carries the band ask
          // itself (AgeBandControl's pills while no band is set),
          // and no case can start from that page until a band is
          // picked. The modal ask above still guards the paths that
          // bypass the page ("Resume your case").
          ctx.setSubjectsOpen(true);
        })}
        deck={ctx.deck}
        difficultyChoice={ctx.difficultyChoice}
        onDifficultyChoice={ctx.setDifficultyChoice}
        tutorialInvite={
          <>
          {/* Home greeting beat (review cure): below header, in flow,
              detectivePair-gated inside PairHost (flag-off = null). */}
          <Suspense fallback={null}>
            <PairHost surface="home" moment="open" speakKey="home-greeting" />
          </Suspense>
          {// PT-4: behind a friend-challenge welcome card the queue
          // waits — not rendered, but still pending, so the shelf
          // greeting hold above stays on until it drains.
          ctx.firstVisitPrompts.length > 0 && !ctx.challengeWelcomeEl ? (
            // PT-4: the non-modal prompt reserves flow space below
            // the header (Choose places this slot there), so it can
            // never cover the heading or hero controls. The header
            // itself does not move. The read-aloud arrival modal
            // still portals over the page until answered.
            <FirstVisitQueue prompts={ctx.firstVisitPrompts} seenKey={FIRST_VISIT_QUEUE_KEY} placement="flow" className="relative z-10 mx-auto mt-3 w-full max-w-xl" onModalChange={ctx.setFirstVisitModalOpen} />
          ) : null}
          </>
        }
        ageBand={ctx.ageBand}
        onGrownUpOpen={ctx.openAgeSettings}
        headingRef={ctx.homeHeadingRef}
        mapModeControl={
          // Block C: the map-mode control lives on Home as a single unified
          // pill button showing both the Layers icon and current mode label.
          <MapModeToggle context="home" mapMode={ctx.mapMode} onSelect={ctx.handleHomeMapMode} />
        }
        heroMountainUrl={heroMountainUrl}
        cardMedia={{
          geodetectiveFilm: GEODETECTIVE_FILM,
          grownupsFilm: GROWNUPS_FILM,
          journalFilm: JOURNAL_FILM,
          coldtrailMediaForBand,
          whyLearnMediaForBand,
        }}
        notice={
          <>
            {ctx.challengeBootNoticeEl}
            {ctx.mapSwitchedNotice}
            {ctx.discardedNoticeAnnouncer}
            {ctx.discardedNoticeEl}
            {ctx.idleNotice}
            {ctx.loadNotice}
          </>
        }
        homeToast={
          ctx.chunkReloadNotice && !ctx.ageToast ? (
            <div
              role="status"
              data-testid="chunk-reload-notice"
              className="relative z-10 mt-3 mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-line bg-surface pl-4 pr-1 py-1 text-sm text-fg shadow-xl"
            >
              <span>{"Meridian had to reload. You're back! Keep playing!"}</span>
              <button
                type="button"
                aria-label="Close"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-fg"
                onClick={ctx.dismissChunkReloadNotice}
              >
                ✕
              </button>
            </div>
          ) : null
        }
      />
    );
  }
  frame.footerAfterMain = (
    // B2 (TD-06.16): SiteFooter sits after `</main>` again, like on
    // main — the footer (incl. Grandpa's coffee-run band) spans the
    // full width under the centred column. width="wide" matches the
    // column's own width and gutters.
    <SiteFooter
      lead={ctx.readAloudPrefSettings}
      onGrownUps={ctx.openAgeSettings}
      onTakeTour={ctx.onTakeTour}
      width="wide"
      grandpaTour
      grandpaAnchor
    />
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
      {ctx.resetToastEl}
      {ctx.celebrationOverlay}
      {ctx.idleToast}
    </>
  );
}
