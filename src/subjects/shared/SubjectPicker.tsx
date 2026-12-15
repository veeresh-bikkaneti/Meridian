/**
 * Subject picker — the "Why Do We Learn This?" card's screen.
 *
 * Lists the released subjects from the registry (listReleasedSubjects)
 * merged with the plan (picker-rows): ready subjects open their case,
 * everything else shows as a disabled "Coming soon" row, so the kid
 * sees the map of what is coming. Rows are subject cards on the shared
 * mode-screen page style. Subject code loads only when a row is tapped:
 * the registry never calls load() for the list, and the tap races the
 * load against withChunkTimeout like every other lazy screen (#209).
 *
 * Living Atlas (feat/why-learn-living-atlas, the owner's pick,
 * 2026-11-14): the screen's world is the home hero's mountain
 * painting (WhyLearnWorld) over the page's montage wash, and each
 * card carries the home card anatomy — a 16:9 picture slot on top,
 * then badge + kicker, title + stamp chip, one-liner, and the go
 * row pinned to the bottom. The picture slot is alive the home way:
 * a CardFilm loop for five subjects (media in
 * src/assets/why-learn/subject-card-media.ts), and for general
 * knowledge — which has no film, deliberately — the pristine globe
 * still with the GkGlobeOverlay's motion above it. Cards rise in on
 * the shared atlas-rise cascade, and a spotlight walks the ready
 * cards on a 4 s clock (one gold pulse per turn; general
 * knowledge's turn also draws its route and re-drops its pin). The
 * spotlight is decoration: it never moves focus, and it does not
 * run under prefers-reduced-motion.
 *
 * Game chrome (fix/case-navigation): the band is state, not a
 * one-time read — the footer carries Home's own age-profile entry
 * (the "For grown-ups" footer link opening GameApp's hosted
 * AgeProfileSettings: gate → AgePicker), and a band change event
 * re-deals the rows for the new band and closes any open case back
 * to this list (the settings flow's own no-rug-pull rule: a change
 * never swaps a case mid-play).
 *
 * Slice 3 (issue #695, owner rulings D1–D6/Q3): the game's global
 * "Start over" reset (ResetHistoryControl + GameApp's
 * handleResetHistory) sits beside the AgeBandControl in the hero
 * card, styled as a pill — the separated block above the footer
 * it used to occupy is removed, not duplicated. Each card carries
 * its own band-scoped progress: "N of M solved" and a Resume row
 * naming the first unsolved case (bandProgress in
 * subject-progress.ts, derived from the same helper the case
 * deals with), plus — only while the band has progress — an
 * in-flow Start over pill that confirms, then clears ONLY this
 * band's progress for this subject. Untouched cards show "Open
 * case" and nothing else; there is no "Save and exit" on a card
 * (that control lives only inside a case, D1). The GeoDetective
 * "Resume your case" offer no longer renders on any subjects
 * screen (Q3: a control acts only on its own domain); the
 * detective flow keeps its own offer on its own screens.
 *
 * Ask-first, contained on this page (owner decision 2026-11-14,
 * "Ask first"; page design by Radhae, voice call 2026-11-15): the
 * band ask lives on this page itself — AgeBandControl sits in the
 * hero card's title block, under the sub line: it shows the three
 * band pills while no band is set, and one pill naming the
 * selected band once one is (the graduation path: there is
 * no player-facing settings screen to graduate through). A subject
 * card's tap with no band set never opens a case under the store's
 * silently defaulted band: it takes the player back to the pills
 * instead, and the pick there is what deals this list at a real
 * band. GameApp's modal ask (AgeAskGate) now guards only the case
 * starts that bypass this page — Home's GeoDetective resume —
 * where there are no pills to answer. The picker can still be on screen with
 * no band set (a grown-up resetting the profile from the hosted
 * settings re-deals this list under the store's full-access read);
 * the pills are simply there, and the tap guard holds.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import type { AgeGroup, SubjectCaseConfig, SubjectModule, SubjectProps } from "../kit/types.ts";
import { SubjectCase } from "./SubjectCase";
import { listReleasedSubjects } from "../kit/registry";
import { getAgeGroup, loadProfile, onAgeProfileChanged } from "@/game/age-profile";
import type { ProfileStatus } from "@/game/age-profile";
import AgeBandControl from "@/components/ui/AgeBandControl";
import { ResetHistoryControl } from "@/components/ui/reset-history-control";
import type { ResetHistoryResult } from "@/game/reset-history";
import { withChunkTimeout } from "@/lib/chunk-timeout";
import { claimUpdateBlock } from "@/lib/update-gate";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { CardFilm } from "@/components/ui/card-film";
import type { CelebrationSpec } from "@/components/ui/celebration-copy";
import { SUBJECT_CARD_MEDIA, SUBJECT_CARD_STILLS } from "@/assets/why-learn/subject-card-media";
import { pickerRows } from "./picker-rows";
import {
  bandProgress,
  clearBandSubjectProgress,
  onSubjectProgressChanged,
  readSubjectProgress,
  type SubjectProgress,
} from "./subject-progress";
import { BandStartOverControl } from "./BandStartOverControl";
import { dashboardBlocks } from "./progress-dashboard";
import { ProgressDashboard } from "./ProgressDashboard";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/ui/site-header";
import { SUBJECTS_HASH, SectionBackLink } from "@/components/ui/section-back-link";
import { alertDialogKeyDown } from "@/components/ui/alert-dialog-keys";
import { SiteFooter } from "@/components/ui/site-footer";
import { Pill } from "@/components/ui/pill";
import { ArrowRight, Atom, BookOpen, Calculator, FlaskConical, Globe2, Users, Zap, type LucideIcon } from "lucide-react";
import { WhyLearnHero } from "./WhyLearnHero";
import { WhyLearnDrift } from "./WhyLearnDrift";
import { WhyLearnWorld } from "./WhyLearnWorld";
import { GkGlobeOverlay } from "./GkGlobeOverlay";
import { MentalMathRiddle } from "./MentalMathRiddle";

/** Entrance cascade for the cards (the approved mock's uneven
 *  stagger on the shared atlas-rise), by row index. */
const RISE_DELAYS_MS = [150, 340, 580, 860, 1180, 1540];

/** Decorative card icons by subject id (aria-hidden; the name is the text). */
const SUBJECT_ICONS: Record<string, LucideIcon> = {
  math: Calculator,
  "mental-math": Zap,
  physics: Atom,
  chemistry: FlaskConical,
  "general-knowledge": Globe2,
  "social-studies": Users,
  journals: BookOpen,
};

/** One line per subject card. EDITABLE PLACEHOLDERS (written for the A+B
 *  blend, 2026-11-13): short, neutral, factual; the owner may reword. */
const SUBJECT_ONE_LINERS: Record<string, string> = {
  math: "Why triangles hold up bridges",
  "mental-math": "Math Olympiad — tricks to do math fast",
  physics: "Why a ball always comes back down",
  chemistry: "Why bread rises and iron rusts",
  "general-knowledge": "Why places are where they are",
  "social-studies": "Why towns grew beside rivers",
  // The ready-state line. The coming-soon line ("New journals are
  // on the way.") lives at the render site, picked by row state —
  // a released card must not promise what it already delivers.
  journals: "Field notes from real places",
};

export default function SubjectPicker({
  group,
  onExit,
  onCelebrate,
  onResetHistory,
  bandChangeRunInProgress,
  onOpenAgeSettings,
}: SubjectProps & {
  /** GameApp's celebration trigger, passed through to the opened case. */
  onCelebrate?: (spec: CelebrationSpec) => void;
  /** GameApp's global "Start over" reset flow: the hero row's pill
   * control runs it (the full history wipe, behind its own
   * confirm dialog). */
  onResetHistory?: () => ResetHistoryResult;
  /** The settings flow's run-in-progress input, passed through to
   * the band control's change write (GameApp passes the same
   * expression it passes AgeProfileSettings): while a run is in
   * progress a band change defers its re-deal to the next
   * boundary. This screen's own mount is reached only with no run
   * and no loop open, so it is false in practice today. */
  bandChangeRunInProgress?: boolean;
  /** Open GameApp's hosted age-profile settings (the grown-up gate →
   * AgePicker flow) — the picker's "For grown-ups" footer entry. */
  onOpenAgeSettings?: (e?: ReactMouseEvent<HTMLElement>) => void;
}) {
  // The band starts from the session's group (or the stored profile)
  // and then follows age-profile change events: a grown-up switching
  // the band in the settings re-deals this list in place.
  const [band, setBand] = useState<AgeGroup>(() => group ?? getAgeGroup());
  // The profile's own status, beside the resolved band: the band
  // alone cannot say "unset" (an unset profile resolves to the
  // full-access band for display), and the page's band ask turns
  // on exactly that distinction.
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>(() => loadProfile().status);
  const [released, setReleased] = useState<SubjectModule[] | null>(null);
  const [listFailed, setListFailed] = useState(false);
  const [opened, setOpened] = useState<{ title: string; config: SubjectCaseConfig } | null>(null);
  const [openFailed, setOpenFailed] = useState<string | null>(null);
  // Per-subject progress (subject-progress.ts): the solved ids
  // recorded per subject. Each card derives its own band's slice
  // from it (bandProgress against the band's item ids), and it
  // follows the store's change bus, so a solve recorded by an
  // opened case (or a Start over confirmed here) shows on return.
  const [subjectProgress, setSubjectProgress] = useState<SubjectProgress>(() => readSubjectProgress());
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  // The "Your progress" dashboard (Slice 4, issue #696): a screen
  // inside this flow, opened from the hero row. It derives from
  // the same band + progress state as the cards, so a band change
  // re-scopes it in place, exactly as it re-scopes the cards.
  const [showDashboard, setShowDashboard] = useState(false);

  // Sub-screen changes reset scroll here, in the one host every
  // Why Learn sub-screen renders through (picker, case, dashboard).
  // The shell router resets scroll on ITS screen changes
  // (use-shell-router.ts), but these swaps never change the shell's
  // screen, so without this the new sub-screen inherits the old
  // one's scroll: the picker is scrolled to reach a card, the case
  // swaps in, and it opened hundreds of pixels down with the
  // sticky header sitting on its opening content (owner report,
  // 2026-12-09; measured 714px at 1280x800). A layout effect, like
  // the shell's own reset, so the new screen's first paint already
  // rests at the top, its banner fully below the header.
  const subScreen = opened ? "case" : showDashboard ? "dashboard" : "picker";
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [subScreen]);

  useEffect(() => onSubjectProgressChanged(() => setSubjectProgress(readSubjectProgress())), []);
  // Mid-game update block: while a case is open, hold the gate claim
  // so an accepted PWA update defers to Save and exit (or the case
  // otherwise closing) instead of reloading the player out of it.
  useEffect(() => {
    if (!opened) return;
    return claimUpdateBlock("subject-case");
  }, [opened]);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  // PT-2 first-visit age prompt: a subject tapped with no band
  // set waits here while the age prompt (below) asks; the pick
  // continues straight into that subject. Null when no prompt
  // is owed.
  const [pendingSubject, setPendingSubject] = useState<SubjectModule | null>(null);
  const agePromptRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let live = true;
    listReleasedSubjects()
      .then((mods) => {
        if (live) setReleased(mods);
      })
      .catch(() => {
        if (live) setListFailed(true);
      });
    return () => {
      live = false;
    };
  }, []);

  // Band changes (the settings flow's change event): re-read the
  // effective band, re-deal the rows, and close any open case back
  // to the list — a case is dealt for one band and is never swapped
  // mid-play.
  useEffect(
    () =>
      onAgeProfileChanged(() => {
        setBand(getAgeGroup());
        setProfileStatus(loadProfile().status);
        setOpened(null);
      }),
    [],
  );

  // Arrival focus, the LoopScreen pattern: land focus on the heading so
  // it is never stranded on the Home card that opened the picker.
  useEffect(() => {
    if (opened || showDashboard) return;
    const el = headingRef.current;
    if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
  }, [opened, showDashboard]);

  // The spotlight (Living Atlas): one ready card at a time on a 4 s
  // clock. Pure decoration — no focus, no state a kid can lose — and
  // off under reduced motion. General knowledge's turn is counted
  // so its overlay can draw the route and re-drop the pin.
  const reducedMotion = usePrefersReducedMotion();
  const [spotIndex, setSpotIndex] = useState(-1);
  const [gkSpotTurns, setGkSpotTurns] = useState(0);

  useEffect(() => {
    if (reducedMotion || !released || opened) return;
    const current = pickerRows(released, band);
    const readyIdx = current
      .map((row, i) => (row.state === "ready" ? i : -1))
      .filter((i) => i >= 0);
    if (readyIdx.length === 0) return;
    let tick = 0;
    const id = setInterval(() => {
      const idx = readyIdx[tick % readyIdx.length];
      tick += 1;
      setSpotIndex(idx);
      if (current[idx]?.id === "general-knowledge") setGkSpotTurns((turns) => turns + 1);
    }, 4000);
    return () => clearInterval(id);
  }, [reducedMotion, released, band, opened]);

  const loadAndOpen = (mod: SubjectModule) => {
    setOpenFailed(null);
    withChunkTimeout(mod.load(), `${mod.title} puzzle screen`)
      .then((loaded) => {
        setOpened({ title: mod.title, config: loaded.default });
      })
      .catch(() => {
        setOpenFailed(mod.title);
      });
  };

  // The age prompt's continuation (PT-2): once a band is picked
  // (the profile status flips off unset through the change-event
  // subscription above), the pending subject opens at the picked
  // band. Cancelling the prompt clears the pending subject and
  // writes nothing.
  useEffect(() => {
    if (!pendingSubject || profileStatus === "unset") return;
    const mod = pendingSubject;
    setPendingSubject(null);
    loadAndOpen(mod);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSubject, profileStatus]);

  // Age prompt focus + Escape, the end-game dialog mechanics:
  // focus moves into the prompt when it opens; Escape cancels
  // with no write.
  useEffect(() => {
    if (!pendingSubject) return;
    agePromptRef.current?.focus({ preventScroll: true });
    const onDocumentKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingSubject(null);
    };
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
  }, [pendingSubject]);

  if (opened) {
    return (
      <SubjectCase
        {...opened.config}
        group={band}
        tier="full"
        onExit={onExit}
        onCelebrate={onCelebrate}
        onSaveAndExit={() => setOpened(null)}
      />
    );
  }

  const openSubject = (mod: SubjectModule) => {
    // Ask-first, contained on this page (see the header note):
    // with no band set a case never starts under the store's
    // silently defaulted band. PT-2: the tap opens the age
    // prompt right where the child stands — the old scroll to
    // the hero pills could land off-screen on a phone, so the
    // tap looked dead — and the pick continues straight into
    // the tapped subject (the continuation effect above). The
    // status is read at tap time, never from state that could
    // be a render behind.
    if (loadProfile().status === "unset") {
      setPendingSubject(mod);
      return;
    }
    loadAndOpen(mod);
  };

  const rows = released ? pickerRows(released, band) : [];

  if (showDashboard) {
    return (
      <section
        className="mode-screen mx-auto flex min-h-dvh w-full max-w-(--page-wide) flex-col px-5 pt-2 pb-8 why-learn-screen subject-picker-screen"
        data-testid="subject-picker"
        data-band={band}
      >
        <SiteHeader onHome={onExit} status={null} mute={null} />
        <ProgressDashboard
          band={band}
          blocks={dashboardBlocks(rows, subjectProgress, band)}
          onBack={() => setShowDashboard(false)}
          onResume={(mod) => {
            setShowDashboard(false);
            openSubject(mod);
          }}
          onStartOver={(block) => {
            clearBandSubjectProgress(block.id, block.bandItemIds);
            setSubjectProgress(readSubjectProgress());
          }}
        />
        <SiteFooter lead={<Pill>Ages {band}</Pill>} onGrownUps={onOpenAgeSettings} />
      </section>
    );
  }

  return (
    <section
      className="mode-screen mx-auto flex min-h-dvh w-full max-w-(--page-wide) flex-col px-5 pt-2 pb-8 why-learn-screen subject-picker-screen"
      data-testid="subject-picker"
      data-band={band}
    >
      {/* The shared shell (PR 3 Step 3.3): SiteHeader carries the one
          Home control — the legacy ScreenShell's BrandHomeButton
          lockup goes — plus the labelled way back beside it
          (PT-2: the picker is the Why Do We Learn This? section,
          so its back link names All subjects and carries the
          section hash, never a second Home control). No other
          control rides this header (Slice 3: the GeoDetective
          resume offer is gone from subjects screens, Q3). The
          hero card is this screen's own content: the film and
          its titles band keep the classes the picker hero rules in
          styles.css key on (.screen-hero / .screen-hero-band).
          The page's top padding is 8px, not the old frame's 32px:
          the shell header's row carries its own vertical padding
          and is ~24px taller than the old home bar — the page
          gives that height back here so the page keeps its
          measured places. */}
      <SiteHeader
        onHome={onExit}
        back={<SectionBackLink label="All subjects" hash={SUBJECTS_HASH} testId="picker-back-to-subjects" />}
        status={null}
        mute={null}
      />
      {/* D1 hero (owner-approved, 2026-11-18): the world band is
          its own section in normal flow, directly under the
          header — the picker-scoped rules in styles.css seat it
          in its own layout space, so it can never overlap the
          hero card below it. The card's own mt-4 is the gap. */}
      <WhyLearnWorld />
      <div className="screen-hero mode-card mt-4 overflow-hidden">
        <WhyLearnHero />
        <div className="screen-hero-band px-5 pt-1 pb-5">
          <p className="name-eyebrow mt-4">Puzzles · Why it matters</p>
          <h1 ref={headingRef} tabIndex={-1} className="mode-title text-3xl text-fg mt-1">
            Why Do We Learn This?
          </h1>
          <p className="mt-2 text-fg">
            {profileStatus === "unset" ? "Pick a subject" : `Pick a subject · Ages ${band}`}
          </p>
          {/* The band ask, contained on this page (see the header
              note): AgeBandControl lives here in the title block,
              under the sub line — the three band pills while no
              band is set, one selected-band pill once one is. It
              owns the profile reads and writes; this page only
              hosts it, beside the band the sub line names. The
              game's global Start over sits beside it in the same
              row, styled as a pill (Slice 3, D6): the full history
              wipe behind its own confirm dialog, relocated here
              from the block above the footer — one control, one
              place. */}
          <div className="mt-3 flex flex-wrap items-start gap-3">
            {/* One band control at a time: while the PT-2 age
                prompt is open it hosts the control, so the hero
                copy stands down (no duplicate pills behind the
                dialog). */}
            {pendingSubject ? null : (
              <AgeBandControl runInProgress={bandChangeRunInProgress} />
            )}
            {onResetHistory ? <ResetHistoryControl pill onReset={onResetHistory} /> : null}
            {/* The dashboard's entry (Slice 4): a pill in the same
                hero row, beside the age-picker cluster, where the
                approved mock puts it. It opens the "Your
                progress" screen inside this flow. */}
            <Button
              variant="secondary"
              className="min-h-11 rounded-full"
              data-testid="your-progress-open"
              onClick={() => setShowDashboard(true)}
            >
              Your progress
            </Button>
          </div>
        </div>
      </div>
      <WhyLearnDrift />
      {/* The band control lives in the title block above — there
          is deliberately no second control below the hero. One
          control, one place. */}
      {released === null && !listFailed ? (
        <p className="mt-6 text-fg">Loading subjects…</p>
      ) : null}
      {listFailed ? (
        <p className="mt-6 text-fg">
          Subjects could not load just now. Head back to Home and try again in a moment.
        </p>
      ) : null}
      {/* Subject cards (Living Atlas anatomy, the home card's): one
          button per card; its text is its name (no heading inside the
          button). The picture slot, icon and arrow are aria-hidden
          decoration, never glyphs. Columns (landscape layout,
          feat/why-learn-landscape-layout): 1 under 360px (two
          134px cards break "General knowledge" mid-word), 2 on
          phones, 2 at 681–1080px, 4 from 1081px — the cards shrink and stack
          four in a row on desktop, and the fill rule in styles.css
          stretches the grid into the page's leftover height. */}
      <ul className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3 min-[360px]:grid-cols-2 min-[1081px]:grid-cols-4 min-[681px]:gap-4" data-testid="subject-cards">
        {rows.map((row, i) => {
          const Icon = SUBJECT_ICONS[row.id] ?? BookOpen;
          const ready = row.state === "ready" && row.module;
          const media = SUBJECT_CARD_MEDIA[row.id];
          const stillUrl = SUBJECT_CARD_STILLS[row.id];
          const riseDelay = `${RISE_DELAYS_MS[i] ?? 1500}ms`;
          // This band's slice of the subject's progress (Slice 3):
          // the band's item ids come from the released module's
          // units for this band — the same list pickerRows counts
          // for the card's case chip — and bandProgress derives
          // the solved count and the Resume case from them.
          const bandItemIds = row.module
            ? row.module.units.filter((unit) => unit.group === band).map((unit) => unit.id)
            : [];
          const progress = bandProgress(bandItemIds, subjectProgress[row.id] ?? []);
          const hasBandProgress = progress.solvedCount > 0;
          return (
            <li
              key={row.id}
              className={`why-learn-card home-rise flex w-full flex-col text-fg${ready ? "" : " is-soon"}${spotIndex === i ? " is-spot" : ""}`}
              style={{ "--rise-delay": riseDelay } as CSSProperties}
            >
              <button
                type="button"
                className="flex w-full flex-1 flex-col p-4 text-left text-fg"
                data-testid={`subject-row-${row.id}`}
                disabled={!ready}
                aria-disabled={ready ? undefined : "true"}
                onClick={ready ? () => openSubject(row.module!) : undefined}
              >
                <span className="wl-card-pic" aria-hidden="true">
                  {row.id === "general-knowledge" ? (
                    <>
                      <img className="wl-card-still" src={stillUrl} alt="" />
                      <GkGlobeOverlay spotTurns={gkSpotTurns} />
                    </>
                  ) : media ? (
                    <CardFilm className="wl-card-film" media={media} testId={`subject-film-${row.id}`} />
                  ) : stillUrl ? (
                    <img className="wl-card-still" src={stillUrl} alt="" />
                  ) : null}
                </span>
                <span className="wl-card-kickrow">
                  <span className="why-learn-badge" aria-hidden="true">
                    <Icon className="size-5" />
                  </span>
                  {/* Decorative beside the badge (the eyebrow above
                      already says "Puzzles"): aria-hidden so each
                      card's accessible name still starts with the
                      subject's own name, as it did before. */}
                  <span className="wl-card-kicker" aria-hidden="true">
                    {row.id === "journals" && ready ? "Latest journal entry" : `Puzzles · ${row.title}`}
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col [overflow-wrap:anywhere]">
                  <span className="wl-card-titlerow">
                    <span className="mode-title leading-tight">{row.title}</span>
                    <span
                      className="why-learn-chip wl-chip-stamp"
                      style={{ "--rise-delay": riseDelay } as CSSProperties}
                    >
                      {ready ? `${row.caseCount} ${row.caseCount === 1 ? "puzzle" : "puzzles"}` : "Coming soon"}
                    </span>
                  </span>
                  <span className="mt-1 text-sm text-muted">
                    {row.id === "journals" && !ready
                      ? "New journals are on the way."
                      : SUBJECT_ONE_LINERS[row.id] ?? ""}
                  </span>
                  {ready && hasBandProgress ? (
                    <span className="mt-1 text-sm text-fg" data-testid={`subject-progress-${row.id}`}>
                      {`${progress.solvedCount} of ${progress.total} solved`}
                    </span>
                  ) : null}
                  <span className="why-learn-go mt-auto pt-2.5">
                    {ready ? (
                      hasBandProgress ? (
                        <>
                          {`Resume · Puzzle ${progress.resumeCase}`}
                          <span className="wl-resume-of">{` of ${progress.total}`}</span>
                          <ArrowRight className="size-3.5" aria-hidden="true" focusable="false" />
                        </>
                      ) : (
                        <>
                          Open puzzle
                          <ArrowRight className="size-3.5" aria-hidden="true" focusable="false" />
                        </>
                      )
                    ) : (
                      "Coming soon"
                    )}
                  </span>
                </span>
              </button>
              {/* The Mental Math card's riddle line (owner,
                  2026-12-10): a sibling of the open button like
                  Start over below, so the joke reads — and its
                  tap-to-hear works — while the card is still a
                  disabled "Coming soon" row, and after the flip. */}
              {row.id === "mental-math" ? <MentalMathRiddle /> : null}
              {/* Per-stream Start over (Slice 3): a sibling of the
                  card's open button, never nested inside it, in an
                  in-flow action row at the card's foot — the old
                  overlay Reset pill is removed. It renders only
                  while this band has progress to clear (an
                  untouched card shows no dead controls), asks for
                  confirmation first, and on confirm clears ONLY
                  this band's progress for this subject. The
                  outcome is announced through the status line
                  below the grid. */}
              {ready && hasBandProgress ? (
                <div className="px-4 pb-4">
                  <BandStartOverControl
                    subjectTitle={row.title}
                    band={band}
                    openerTestId={`subject-start-over-${row.id}`}
                    onConfirm={() => {
                      clearBandSubjectProgress(row.id, bandItemIds);
                      setSubjectProgress(readSubjectProgress());
                      setResetNotice(`${row.title} started over for Ages ${band}`);
                    }}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {openFailed ? (
        <p className="mt-3 text-sm text-fg" role="status">
          {openFailed} could not load just now. Try again in a moment.
        </p>
      ) : null}
      {resetNotice ? (
        <p className="mt-3 text-sm text-fg" role="status">
          {resetNotice}
        </p>
      ) : null}
      {/* PT-2 first-visit age prompt: a subject tapped with no
          band set asks right here, in a dialog the child cannot
          miss, instead of scrolling to the hero pills. The
          band control inside writes through the store's own
          unset path (AgeBandControl owns the write); the pick
          continues into the tapped subject (the continuation
          effect above). Cancel and Escape write nothing. */}
      {pendingSubject && profileStatus === "unset" ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="age-prompt-title"
            data-testid="age-prompt"
            tabIndex={-1}
            ref={agePromptRef}
            className="mode-card w-full max-w-md p-5"
            onKeyDown={(e) =>
              alertDialogKeyDown(e, agePromptRef.current, document.activeElement, () =>
                setPendingSubject(null),
              )
            }
          >
            <h2 id="age-prompt-title" className="text-2xl text-fg">
              Pick your age first
            </h2>
            <p className="mt-2 text-fg">
              Then {pendingSubject.title} starts right away.
            </p>
            <div className="mt-4">
              <AgeBandControl runInProgress={bandChangeRunInProgress} />
            </div>
            <Button
              variant="ghost"
              data-testid="age-prompt-cancel"
              className="mt-3 min-h-[44px]"
              onClick={() => setPendingSubject(null)}
            >
              Not now
            </Button>
          </div>
        </div>
      ) : null}
      {/* Age-profile footer entry — the shared SiteFooter (PR 3
          Step 3.3) carrying the same grown-ups link (same label,
          aria-label and test id, from the shell component): the
          gate → AgePicker flow is hosted by GameApp, so the band
          can be changed without leaving the picker. The footer
          renders unconditionally (footer standardization,
          2026-11-18 — the registry's one footer exception closes):
          its tailored lead is the current band's pill, which
          follows the band state, and Grandpa's band rides under
          the links like on every other page. */}
      <SiteFooter lead={<Pill>Ages {band}</Pill>} onGrownUps={onOpenAgeSettings} />
    </section>
  );
}
