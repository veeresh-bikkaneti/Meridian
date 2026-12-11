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
 * Expeditions Continue when a resumable run is saved. Capitals &
 * Flags has NO card here (owner ruling 2026-11-05: it is a deck
 * inside GeoDetective and Cold Trail, doorless on Home and shelf).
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
import { CardFilm } from "@/components/ui/card-film";
import type { CardFilmMedia } from "@/lib/card-film-media";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/ui/site-header";
import { ResetHistoryControl } from "@/components/ui/reset-history-control";
import { GlobeChunkFallback } from "./globe-chunk-fallback";
import { isLoopLocked, type AgeBandId } from "@/game/age-profile";
import { geodetectiveConfig } from "@/game/age-profile/difficulty";
import { numberWord } from "@/lib/number-words";
import { peekLoopProgress } from "@/game/loop/store";
import { loadColdtrail } from "@/game/coldtrail/store";
import { REVIEW_DECK_COPY } from "@/game/review-deck";
import { type ResetHistoryResult } from "@/game/reset-history";
import { withChunkTimeout } from "@/lib/chunk-timeout";
import { preloadTerritory } from "@/game/territory-preload";
import "./map-games-shelf.css";

// The shelf globe is the same lazy HomeGlobe component as the Home
// hero, in its shelf variant (accurate skin + living layer). A failed
// chunk lands on the static disc, never a broken shelf.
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
  onChallenge: (e: ReactMouseEvent) => void;
  onResetHistory: () => ResetHistoryResult;
}

// Territory-data intent prefetch, same contract as Home's chips
// (choose.tsx): hover/press starts the countries data load; focus
// is Save-Data gated. Data only — never a component chunk (Core F-4).
function prefetchTerritoryData(): void {
  void preloadTerritory();
}
function prefetchTerritoryDataOnFocus(): void {
  try {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  } catch {
    /* no connection signal: prefetch as usual */
  }
  prefetchTerritoryData();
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
  onChallenge,
  onResetHistory,
}: MapGamesShelfProps) {
  // Resume peeks, read on mount: the shelf remounts when a child game
  // closes back to it, so these are always fresh on return.
  const [loopProgress] = useState(() => peekLoopProgress());
  const [coldTrail] = useState(() => loadColdtrail());
  const coldInProgress = coldTrail.current !== null && !coldTrail.current.revealed;
  const coldPlayed = coldInProgress || coldTrail.solved > 0 || coldTrail.caseIndex > 0;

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
      <section className="mg-shelf" data-testid="map-games-shelf" aria-labelledby="shelf-title">
        <div className="mg-shelf-hero home-rise" style={rise(60)}>
          <div className="mg-hero-copy">
            <span className="hv5-label mg-hero-eyebrow">🧭 Map Games · Field atlas</span>
            <h1 id="shelf-title" className="mg-shelf-title" tabIndex={-1}>
              Pick your map game
            </h1>
            <p className="mg-shelf-sub">
              Expeditions Map · GeoDetective · Cold Trail · Review my misses
            </p>
            <p className="mg-hero-note">
              A living globe — satellites circle, ships sail the oceans, waves roll. Drag to
              spin, pinch or scroll to zoom in for roads, forests and the Himalayas, or tap a
              landmark to dive. Landmarks stand at their true places, drawn big so you can spot
              them.
            </p>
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
                  {numberWord(geodetectiveConfig(ageBand)?.guessCap ?? 5)} guesses, one mystery
                  place. Each guess unlocks a clue — solve as many cases as you can.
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
