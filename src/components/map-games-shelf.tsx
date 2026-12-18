/**
 * MapGamesShelf — the Map Games umbrella shelf (owner-approved
 * council verdict B, 2026-12-11): the four map games under one door,
 * mirroring how Why Do We Learn This? hosts the subjects.
 *
 * Lazy: loaded only when the Home umbrella card (or a #map-games deep
 * link) opens the shelf, through MapGamesHost — none of this, the
 * shelf globe layer, or the card copy lands in the entry bundle.
 * The screen renders a fragment inside the shell's one main element
 * (CHOOSE_MAIN_CLASSNAME, so the home-v5 tokens apply) and adopts
 * the shared SiteHeader: brand = Home, back slot = Back to Home.
 * Browser Back from a child game pops to this shelf (hash stack);
 * a child's header Home goes straight Home (the shell clears the
 * shelf flag on leave — see frame-sessions).
 *
 * Cards keep the Home card anatomy (.hv5-card) and each game's own
 * resume truth, read from the existing peeks: GeoDetective streak +
 * resume, Cold Trail case + stars, Review due count, and an explicit
 * Expeditions Continue when a resumable run is saved. PT-3
 * (owner request 2026-12-14, replacing the 2026-11-05 ruling):
 * geography lives here — Pick the flag and Capitals & Flags are
 * cards on this shelf, and the storyteller (whose greetings talk
 * about the map) lives here instead of Home.
 * The shelf holds no PWA update claim — it is a picker, like Home.
 */
import {
  Suspense,
  lazy,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { Flag, Globe2, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { CardFilm } from "@/components/ui/card-film";
import type { CardFilmMedia } from "@/lib/card-film-media";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/ui/site-header";
import { ResetHistoryControl } from "@/components/ui/reset-history-control";
import { GlobeChunkFallback } from "./globe-chunk-fallback";
import { MAP_GAMES_LINE, SHELF_TITLE_ID } from "./map-games-shelf-title";
import { isLoopLocked, type AgeBandId } from "@/game/age-profile";
import { geodetectiveConfig } from "@/game/age-profile/difficulty";
import { numberWord } from "@/lib/number-words";
import {
  freshLoopUnlimitedStore,
  peekLoopProgress,
  readLoopStoreV2,
  setActiveDeck,
  writeLoopStoreV2,
} from "@/game/loop/store";
import { FIRST_PACK_ID, fetchLoopDeckSize } from "@/components/ui/pack-shelf-data";
import {
  StorytellerBannerBoundary,
  StorytellerBannerSkeleton,
} from "./storyteller-banner-shell";
import { loadColdtrail } from "@/game/coldtrail";
import { REVIEW_DECK_COPY } from "@/game/review-deck";
import { type ResetHistoryResult } from "@/game/reset-history";
import { withChunkTimeout } from "@/lib/chunk-timeout";
import {
  prefetchTerritoryData,
  prefetchTerritoryDataOnFocus,
} from "@/game/territory-preload";
import "./map-games-shelf.css";

// The shelf globe is the same lazy HomeGlobe component as the Home
// hero, in its shelf variant (accurate skin + living layer). A failed
// chunk lands on the static disc, never a broken shelf.
// Storyteller host, lazy like it was on Home: the greeting chunk
// loads with this shelf, never in the entry bundle (PT-3).
const StorytellerHost = lazy(() => import("./storyteller-home"));

const ShelfGlobe = lazy(() =>
  withChunkTimeout(import("./home-globe"), "the shelf globe")
    .then((m) => ({ default: m.HomeGlobe }))
    .catch(() => ({ default: GlobeChunkFallback })),
);

export interface MapGamesShelfProps {
  ageBand: AgeBandId;
  /** Deck entry status (flag-gated; see useDeckStatus). */
  deck: { enabled: boolean; due: number; total: number };
  challengeEnabled: boolean;
  /** Explicit Continue for a resumable saved expedition, or null. */
  expeditionsContinue: { label: string; onContinue: (e: ReactMouseEvent) => void } | null;
  /** The locked GeoDetective tile, built by the age-profile host. */
  lockedLoop: ReactNode;
  /** The earned-badges row, built by the composer. */
  earnedBadgeRow: ReactNode;
  cardMedia: {
    geodetectiveFilm: CardFilmMedia;
    coldtrailMediaForBand: (band: string | null | undefined) => CardFilmMedia;
    reviewMediaForBand: (band: string | null | undefined) => CardFilmMedia;
  };
  onBack: () => void;
  onState: (e: ReactMouseEvent) => void;
  onCountry: (e: ReactMouseEvent) => void;
  onGlobe: (e: ReactMouseEvent) => void;
  onLoop: (e: ReactMouseEvent) => void;
  onColdTrail: (e: ReactMouseEvent) => void;
  onReview: () => void;
  /** PT-4: true while a first-visit prompt is still waiting on Home. */
  storytellerGreetingHeld?: boolean;
  onChallenge: (e: ReactMouseEvent) => void;
  onResetHistory: () => ResetHistoryResult;
}

const rise = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;

export function MapGamesShelf({
  ageBand,
  deck,
  challengeEnabled,
  expeditionsContinue,
  lockedLoop,
  earnedBadgeRow,
  cardMedia,
  onBack,
  onState,
  onCountry,
  onGlobe,
  onLoop,
  onColdTrail,
  onReview,
  storytellerGreetingHeld = false,
  onChallenge,
  onResetHistory,
}: MapGamesShelfProps) {
  // Resume peeks, read on mount: the shelf remounts when a child game
  // closes back to it, so these are always fresh on return.
  const [loopProgress] = useState(() => peekLoopProgress());
  const [coldTrail] = useState(() => loadColdtrail());
  const coldInProgress = coldTrail.current !== null && !coldTrail.current.revealed;
  const coldPlayed = coldInProgress || coldTrail.solved > 0 || coldTrail.caseIndex > 0;

  // Capitals & Flags card (PT-3): point GeoDetective's next deal at
  // the pack deck before opening it, through the loop store's own
  // setActiveDeck. The screen is not mounted yet, so this write is
  // the one its load reads. A player with no store yet gets a fresh
  // empty-deck store (the deal path rebuilds an empty deck); an
  // open case is never yanked — the pick steers the next deal, the
  // same contract as the deck chips.
  const onCapitals = async (e: ReactMouseEvent) => {
    const existing = readLoopStoreV2();
    if (existing) {
      writeLoopStoreV2(setActiveDeck(existing, FIRST_PACK_ID));
    } else {
      // No store yet: a fresh store needs the real pool size, so the
      // deck it shuffles is the deck the screen deals from.
      // Fetch failure (offline): open without the preselect rather
      // than block the tap; the deck chips inside still work.
      const size = await fetchLoopDeckSize();
      if (size !== null) {
        writeLoopStoreV2(setActiveDeck(freshLoopUnlimitedStore(size), FIRST_PACK_ID));
      }
    }
    onLoop(e);
  };

  return (
    <>
      <SiteHeader
        onHome={onBack}
        status={null}
        mute={null}
        back={
          <Button variant="ghost" className="-ml-3 px-3" onClick={onBack} data-testid="shelf-back">
            Back
          </Button>
        }
      />
      <section className="mg-shelf" data-testid="map-games-shelf" aria-labelledby={SHELF_TITLE_ID}>
        <div className="mg-shelf-hero home-rise" style={rise(60)}>
          <div className="mg-hero-copy">
            <span className="hv5-label mg-hero-eyebrow">🧭 Map Games · Field atlas</span>
            <h1 id={SHELF_TITLE_ID} className="mg-shelf-title" tabIndex={-1}>
              Pick your map game
            </h1>
            <p className="mg-shelf-sub">{MAP_GAMES_LINE}</p>
            <p className="mg-hero-note">
              A living globe — satellites circle, ships sail the oceans, waves roll. Drag to
              spin, pinch or scroll to zoom in for roads, forests and the Himalayas, or tap a
              landmark to dive. Landmarks stand at their true places, drawn big so you can spot
              them.
            </p>
            <span className="hv5-storyteller">
              <StorytellerBannerBoundary>
                <Suspense fallback={<StorytellerBannerSkeleton />}>
                  <StorytellerHost greetingHeld={storytellerGreetingHeld} />
                </Suspense>
              </StorytellerBannerBoundary>
            </span>
            <div className="mg-hero-tags" aria-hidden="true">
              <span>🛰️ Satellites</span>
              <span>⛵ Ships at sea</span>
              <span>🏔️ Himalayas</span>
              <span>❄️ Frozen poles</span>
            </div>
          </div>
          <div className="mg-globe-zone" data-testid="shelf-globe">
            <svg className="mg-compass" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
              <circle cx="24" cy="24" r="21.5" fill="none" stroke="#8A6D2F" strokeWidth="0.7" />
              <circle cx="24" cy="24" r="16.5" fill="none" stroke="#B8932F" strokeWidth="0.4" strokeOpacity="0.6" />
              <path d="M24 6 L27.2 20.8 L42 24 L27.2 27.2 L24 42 L20.8 27.2 L6 24 L20.8 20.8 Z" fill="#8A6D2F" />
              <circle cx="24" cy="24" r="3.4" fill="#F6F1E3" stroke="#8A6D2F" strokeWidth="0.6" />
            </svg>
            <Suspense fallback={null}>
              <ShelfGlobe variant="shelf" />
            </Suspense>
          </div>
        </div>

        <div className="mg-shelf-grid">
          <div
            className="hv5-card hv5-mapcard home-rise"
            style={rise(135)}
            data-testid="shelf-expeditions"
          >
            <div className="hv5-head">
              <span className="hv5-label">Choose your expedition</span>
            </div>
            <h2>Expeditions Map</h2>
            <p>Choose your expedition — a single US state, a whole country, or the entire globe.</p>
            {expeditionsContinue ? (
              <button
                type="button"
                className="hv5-go mg-continue"
                data-testid="shelf-expeditions-continue"
                onClick={expeditionsContinue.onContinue}
                aria-label={`Expeditions Map: ${expeditionsContinue.label}`}
              >
                <span aria-hidden="true">▶️</span> {expeditionsContinue.label}
              </button>
            ) : null}
            <div className="hv5-editions">
              <button type="button" className="hv5-edition" onClick={onState} onPointerEnter={prefetchTerritoryData} onPointerDown={prefetchTerritoryData} onFocus={prefetchTerritoryDataOnFocus}>
                <span className="hv5-idx">N° 01</span>
                <MapPin className="size-5" aria-hidden="true" />
                <span className="hv5-etitle">State</span>
                <span className="hv5-eaction">Choose a state</span>
              </button>
              <button type="button" className="hv5-edition" onClick={onCountry} onPointerEnter={prefetchTerritoryData} onPointerDown={prefetchTerritoryData} onFocus={prefetchTerritoryDataOnFocus}>
                <span className="hv5-idx">N° 02</span>
                <Flag className="size-5" aria-hidden="true" />
                <span className="hv5-etitle">Country</span>
                <span className="hv5-eaction">Choose a country</span>
              </button>
              <button type="button" className="hv5-edition" onClick={onGlobe} onPointerEnter={prefetchTerritoryData} onPointerDown={prefetchTerritoryData} onFocus={prefetchTerritoryDataOnFocus}>
                <span className="hv5-idx">N° 03</span>
                <Globe2 className="size-5" aria-hidden="true" />
                <span className="hv5-etitle">Globe</span>
                <span className="hv5-eaction">Play the globe</span>
              </button>
            </div>
            {challengeEnabled ? (
              <Button
                variant="secondary"
                className="mt-3 w-full"
                onClick={onChallenge}
                data-testid="challenge-a-friend"
              >
                Challenge a friend
              </Button>
            ) : null}
          </div>

          {isLoopLocked(ageBand, "geodetective") ? (
            lockedLoop
          ) : (
            <article
              className="hv5-card hv5-split hv5-stack hv5-case home-rise"
              style={rise(205)}
              data-testid="shelf-geodetective"
              aria-labelledby="shelf-geodetective-title"
            >
              <CardFilm className="hv5-pic" media={cardMedia.geodetectiveFilm} testId="card-film-geodetective" band={ageBand} />
              <div className="hv5-txt">
                <div className="hv5-head">
                  <span className="hv5-label">Case file · Unlimited</span>
                </div>
                <h2 id="shelf-geodetective-title">
                  GeoDetective<span className="hv5-chip">Unlocked</span>
                </h2>
                <p>
                  {`${numberWord(geodetectiveConfig(ageBand)?.guessCap ?? 5)} guesses, one mystery place. You start with ${numberWord(geodetectiveConfig(ageBand)?.startingClues ?? 1).toLowerCase()} ${(geodetectiveConfig(ageBand)?.startingClues ?? 1) === 1 ? "clue" : "clues"}, and each guess unlocks another — solve as many cases as you can.`}
                </p>
                {loopProgress.streak > 0 ? (
                  <p className="hv5-streak">🔥 Streak: {loopProgress.streak}</p>
                ) : null}
                {earnedBadgeRow}
                <button
                  type="button"
                  className="hv5-go hv5-stretch"
                  onClick={onLoop}
                onPointerEnter={prefetchTerritoryData}
                onPointerDown={prefetchTerritoryData}
                onFocus={prefetchTerritoryDataOnFocus}
                  aria-label={loopProgress.inProgress ? "GeoDetective: Resume your case" : "GeoDetective: Solve a mystery"}
                >
                  {loopProgress.inProgress ? (
                    <><span aria-hidden="true">▶️</span>{" "}Resume your case</>
                  ) : (
                    <><span aria-hidden="true">🔎</span>{" "}Solve a mystery</>
                  )}
                </button>
              </div>
            </article>
          )}

          <article
            className="hv5-card hv5-split hv5-stack hv5-dispatch home-rise"
            style={rise(290)}
            data-testid="shelf-coldtrail"
            aria-labelledby="shelf-coldtrail-title"
          >
            <CardFilm className="hv5-pic" media={cardMedia.coldtrailMediaForBand(ageBand)} testId="card-film-coldtrail" band={ageBand} />
            <div className="hv5-txt">
              <div className="hv5-head">
                <span className="hv5-label">Case file · Triangulation</span>
              </div>
              <h2 id="shelf-coldtrail-title">
                Cold Trail<span className="hv5-chip">New</span>
              </h2>
              <p>
                Jolly was spotted in the snow. Three sightings, three rings — tap where they
                cross to reach Jolly before the trail freezes.
              </p>
              {coldPlayed ? (
                <p className="hv5-streak" data-testid="shelf-coldtrail-progress">
                  {coldInProgress ? `▶️ Resume: Case ${coldTrail.caseIndex + 1} · ` : ""}
                  ⭐ {coldTrail.stars} {coldTrail.stars === 1 ? "star" : "stars"}
                  {coldTrail.solved > 0 ? ` · ${coldTrail.solved} solved` : ""}
                </p>
              ) : null}
              <button
                type="button"
                className="hv5-go hv5-stretch"
                onClick={onColdTrail}
                onPointerEnter={prefetchTerritoryData}
                onPointerDown={prefetchTerritoryData}
                onFocus={prefetchTerritoryDataOnFocus}
                aria-label={coldInProgress ? "Cold Trail: Resume the trail" : "Cold Trail: Start the trail"}
              >
                <span aria-hidden="true">❄️</span>{" "}
                {coldInProgress ? "Resume the trail" : "Start the trail"}
              </button>
            </div>
          </article>

          {!isLoopLocked(ageBand, "geodetective") ? (
            <article
              className="hv5-card hv5-split hv5-stack hv5-case home-rise"
              style={rise(330)}
              data-testid="shelf-capitals"
              aria-labelledby="shelf-capitals-title"
            >
              <div className="hv5-txt">
                <div className="hv5-head">
                  <span className="hv5-label">Case file · Capitals</span>
                </div>
                <h2 id="shelf-capitals-title">Capitals &amp; Flags</h2>
                <p>
                  GeoDetective cases about capital cities and their flags — the deck is
                  already picked when you tap in.
                </p>
                <button
                  type="button"
                  className="hv5-go hv5-stretch"
                  onClick={onCapitals}
                  onPointerEnter={prefetchTerritoryData}
                  onPointerDown={prefetchTerritoryData}
                  onFocus={prefetchTerritoryDataOnFocus}
                  aria-label="Capitals & Flags: Solve a capital case"
                >
                  <span aria-hidden="true">🏛️</span> Solve a capital case
                </button>
              </div>
            </article>
          ) : null}

          <article
            className="hv5-card hv5-split hv5-stack hv5-dispatch home-rise"
            style={rise(360)}
            data-testid="shelf-pick-flag"
            aria-labelledby="shelf-pick-flag-title"
          >
            <div className="hv5-txt">
              <div className="hv5-head">
                <span className="hv5-label">Card game · Flags</span>
              </div>
              <h2 id="shelf-pick-flag-title">Pick the flag</h2>
              <p>We name a land — you pick its flag from four cards.</p>
              <Link
                to="/flags"
                className="hv5-go hv5-stretch"
                aria-label="Pick the flag: Play the flag card game"
              >
                <span aria-hidden="true">🚩</span> Play Pick the flag
              </Link>
            </div>
          </article>

          {deck.enabled ? (
            <section
              aria-labelledby="shelf-review-title"
              className={`hv5-card hv5-split hv5-stack hv5-case home-rise${deck.due > 0 ? " hv5-review-due" : " hv5-review-empty"}`}
              style={rise(375)}
              data-testid="shelf-review"
            >
              <CardFilm className="hv5-pic" media={cardMedia.reviewMediaForBand(ageBand)} testId="card-film-review" band={ageBand} />
              <div className="hv5-txt">
                <div className="hv5-head">
                  <span className="hv5-label">Places you missed on the map</span>
                </div>
                <h2 id="shelf-review-title">{REVIEW_DECK_COPY.pickerTitle}</h2>
                {deck.due > 0 ? (
                  <>
                    <p>{REVIEW_DECK_COPY.pickerDueLine}</p>
                    <p style={{ fontWeight: 700, color: "var(--hv5-ink)" }} data-testid="deck-due-count">
                      {deck.due} {deck.due === 1 ? "card" : "cards"} due
                    </p>
                    <div className="hv5-review-stack">
                      <div className="hv5-review-actions">
                        <button type="button" className="hv5-btn hv5-btn-brown" onClick={onReview} aria-label="Review my misses: Start review">
                          {REVIEW_DECK_COPY.startReview}
                        </button>
                      </div>
                      <div className="hv5-review-danger">
                        <ResetHistoryControl onReset={onResetHistory} />
                      </div>
                    </div>
                  </>
                ) : deck.total > 0 ? (
                  <>
                    <p>{REVIEW_DECK_COPY.pickerCaughtUp}</p>
                    <div className="hv5-review-stack">
                      <div className="hv5-review-danger">
                        <ResetHistoryControl onReset={onResetHistory} />
                      </div>
                    </div>
                  </>
                ) : (
                  <p>{REVIEW_DECK_COPY.pickerEmpty}</p>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </section>
    </>
  );
}
