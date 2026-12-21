/**
 * Choose.tsx — the Home screen (game-app-map step 21, TD-06.16).
 *
 * The home menu: hero, the Map Games umbrella card (Style 1 Chips;
 * the four map games live on its lazy shelf, map-games-shelf.tsx),
 * Why Learn, journal, grown-ups. Moved out of src/components/game-app.tsx under
 * Veeresh's ruling (2026-11-27): the shared page shell owns the only
 * <main>; this screen renders a fragment and the shell wraps the
 * <Choose> call site in a <main> carrying CHOOSE_MAIN_CLASSNAME
 * (B1: byte-equivalent to main's Home <main>). The picker block stays
 * as-is (PR C removes it). Passport and @/assets/** arrive as slots
 * from the composer (lockedLoop, mapModeControl) — never reclassified.
 * SiteFooter renders in frame-home.tsx, after the shell main (B2, TD-06.19d).
 */
import {
  prefetchTerritoryData,
  prefetchTerritoryDataOnFocus,
} from "@/game/territory-preload";
import { type PickerDifficulty } from "@/game/tier-filter";
import { trailDate } from "@/game/shell-helpers";
import { CardFilm } from "@/components/ui/card-film";
import type { CardFilmMedia } from "@/lib/card-film-media";
import { GlobeChunkFallback } from "./globe-chunk-fallback";
import { MAP_GAME_NAMES, MAP_GAMES_LINE } from "./map-games-shelf-title";
import { numberWord } from "@/lib/number-words";
import { Compass, Globe2 } from "lucide-react";
import { SoundToggle } from "./ui/SoundToggle";
import { playDifficultySelect } from "@/game/audio/sfx";
import { Suspense, lazy, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode, type RefObject } from "react";
import { Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/ui/site-header";
import { HighContrastToggle } from "./high-contrast-toggle";
import { CometEmblem } from "./ui/comet-emblem";
import {
  confidenceText,
  createJournalRotation,
  journalImageUrl,
  journalSetAt,
  journalSetByIndex,
  journalSetCount,
  journalSetIndexAt,
  loadJournalNotes,
  nextEntryCountdown,
} from "./home-journal";
import { JournalBoundary } from "./journal-boundary";
import { type AgeBandId } from "@/game/age-profile";
import { withChunkTimeout } from "@/lib/chunk-timeout";
import { peekLoopProgress } from "@/game/loop/store";
import { isHomeSectionHash } from "@/lib/screen-hash";
import { AtlasBackdrop, HeroTrailOverlay, HeroTrekkerOverlay } from "./hero-overlays";

// Journal movie player: React.lazy like the hosts above — the player and
// its movie/transcript code stay out of the entry bundle and load with the
// journal section, instead of taxing every first load (bundle budget).
const JournalPlayer = lazy(() =>
  import("./journal-player").then((m) => ({ default: m.JournalPlayer })),
);
// v5 hero globe: React.lazy like the storyteller host — the Three.js chunk
// never lands in the initial bundle; HomeGlobe itself dynamically imports
// three only when the hero nears the viewport.
// A failed globe-chunk fetch must never take the home page down with it:
// the lazy factory catches to a static-disc component (the same fallback
// HomeGlobe renders for reduced-motion / no-WebGL). The fallback lives in
// its own tiny module so importing it here does not pull home-globe.tsx
// into the entry bundle.
const HomeGlobe = lazy(() =>
  withChunkTimeout(import("./home-globe"), "the home globe")
    .then((m) => ({ default: m.HomeGlobe }))
    .catch(() => ({ default: GlobeChunkFallback })),
);

/** Kid-friendly hints for each learning path, shown under the picker. */
const DIFFICULTY_HINTS: Record<PickerDifficulty, string> = {
  easy: "Famous places — the spots every explorer starts with.",
  medium: "A little of everything — grow your map one discovery at a time.",
  hard: "Hidden corners of the world — for explorers ready to discover more.",
};

/**
 * B1 (TD-06.16): the Home screen's `<main>` class. The composer
 * (game-app.tsx) spreads this onto its single `<main>`; Choose renders
 * a fragment, so the class lives here and the screen and the shell
 * never drift apart. Byte-equivalent to main's Home `<main>`.
 */
export const CHOOSE_MAIN_CLASSNAME =
  "atlas-home home-v5 relative mx-auto flex min-h-dvh w-full max-w-(--page-wide) flex-col px-5 pt-8 md:px-9";

export function Choose({
  onBegin,
  onMapGames,
  onLoop,
  onColdTrail,
  onReview,
  whyLearnEnabled,
  onWhyLearn,
  deck,
  notice,
  homeToast,
  difficultyChoice,
  onDifficultyChoice,
  tutorialInvite,
  ageBand,
  onGrownUpOpen,
  headingRef,
  mapModeControl,
  heroMountainUrl,
  cardMedia,
}: {
  /** Hero "Begin exploring": start a Globe round at the picked difficulty. */
  onBegin: (e: ReactMouseEvent) => void;
  /** Open the Map Games shelf (the four map games' umbrella). */
  onMapGames: (e: ReactMouseEvent) => void;
  /** Resume chip: open GeoDetective straight from the umbrella card. */
  onLoop: (e: ReactMouseEvent) => void;
  /** Cold Trail entry, shared with the shelf card (PLAY menu tile). */
  onColdTrail: (e: ReactMouseEvent) => void;
  /** Review chip: start a review session over the due deck cards. */
  onReview: () => void;
  /** Show the "Why Do We Learn This?" card. Live for everyone since
   * the subjects launch (owner rule, Nov 13: release progressively). */
  whyLearnEnabled?: boolean;
  /** Open the subject picker. Without it the card's button renders
   * disabled ("Coming soon"). */
  onWhyLearn?: (e: ReactMouseEvent) => void;
  /** Deck entry status (flag-gated; see useDeckStatus). */
  deck: { enabled: boolean; due: number; total: number };
  notice?: ReactNode;
  homeToast?: ReactNode;
  difficultyChoice: PickerDifficulty;
  onDifficultyChoice: (choice: PickerDifficulty) => void;
  tutorialInvite?: ReactNode;
  /** Effective age band (parent-set; "10-18" when unset). */
  ageBand: AgeBandId;
  /** Open the grown-up gate (footer link + locked-tile link). */
  onGrownUpOpen: () => void;
  /** Ref for the home h1 — GameApp moves focus to it when a manual
   * Scout Map switch lands the player home (Block A cure). */
  headingRef?: RefObject<HTMLHeadingElement | null>;
  /** The map-mode toggle + current-mode indicator, hosted in the
   * hero's top row (Block C cure). GameApp owns the mode state and
   * the handlers; Choose only places the control. */
  mapModeControl?: ReactNode;
  /** The hero mountain art URL, from the composer — a components/root
   * file may not import @/assets/** directly (layer rule), so the
   * composer passes media as slots. */
  heroMountainUrl: string;
  /** The card-film media, from the composer (same layer rule as above):
   * the umbrella collage stills plus the per-band media resolvers. */
  cardMedia: {
    geodetectiveFilm: CardFilmMedia;
    grownupsFilm: CardFilmMedia;
    journalFilm: CardFilmMedia;
    coldtrailMediaForBand: (band: string | null | undefined) => CardFilmMedia;
    whyLearnMediaForBand: (band: string | null | undefined) => CardFilmMedia;
  };
}) {
  // GeoDetective progress for the umbrella card's resume chip. Read on
  // mount (Home remounts when a game screen closes, so this is always
  // fresh on return).
  const [loopProgress] = useState(() => peekLoopProgress());
  // Journal ("What the land remembers", docs/journal-spec.md §3/§5/§6):
  // the displayed entry index is state, driven by the auto-switch rotation
  // (createJournalRotation in ./home-journal): a boundary timeout + a 30s
  // safety interval recompute it, as do visibilitychange and focusin. A new
  // index is DEFERRED while focus is inside the Journal card or section
  // (§6, focus-only per owner ruling Q3) — never swapped under a reader.
  const [journalIndex, setJournalIndex] = useState(() => journalSetIndexAt(Date.now()));
  const [journalNowMs, setJournalNowMs] = useState(() => Date.now());
  // Journal movie player: the single open note id, or null. One movie
  // plays at a time; opening another entry closes the first.
  const [playingJournalId, setPlayingJournalId] = useState<string | null>(null);
  const focusInsideJournalCard = useCallback(() => {
    const active = document.activeElement;
    const card = document.querySelector('[data-testid="journal-card"]');
    return !!active && !!card && card.contains(active);
  }, []);
  const focusInsideJournalSection = useCallback(() => {
    const active = document.activeElement;
    const section = document.getElementById("home-journal");
    return !!active && !!section && section.contains(active);
  }, []);
  // Item 42: rotation also pauses while the journal is simply ON SCREEN
  // (a child reading with no keyboard focus anywhere). Probed by the
  // IntersectionObserver effect below into this ref; the rotation reads
  // it fresh at every recompute, like the focus probes.
  const journalOnScreenRef = useRef(false);
  const [journalRotation] = useState(() =>
    createJournalRotation({
      initialIndex: journalIndex,
      blockers: () => ({
        focusInsideCard: focusInsideJournalCard(),
        focusInsideSection: focusInsideJournalSection(),
        journalOnScreen: journalOnScreenRef.current,
      }),
      onApply: (index) => setJournalIndex(index),
    }),
  );
  useEffect(() => {
    journalRotation.start();
    void loadJournalNotes().then((ok) => { if (ok) journalRotation.recompute(); }); // lazy dataset (TD-06.17): recompute once the notes land
    const tick = window.setInterval(() => setJournalNowMs(Date.now()), 60_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") journalRotation.recompute();
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onFocusIn = () => {
      // A deferred set lands once focus has left the card and the
      // section — never while the reader is still in either place.
      // Recompute from the clock rather than applying a stored pending
      // index, so there is no stale-pending path: the pure deferral
      // check inside the rotation decides for this focus position.
      journalRotation.recompute();
    };
    document.addEventListener("focusin", onFocusIn);
    return () => {
      journalRotation.stop();
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [journalRotation]);
  // Item 42: watch the journal card + section; while either is on screen
  // the rotation holds, and the moment both leave, a deferred entry can
  // land — recompute right away instead of waiting for the 30s tick.
  useEffect(() => {
    const targets = [
      document.querySelector('[data-testid="journal-card"]'),
      document.getElementById("home-journal"),
    ].filter((el): el is Element => el !== null);
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        const wasOnScreen = journalOnScreenRef.current;
        journalOnScreenRef.current = visible.size > 0;
        if (wasOnScreen && !journalOnScreenRef.current) journalRotation.recompute();
      },
      { threshold: 0.2 },
    );
    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, [journalRotation]);
  // journalIndex stays -1 until the lazy dataset lands — no entry until then.
  const journalEntry = journalIndex >= 0 ? journalSetByIndex(journalIndex) ?? journalSetAt(Date.now()) : null;
  const journalNotes = journalEntry?.notes ?? [];
  // A movie stops when its window rotates away — the note is no longer shown.
  useEffect(() => {
    setPlayingJournalId(null);
  }, [journalIndex]);
  // Stagger order for the orchestrated entrance (110ms steps in CSS).
  // motionmaxxing M7: the atlas entrance cascade's stagger gaps, retuned
  // uneven (60–100ms) so the cards don't land on a metronome. Keyframes,
  // 0.8s duration, and softLand curve frozen in styles.css; the +380ms
  // stamp offset is frozen there too. --d is retired — this emits the
  // named --rise-delay custom property the CSS reads.
  const RISE_DELAY: Record<number, string> = {
    0: "0ms",
    2: "60ms",
    3: "135ms",
    4: "205ms",
    5: "290ms",
    6: "375ms",
    7: "450ms",
  };
  const rise = (d: number) => ({ "--rise-delay": RISE_DELAY[d] ?? "0ms" }) as CSSProperties;
  // v5 nav jumps: smooth-scroll to a home section (instant under
  // reduced-motion) AND move focus to it — a scroll-only jump strands
  // keyboard / screen-reader users at the top of the page (WCAG 2.4.3).
  // Targets carry tabIndex={-1}; preventScroll keeps our scroll as the
  // only movement. Missing targets are a no-op by construction.
  const scrollTo = (id: string, instant = false, focus = true) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Arrival from another page (or a direct hash load) lands
    // instantly, like a browser fragment jump: a smooth scroll over
    // ~2800px gets restarted by late layout growth and can strand
    // the player halfway (measured 2026-12-18). In-page taps keep
    // the smooth glide.
    el.scrollIntoView({ behavior: reduce || instant ? "auto" : "smooth", block: "start" });
    if (focus) el.focus({ preventScroll: true });
    const next = `#${id}`;
    if (window.location.hash !== next) history.replaceState(null, "", next);
  };
  // Arrival with a home-section hash (JOURNAL / ABOUT / JOIN clicked
  // on another page, a direct /#home-journal load, or Back onto one):
  // the browser's own fragment jump fires before this screen mounts,
  // and the shell resets scroll on screen change — so Home itself
  // scrolls to the named section, on mount and on every later
  // hashchange. Without this the hash landed, the pill lit, and the
  // page sat at the top (owner bug 2026-12-18).
  useEffect(() => {
    let landedY = -1;
    // Only the first landing of a settle moves focus; re-lands are
    // scroll-only, so a late timer never steals focus back from a
    // player who has already tapped into the section (opera P1).
    let focused = false;
    const go = () => {
      if (!isHomeSectionHash(window.location.hash)) return;
      // Never steal focus the player already placed on a control,
      // even on the first landing (tap raced ahead of mount).
      const active = document.activeElement;
      const focusFree = !active || active === document.body || active.id === window.location.hash.slice(1);
      scrollTo(window.location.hash.slice(1), true, !focused && focusFree);
      focused = true;
      landedY = window.scrollY;
    };
    // Late layout growth (lazy shelf, journal notes, globe) moves
    // the section after the first jump — measured 420px on arrival.
    // Re-land a few times while the page settles; any real user
    // scroll input cancels, so we never fight the player.
    let timers: number[] = [];
    let observer: ResizeObserver | null = null;
    const cancel = () => {
      timers.forEach(clearTimeout);
      observer?.disconnect();
      observer = null;
    };
    const settle = () => {
      focused = false;
      cancel();
      timers = [0, 350, 1000, 2000, 3500].map((ms) => window.setTimeout(go, ms));
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(go);
        observer.observe(document.body);
        timers.push(window.setTimeout(cancel, 4000));
      }
    };
    settle();
    window.addEventListener("hashchange", settle);
    // A scroll away from where we landed (player, keyboard, or a
    // programmatic jump to top) ends the settling for good.
    const onScroll = () => {
      if (landedY >= 0 && Math.abs(window.scrollY - landedY) > 80) cancel();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchmove", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    // A tap/click after arrival is the player acting, not settling:
    // cancel before a re-land can yank scroll/focus (opera P1). The
    // arriving JOURNAL/ABOUT click itself fires before Home mounts
    // (or before hashchange re-arms settle), so it cannot self-cancel.
    window.addEventListener("pointerdown", cancel, { passive: true });
    window.addEventListener("click", cancel);
    return () => {
      cancel();
      window.removeEventListener("hashchange", settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
      window.removeEventListener("keydown", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("click", cancel);
    };
    // scrollTo is stable in practice (reads DOM + matchMedia only).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const scrollTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  // The About card. It stands alone in the pages band at full
  // width: the Capitals & Flags doorway that rode beside it was
  // removed from Home entirely (owner's word, Veeresh, 2026-11-05:
  // "card is not clickable. if its not clickable then there is no
  // point of putting it on home page."). The pack's only entry is
  // the deck shelf inside each mode.
  const aboutSection = (
    <section id="home-about" tabIndex={-1} className="hv5-card hv5-page" aria-labelledby="about-title">
      <span className="hv5-label">About</span>
      <h2 id="about-title">How a round works</h2>
      <p>
        A place name, then one pin on an unlabeled map. Right or wrong, the round opens a short
        story about that place. Pick the globe, a country, or a state. Your score keeps adding
        up until you end the game, or after 2 minutes with nothing tapped.
      </p>
      <p>
        No account. The run stays in this browser. A coffee for Grandpa is optional and never
        locks a game.
      </p>
    </section>
  );
  return (
    <>
      {/* Skip link (WCAG 2.4.1): the first focusable element on the home
          page, visually hidden until focused; jumps to the journal
          section (scrollTo moves focus there as well as scrolling). */}
      <a
        href="#home-journal"
        className="hv5-skip-link"
        onClick={(event) => {
          event.preventDefault();
          scrollTo("home-journal");
        }}
      >
        Skip to journal
      </a>
      <AtlasBackdrop />
      <svg className="hv5-sprig" viewBox="0 0 120 150" fill="none" stroke="#8FA382" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M14 148 C20 100 34 60 62 22" strokeOpacity=".7" />
        <g fill="#A9BCA0" stroke="none" opacity=".8">
          <ellipse cx="30" cy="118" rx="13" ry="6" transform="rotate(-48 30 118)" /><ellipse cx="42" cy="92" rx="13" ry="6" transform="rotate(-52 42 92)" />
          <ellipse cx="54" cy="66" rx="12" ry="5.5" transform="rotate(-55 54 66)" /><ellipse cx="66" cy="44" rx="11" ry="5" transform="rotate(-58 66 44)" />
          <ellipse cx="24" cy="104" rx="11" ry="5" transform="rotate(-16 24 104)" /><ellipse cx="36" cy="78" rx="11" ry="5" transform="rotate(-20 36 78)" />
          <ellipse cx="48" cy="54" rx="10" ry="4.6" transform="rotate(-24 48 54)" />
        </g>
      </svg>
      {notice}
      {/* The shared shell header (fix/ui-shared-shell, Round 2
          adoption): SiteHeader owns the home control (the brand
          lockup, "Meridian home", top-left), the row, and the one
          NavBar config (#756) — Home only injects its in-app
          handlers, so PLAY / GROWN-UPS panels and JOURNAL / ABOUT
          jumps behave exactly as on every other page, as an overlay
          that never pushes the hero down. Home's sound toggle keeps its
          owner-ordered place in the hero (2026-10-07/08), so the mute
          slot is an explicit null here; the Join pill is the header's
          one exit control, in the endGame slot. */}
      <SiteHeader
        onHome={scrollTop}
        className="home-rise"
        style={rise(0)}
        nav="default"
        navHandlers={{
          journal: () => scrollTo("home-journal"),
          about: () => scrollTo("home-about"),
          expeditions: onMapGames,
          geodetective: onLoop,
          "cold-trail": onColdTrail,
          "capitals-flags": onMapGames,
          "review-misses": () => onReview(),
          subject: onWhyLearn,
          "get-involved": () => scrollTo("home-grownups"),
        }}
        navDisabledActions={onWhyLearn ? undefined : ["subject"]}
        status={null}
        mute={null}
        endGame={
          <button
            type="button"
            className="site-header-join"
            data-testid="nav-join"
            onClick={() => scrollTo("home-map-games")}
          >
            <span className="site-header-join-label">JOIN THE JOURNEY</span>
            <span className="site-header-join-label-short">Join</span>
            <span aria-hidden="true">→</span>
          </button>
        }
      />
      {/* PT-4: first-visit prompt slot sits below the header in
          flow. It reserves its own height, so the hero heading and
          controls move down instead of being covered. */}
      {tutorialInvite}
      {homeToast}

      <div className="hv5-bento">
        <section className="hv5-hero home-rise" style={rise(2)} aria-label="Welcome to Meridian">
          {/* Eyebrow cluster preserved from the atlas home: eyebrow →
              Comet emblem → sound toggle (owner order — Liz's eyebrow
              call, 2026-10-07/08), with the v5 welcome pill leading
              the row. */}
          <div className="hv5-hero-top">
            <span className="hv5-pill">
              <span className="hv5-dot">
                <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#8A6D2F" /></svg>
              </span>
              WELCOME TO MERIDIAN
            </span>
            <p className="hv5-label" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Compass className="size-4" aria-hidden="true" />
              Field atlas · {trailDate()} UTC
            </p>
            <CometEmblem />
            <SoundToggle testId="sound-toggle" className="atlas-sound-toggle" />
            <HighContrastToggle testId="high-contrast-toggle" className="atlas-sound-toggle" />
            {mapModeControl}
            {/* PT-3: the storyteller lives on the Map Games shelf now;
                its greetings talk about the map, so Home stays subject-neutral. */}
          </div>
          {/* The home h1 is a focus landing (tabIndex={-1}): a manual
              Scout Map switch destroys the switch that had focus when
              it sends the player home, so GameApp moves focus here via
              headingRef (Block A cure). It was originally the landing
              for the boot offer dialog's close; that dialog is gone
              (docs/scout-offer-policy.md). */}
          <h1 ref={headingRef} id="home-heading" className="hv5-h1" data-testid="home-heading" tabIndex={-1}>
            <span className="sr-only">Meridian — </span>
            Explore. Understand.
            <br />
            Make sense of what matters.
          </h1>
          <p className="hv5-sub">
            Pick the globe, a country, or a state. A place name, then one pin. Your score keeps
            adding up across editions until you choose to end the game, or if you&rsquo;re idle for
            2 minutes.
          </p>
          <div className="home-rise" style={rise(4)} data-testid="tour-stop-difficulty">
            <p id="difficulty-label" className="hv5-diff-cap">
              How do you want to grow your map today?
            </p>
            <div role="group" aria-labelledby="difficulty-label" className="hv5-diff">
              {(
                [
                  { value: "easy", label: "Easy" },
                  { value: "medium", label: "Medium" },
                  { value: "hard", label: "Hard" },
                ] as const
              ).map((option) => {
                const selected = difficultyChoice === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      // SFX audio spec §2.6: the select chirps only on an
                      // actual change — re-tapping the active band stays silent.
                      if (option.value !== difficultyChoice) playDifficultySelect();
                      onDifficultyChoice(option.value);
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="hv5-hint" aria-live="polite">
              {DIFFICULTY_HINTS[difficultyChoice]}
            </p>
          </div>
          <div className="hv5-cta-row">
            <button
              type="button"
              className="hv5-btn hv5-btn-brown"
              style={{ padding: "16px 28px" }}
              data-testid="begin-exploring"
              // Primary CTA STARTS PLAYING (review finding P1-5, 2026-10-21):
              // it used to only scroll to the Cases section, so a child who
              // pressed the biggest button on the page did not get a game.
              // It now opens a Globe expedition at the difficulty picked just
              // above it (Easy = famous places, see easy-curation.ts) — the
              // same path as the shelf's Globe edition card, sound and
              // all. (Owner ruling on repointing this CTA to the shelf
              // is pending; it stays direct-to-Globe for now.)
              onClick={onBegin}
            >
              BEGIN EXPLORING
              <svg width="15" height="11" viewBox="0 0 15 11" aria-hidden="true"><path d="M1 5.5h12M9 1l4.5 4.5L9 10" stroke="currentColor" fill="none" strokeWidth="1.7" /></svg>
            </button>
          </div>
          {/* The composed hero (owner ship word, 2026-11-04): the
              painted mountain, the V1b trail overlay (marching dots,
              climbing pulse, summit flag, drifting clouds) and the
              trekking-kid overlay stacked on the same sliced box, so
              both overlays track the art exactly. */}
          <div className="hv5-mtn-wrap" aria-hidden="true">
            <img className="hv5-mtn-img" src={heroMountainUrl} alt="" />
            <HeroTrailOverlay />
            <HeroTrekkerOverlay />
          </div>
        </section>
        <div className="hv5-rail">
        <div className="hv5-globe-zone">
          <Suspense fallback={null}>
            <HomeGlobe />
          </Suspense>
        </div>
        </div>

      <div className="hv5-grid2" id="home-map-games" tabIndex={-1}>
        {/* Map Games umbrella (owner-approved Style 1 Chips, 2026-12-11):
            the map games live on the lazy shelf behind this card,
            equal in size and weight with the Why Learn card beside it.
            The chips are direct taps reusing the existing entry peeks —
            resume a case or review misses without opening the shelf —
            and render only when that state is real. Collage art is the
            games' own stills (expedition mountain, Holmes & Watson,
            Jolly in the snow). */}
        <article
          className="hv5-card hv5-split hv5-stack hv5-case home-rise mg-umbrella"
          style={rise(5)}
          data-testid="map-games-card"
          aria-labelledby="map-games-title"
        >
          <div
            className="mg-collage"
            role="img"
            aria-label="Map Games collage: mountain expedition, Holmes and Watson, and Jolly in the snow"
          >
            <img src={heroMountainUrl} alt="" />
            {/* Painted pair over the GeoDetective still, so the art
                matches the collage label (the still alone showed a
                single detective). Same approved transparent poses
                as every in-game surface; public assets, no bundle
                cost beyond the two URLs. */}
            <span className="mg-pair-cell">
              <img className="mg-pair-bg" src={cardMedia.geodetectiveFilm.stillUrl} alt="" />
              <img
                className="mg-pair-figure mg-pair-holmes"
                src={`${import.meta.env.BASE_URL}assets/detective/pair-holmes.webp`}
                alt=""
              />
              <img
                className="mg-pair-figure mg-pair-watson"
                src={`${import.meta.env.BASE_URL}assets/detective/pair-watson.webp`}
                alt=""
              />
              <span className="mg-pair-label">Holmes &amp; Watson</span>
            </span>
            <img src={cardMedia.coldtrailMediaForBand(ageBand).stillUrl} alt="" />
          </div>
          <div className="hv5-txt">
            <div className="hv5-head">
              <span className="hv5-badge">
                <Globe2 className="size-5" aria-hidden="true" />
              </span>
              <span className="hv5-label">{numberWord(MAP_GAME_NAMES.length)} map games · One shelf</span>
            </div>
            <h2 id="map-games-title">Map Games</h2>
            <p className="mg-names">{MAP_GAMES_LINE}</p>
            <p>Pin the place, crack the case, follow Jolly&rsquo;s trail — then review the places you missed.</p>
            {loopProgress.inProgress || (deck.enabled && deck.due > 0) ? (
              <div className="mg-chips">
                {loopProgress.inProgress ? (
                  <button
                    type="button"
                    className="mg-chip-btn"
                    data-testid="chip-resume-case"
                    onClick={onLoop}
                    onPointerEnter={prefetchTerritoryData}
                    onPointerDown={prefetchTerritoryData}
                    onFocus={prefetchTerritoryDataOnFocus}
                    aria-label="GeoDetective: Resume your case"
                  >
                    ▶️ Resume your case{loopProgress.streak > 0 ? ` · 🔥 ${loopProgress.streak}` : ""}
                  </button>
                ) : null}
                {deck.enabled && deck.due > 0 ? (
                  <button
                    type="button"
                    className="mg-chip-btn"
                    data-testid="chip-review-misses"
                    onClick={onReview}
                    aria-label={`Review my misses: Review ${deck.due} ${deck.due === 1 ? "miss" : "misses"}`}
                  >
                    Review {deck.due} {deck.due === 1 ? "miss" : "misses"}
                  </button>
                ) : null}
              </div>
            ) : null}
            <button
              type="button"
              className="hv5-go hv5-stretch"
              data-testid="map-games-open"
              onClick={onMapGames}
              aria-label="Map Games: Open Map Games"
            >
              <span aria-hidden="true">🗺️</span>{" "}Open Map Games →
            </button>
          </div>
        </article>
        {/* "Why Do We Learn This?" (subjects launch): the door to every
            subject case (math, science, history). Live for everyone;
            the button opens the subject picker. Same card markup as
            GeoDetective, no new styles. Film per age band through
            whyLearnMediaForBand. Media: card-media.ts. */}
        {whyLearnEnabled ? (
        <article
          className="hv5-card hv5-split hv5-stack hv5-case home-rise"
          style={rise(5)}
          data-testid="home-card-why-learn"
          aria-labelledby="why-learn-title"
        >
          <CardFilm className="hv5-pic" media={cardMedia.whyLearnMediaForBand(ageBand)} testId="card-film-why-learn" band={ageBand} />
          <div className="hv5-txt">
            <div className="hv5-head">
              <span className="hv5-badge">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15 L20.5 20.5" /></svg>
              </span>
              <span className="hv5-label">Puzzles · Why it matters</span>
            </div>
            <h2 id="why-learn-title">
              Why Do We Learn{" "}
              {/* Keeps "New" with the last word so the tag never sits alone on a phone line. */}
              <span className="whitespace-nowrap">
                This?<span className="hv5-chip">New</span>
              </span>
            </h2>
            <p>
              See where math, science and history show up in everyday life, then use them to solve
              the puzzle.
            </p>
            <button
              type="button"
              className="hv5-go hv5-stretch"
              onClick={onWhyLearn}
              disabled={!onWhyLearn}
              aria-disabled={!onWhyLearn ? "true" : undefined}
              aria-label={
                onWhyLearn
                  ? "Why Do We Learn This?: Start exploring"
                  : "Why Do We Learn This?: Coming soon"
              }
            >
              <span aria-hidden="true">🔍</span>{" "}
              {onWhyLearn ? "Start exploring" : "Coming soon"}
            </button>
          </div>
        </article>
        ) : null}
      </div>
      </div>

      <div className="hv5-grid3">
        {/* Journal — the card names the currently-rotating entry and
            jumps to the field note below; the entry rotates every
            30 minutes, deferred while focus is inside this card or the journal
            section (spec §6). */}
        <article className="hv5-card hv5-spot hv5-journal home-rise" style={rise(7)} data-testid="journal-card">
          <CardFilm className="hv5-art" media={cardMedia.journalFilm} testId="card-film-journal" band={ageBand} />
          <div className="hv5-txt">
            <div className="hv5-head">
              <span className="hv5-badge">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M5 19 C5 10 11 4.5 20 4.5 C20 14 14.5 19.5 6.5 19.5" /><path d="M5 19 C8 14 11.5 10.5 16 8" /></svg>
              </span>
              <span className="hv5-label">Latest Journal Entry</span>
            </div>
            {/* No second title here (item 42): the journal section below
                carries the one "What the land remembers" heading; this
                teaser card's label + "Now showing" line name it. */}
            <p>Short field stories from the places on the map — the tales only landscapes keep.</p>
            {journalEntry ? (
              <p className="hv5-journal-now" data-testid="journal-now-showing">
                {journalEntry.mixed
                  ? "Now showing: Field Notes"
                  : `Now showing: ${journalEntry.geography} · ${journalEntry.notes.length === 1 ? "1 field note" : `${journalEntry.notes.length} field notes`}`}
              </p>
            ) : null}
            <button type="button" className="hv5-go hv5-stretch" data-testid="journal-open" onClick={() => scrollTo("home-journal")}>
              READ THE ENTRY
            </button>
          </div>
        </article>
        <article id="home-grownups" tabIndex={-1} className="hv5-card hv5-spot hv5-involved home-rise" style={rise(7)} data-testid="grownups-card">
          <CardFilm className="hv5-art" media={cardMedia.grownupsFilm} testId="card-film-grownups" band={ageBand} />
          <div className="hv5-txt">
            <div className="hv5-head">
              <span className="hv5-badge">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8" r="3.2" /><circle cx="16.5" cy="9.5" r="2.6" /><path d="M3.5 19.5 C3.5 15.8 5.7 14 8.5 14 C11.3 14 13.5 15.8 13.5 19.5 M14.8 14.6 C17.3 14.9 19 16.4 19 19.5" /></svg>
              </span>
              <span className="hv5-label">Get Involved</span>
            </div>
            <h2>For grown-ups</h2>
            <p>
              How Meridian works, safety notes, and the read-aloud companion for younger explorers.
              Read our <Link to="/privacy">privacy notice</Link> or{" "}
              <Link to="/contact">contact us</Link>.
            </p>
            <button type="button" className="hv5-btn hv5-btn-brown hv5-stretch" data-testid="grownups-card-open" onClick={onGrownUpOpen}>
              JOIN US
              <svg width="14" height="10" viewBox="0 0 15 11" aria-hidden="true"><path d="M1 5.5h12M9 1l4.5 4.5L9 10" stroke="currentColor" fill="none" strokeWidth="1.7" /></svg>
            </button>
            <p className="hv5-grownups-board-links">
              <Link to="/board" data-testid="grownups-board-link">See what we&rsquo;re making next →</Link>{" "}
              ·{" "}
              <Link to="/board" search={{ view: "tip" }} data-testid="grownups-tip-link">Ask for something new</Link>
            </p>
          </div>
        </article>
      </div>

      <div className="hv5-pages">
        {aboutSection}
        <section id="home-journal" tabIndex={-1} className="hv5-card hv5-page" aria-labelledby="journal-title" data-testid="journal-section">
          <span className="hv5-label">Journal</span>
          <h2 id="journal-title">What the land remembers</h2>
          {journalEntry ? (
            <p className="hv5-journal-geography" data-testid="journal-geography">{journalEntry.geography}</p>
          ) : null}
          {journalNotes.map((note) => (
            <article key={note.id} className="hv5-entry" data-testid="journal-note">
              {note.image && note.imageAlt && (
                <Suspense fallback={null}>
                  <JournalBoundary>
                  <JournalPlayer
                    noteId={note.id}
                    place={note.place}
                    imageSrc={journalImageUrl(note.image)}
                    imageAlt={note.imageAlt}
                    open={playingJournalId === note.id}
                    onOpen={setPlayingJournalId}
                    onClose={() => setPlayingJournalId(null)}
                  />
                  </JournalBoundary>
                </Suspense>
              )}
              <div className="hv5-entry-text">
                <h3>{note.place}</h3>
                <p className="hv5-label" style={{ marginTop: 4 }}>{note.where}</p>
                <p style={{ marginTop: 8 }}>{note.story}</p>
                <p style={{ marginTop: 8 }}>
                  <a href={note.sourceHref} target="_blank" rel="noopener noreferrer">
                    {note.sourceLabel}
                  </a>
                  <span className="hv5-journal-confidence">{confidenceText(note)}</span>
                </p>
              </div>
            </article>
          ))}
          {journalEntry ? (
            <p className="hv5-journal-footer" data-testid="journal-footer">
              Entry {journalEntry.index + 1} of {journalSetCount()} · Next entry in {nextEntryCountdown(journalNowMs)}
            </p>
          ) : null}
        </section>
      </div>
    {/* Kid-set read-aloud preference (age-profile B3) renders through
        the first-visit queue in GameApp (item 9): it is the queue's
        third prompt, so it never piles up with the Scout notice, the
        tour banner or the storyteller bubble. */}
    {/* Comet now hosts from the banner (in the header above) — the fixed
        bottom-right wrapper is retired. */}
    </>
  );
}
