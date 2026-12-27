/**
 * Generic subject case flow, shared by every subject (extracted from
 * the math case, scale-play wave 1, with no visual change).
 *
 * Flow, per the plan's table (§3): the problem is read through the
 * existing ClueCard (the item's why, numbers kept to the question),
 * the shared AnswerCard asks one question, and the result mirrors
 * LoopReveal's visual language with the item's useElsewhere
 * composed into a real sentence (used-in-line.ts, item 15).
 * LoopReveal itself takes a geographic
 * LoopPuzzleState + LoopClueFile, so it is not reused as a component —
 * fabricating a puzzle for it would invent scores, which its own
 * comment forbids.
 *
 * DetectiveHost and the detective machine are unchanged and not mounted
 * here. The pair itself mounts here exactly once, through
 * SubjectDetectiveHost (below the header): the host self-gates on
 * detectivePair, so flag-off this case is text only, exactly as
 * before; flag-on, the pair speaks its fixed manifest clips for the
 * case's own flow signals. The host receives ONLY the answer-blind
 * prop whitelist (subject-host-props.ts) — solved / wrongPick /
 * finished booleans from this flow's state, never an item, an answer
 * or a pick's value. The win fires GameApp's existing celebration
 * through onCelebrate, on the same first-win guard LoopScreen uses.
 *
 * Each subject's own case-config.tsx default-exports the config this
 * screen is built from — its title, its test-id prefix, its band items
 * and its answer lookup (TD-04 PR B: the picker builds the screen from
 * the config; there is no per-subject wrapper component).
 *
 * Living Atlas (feat/why-learn-living-atlas): the case screens carry
 * the picker's world — both shells take the why-learn-screen scope
 * (the montage wash and the light atlas tokens) plus
 * subject-case-screen, whose rules in styles.css restyle the clue
 * card, the answer card and the result band into the atlas card
 * anatomy. Presentation only: items, answers, phases and flow are
 * exactly as before.
 *
 * Game chrome (Slice 3, issue #695, owner rulings D5/Q3/Q4):
 * the header carries two subjects controls — "Save and exit"
 * (leave the case for the picker, keeping everything recorded;
 * the narrower subjects exit, replacing "End game", which ended
 * the whole game session and no longer renders on subjects case
 * screens) and "Start over" (a confirm first, then this band's
 * progress for this subject is cleared and the case re-deals
 * from Case 1 without leaving the case). This supersedes the
 * earlier item-6 removal of the case's Start over and the
 * 2026-11-14 amendment that put the GeoDetective "Resume your
 * case" offer in this header: that offer no longer renders on
 * any subjects screen (a control acts only on its own domain);
 * the detective flow keeps its own.
 *
 * Clue scenes (feat/clue-scene-pilot): a subject may pass a `scene`
 * hook that renders a short live-drawn film above the clue card.
 * The hook is answer-blind — it receives the item, the phase from
 * this flow's state, the reduced-motion flag and the band, never
 * the answer — and the text clue stays below the film as the
 * readable fallback. Math is the pilot; other subjects pass none.
 *
 * Act 3 (the narrated summary): a subject may also pass a
 * `resultExtra` hook, rendered ONLY inside the solved result
 * section — the one place post-solve content may live. Math uses
 * it for the summary's full script as standing text. Because the
 * section itself renders only when the case is done, nothing the
 * hook returns can be reached before the pick.
 *
 * L1 lose path (feat/fair-share-lose-path, generalised by
 * feat/lose-path-all-items, widened by the owner's decision of
 * 2026-11-19): a subject may also pass a `loseReveal` hook —
 * passing the hook at all is the subject's opt-in, and on the
 * entry question EVERY item then counts distinct wrong answers
 * and reveals at the SECOND one: a supportive line, an
 * answer-first line, then the same act-3 performance the win
 * path plays (the scene in its solved phase, the summary's
 * standing text via `resultExtra`) where the item has a
 * summary — the hook's return value names which items those
 * are, and the summary rendering and narration already
 * self-gate on the description carrying one, so an item with
 * no summary reveals with the supportive and answer lines
 * alone. The pacing is the owner's decision of 2026-11-19: the
 * first wrong answer keeps today's "Not quite" feedback and
 * live picks, so the player gets another go before the answer
 * is given away; the counting rule lives in lose-reveal.ts.
 * The supportive line is voiced first, through the shared
 * voice channel, and the scene's solved performance waits
 * until that clip ends (or is skipped) — see playSupportLine.
 * The reveal is not a solve: the phase never reaches "done", no
 * celebration fires, and the detective host still sees a wrong
 * pick. It fires only after a pick, so answer-blindness before
 * the choice is unchanged.
 *
 * Progress-aware dealing (fix/subjects-progress-resume): on
 * mount the case reads the progress store (subject-progress.ts)
 * and deals the first unsolved item for this subject at the
 * current band, so re-entering a subject resumes where the
 * player left off instead of re-dealing a solved case. "Next
 * case" advances to the next unsolved item from a fresh store
 * read, wrapping to a full replay only once the whole band is
 * solved. Recording is unchanged: a correct main-phase answer
 * records the solve (see onCorrect).
 */
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import type { AgeGroup, SubjectCaseConfig, SubjectProps, UnitItem } from "../kit/types.ts";
import { getAgeGroup } from "@/game/age-profile";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { ClueCard } from "@/components/ui/clue-card";
import {
  celebrationSpec,
  hasCelebratedFirstWin,
  markFirstWinCelebrated,
  type CelebrationSpec,
} from "@/components/ui/celebration-copy";
import { AnswerCard } from "./AnswerCard";
import { Certificate, ReadMoreCard } from "./CourseworkExtras";
import { usedInLine } from "./used-in-line";
import { buildSubjectDetectiveHostProps } from "./subject-host-props";
import { EndOfFlowHome } from "@/components/ui/end-of-flow-home";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/ui/site-header";
import { SectionBackLink } from "@/components/ui/section-back-link";
import { SetEndScreen } from "@/components/ui/set-end-screen";
import { SiteFooter } from "@/components/ui/site-footer";
import { ReadAloudPrefSettings } from "@/components/ui/ReadAloudPrefSettings";
import { advanceCasePhase, type AnswerFor, type CasePhase } from "../kit/answer";
import { recordDistinctWrong, typedWrongKey } from "./lose-reveal";
import {
  clearBandSubjectProgress,
  firstUnsolvedIndex,
  readSubjectProgress,
  recordUnitComplete,
} from "./subject-progress";
import { isBandComplete, nextCaseOutcome } from "./next-case";
import { BandStartOverControl } from "./BandStartOverControl";
import { claimVoice, type VoiceClaim } from "@/game/audio/voice-channel";
import { createVoice } from "../../platform/audio/browser-voice.ts";
import type { VoiceHandle } from "../../platform/audio/voice.ts";
import { isSoundEnabled } from "@/game/audio/sfx";
import { isEnabled, loadFlags } from "@/lib/flags";
import { soundAudible } from "@/game/audio/play-guards";

/** The supportive line shown — and voiced — ahead of the answer
 * on every lose reveal (owner decision, 2026-11-19; the wording
 * is new copy awaiting the owner's approval). One fixed line for
 * every subject and item, so a child who did not solve the case
 * hears the same kind words before the explanation. */
export const LOSE_SUPPORT_LINE = "Good try, this one was tricky. Let's look at how it works.";

/** The supportive line's clip URL (public/audio/subjects/, where
 * the subject summary clips live — the summaryClipUrl pattern in
 * ClueScene.tsx). */
function loseSupportClipUrl(): string {
  const base = import.meta.env.BASE_URL ?? "/";
  const withSlash = base.endsWith("/") ? base : `${base}/`;
  return `${withSlash}audio/subjects/lose-support.mp3`;
}

// Holmes & Watson in the subject case: lazy, like the other pair
// hosts, so the pair's chunk is fetched only when a subject case
// actually mounts. The host self-gates on detectivePair.
const SubjectDetectiveHost = lazy(() => import("./SubjectDetectiveHost"));

export function SubjectCase({
  title,
  subjectId,
  itemsForGroup,
  answerFor,
  lead,
  lessonGate,
  hasMoreToEarn,
  scene,
  resultExtra: resultExtraHook,
  loseReveal,
  stage,
  certificate,
  readMore,
  group,
  onExit,
  onCelebrate,
  onSaveAndExit,
}: SubjectCaseConfig &
  SubjectProps & {
    /** GameApp's celebration trigger (the same one LoopScreen receives). */
    onCelebrate?: (spec: CelebrationSpec) => void;
    /** Save and exit (Slice 3): leave the case for the picker,
     * keeping everything recorded. The picker supplies it (it owns
     * the opened-case state); absent it, no exit control renders —
     * never a dead button. */
    onSaveAndExit?: () => void;
  }) {
  const reduced = usePrefersReducedMotion();
  // The registry passes the session's group; fall back to the stored
  // profile read so a direct mount still deals the right band.
  const band = group ?? getAgeGroup();
  const items = itemsForGroup(band);
  const [index, setIndex] = useState(() =>
    firstUnsolvedIndex(
      items.map((entry) => entry.id),
      readSubjectProgress()[subjectId] ?? [],
    ),
  );
  const [picked, setPicked] = useState<string | null>(null);
  // Dark payload gate: mount the pair host only when detectivePair
  // is on, so its lazy chunk is never fetched while dark.
  const [pairOn, setPairOn] = useState(false);
  useEffect(() => {
    let active = true;
    loadFlags().then(() => { if (active) setPairOn(isEnabled("detectivePair")); });
    return () => { active = false; };
  }, []);
  // L1 lose path: true once the second distinct wrong answer on
  // the entry question has revealed the answer for the current
  // case — on every item, with the item's solved summary as the
  // explanation where one exists. Reset with the case
  // (nextCase); a correct pick never sets it.
  const [loseRevealed, setLoseRevealed] = useState(false);
  // A drag stage's reveal names the CURRENT round's answer (the
  // stage counts wrongs per round and hands the answer over with
  // the revealing landing — kit/types `stage`). Null on the pick
  // path, where the reveal names the item record's answer.
  const [stageRevealAnswer, setStageRevealAnswer] = useState<string | null>(null);
  // The supportive line's beat: false while its clip is playing
  // (or waiting to start), true once it has ended or been
  // skipped (sound off, claim denied, clip error, or the ~4s
  // cap). Only the scene's phase waits on this — the reveal
  // section itself renders the moment loseRevealed is set.
  const [supportHeard, setSupportHeard] = useState(false);
  const supportVoiceRef = useRef<VoiceHandle | null>(null);
  const supportClaimRef = useRef<VoiceClaim | null>(null);
  const supportTimerRef = useRef<number | null>(null);
  const supportGenRef = useRef(0);
  // The distinct wrong answers given on the current case's entry
  // question, keyed as lose-reveal.ts defines (a pick by its
  // choice string, a typed answer by its parsed value, every
  // unparseable typed answer under one shared key). The reveal
  // fires when this set reaches LOSE_REVEAL_AFTER_WRONG.
  const wrongKeysRef = useRef<Set<string>>(new Set());
  // Wrong landings on a drag stage, counted for the resultExtra
  // outcome: a stage solve after a wrong landing is not first-try.
  const stageWrongRef = useRef(0);
  // "main" asks the entry; "followUp" asks its follow-up; "done"
  // shows the result with both answers.
  const [phase, setPhase] = useState<CasePhase>("main");
  const solved = phase === "done";
  // PT-2 end screen: true once the set's last puzzle is solved
  // and the child moves on — the shared end screen replaces the
  // case instead of wrapping back to puzzle 1. A band already
  // complete at deal time is a replay, never an ending: solving
  // a replayed puzzle advances the replay as before.
  const [showEnd, setShowEnd] = useState(false);
  const [replay, setReplay] = useState(() => {
    const solvedIds = readSubjectProgress()[subjectId] ?? [];
    return items.length > 0 && items.every((entry) => solvedIds.includes(entry.id));
  });
  // The scene's phase: the lose reveal performs the same solved
  // beat as a win — the case itself is not done, so nothing else
  // in this flow keys off this; it feeds the scene hook only.
  const scenePhase: "setup" | "solved" =
    solved || (loseRevealed && supportHeard) ? "solved" : "setup";
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const loseRevealRef = useRef<HTMLElement | null>(null);

  // ── The supportive line's voice ─────────────────────────────
  // The reveal fires: the supportive clip plays FIRST, through
  // the shared voice channel (the ClueScene contract — one
  // voice at a time, an automatic claim that is denied proceeds
  // silently), and only when it ends does supportHeard flip and
  // the scene start its act-3 solved performance. Sound off, a
  // denied claim, a clip error, or the ~4s cap all flip it at
  // once, so the scene never waits on a voice that is not coming.
  const clearSupportPlayback = () => {
    if (supportTimerRef.current !== null) {
      window.clearTimeout(supportTimerRef.current);
      supportTimerRef.current = null;
    }
    if (supportVoiceRef.current) {
      supportVoiceRef.current.stop();
      supportVoiceRef.current = null;
    }
    supportClaimRef.current?.release();
    supportClaimRef.current = null;
  };

  const stopSupportPlayback = () => {
    supportGenRef.current += 1;
    clearSupportPlayback();
  };

  const playSupportLine = () => {
    stopSupportPlayback();
    const gen = supportGenRef.current;
    if (!isSoundEnabled() || !soundAudible()) {
      setSupportHeard(true);
      return;
    }
    let finished = false;
    const finish = () => {
      if (finished || supportGenRef.current !== gen) return;
      finished = true;
      clearSupportPlayback();
      setSupportHeard(true);
    };
    const claim = claimVoice("lose-support", finish, { userInitiated: false });
    if (!claim) {
      setSupportHeard(true);
      return;
    }
    supportClaimRef.current = claim;
    const voice = createVoice(loseSupportClipUrl(), {
      owner: "lose-support",
      userInitiated: false,
      claim,
      onEnded: finish,
      onError: finish,
    });
    if (!voice) {
      claim.release();
      supportClaimRef.current = null;
      setSupportHeard(true);
      return;
    }
    supportVoiceRef.current = voice;
    supportTimerRef.current = window.setTimeout(finish, 4000);
    voice.play();
  };

  // Leaving the case silences the supportive line and frees the
  // channel (the ClueScene unmount rule).
  useEffect(
    () => () => {
      supportGenRef.current += 1;
      clearSupportPlayback();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Arrival focus, the LoopScreen pattern: land focus on the heading so
  // it is never stranded on the Home card that opened the case.
  useEffect(() => {
    const el = headingRef.current;
    if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
  }, []);

  // The lose reveal replaces the answer card, so the choice that had
  // focus is gone. Land on the panel without scrolling. The answer is
  // spoken once by the sr-only status below — the visible lines are
  // not a live region, so they do not announce a second time.
  useEffect(() => {
    if (!loseRevealed) return;
    const el = loseRevealRef.current;
    if (el && typeof el.focus === "function") el.focus({ preventScroll: true });
  }, [loseRevealed]);

  const item = items[index] ?? null;
  // Teach-first gate: the question stays hidden until the gate
  // reports this item's lesson complete (kit/types lessonGate).
  const [gateOpenFor, setGateOpenFor] = useState<string | null>(null);
  const gated = Boolean(lessonGate && item && gateOpenFor !== item.id);
  const answer = item ? answerFor(item.id) : null;
  // PT-2: the whole band solved (this solve finished the set,
  // unless the set was already complete at deal time — replay).
  // Read from the store at render, the same source nextCase
  // decides from, so the Next affordance and the end screen
  // can never disagree.
  const bandComplete = isBandComplete(
    items.map((entry) => entry.id),
    readSubjectProgress()[subjectId] ?? [],
  );
  const setFinished = bandComplete && !replay;

  // In-case Start over (Slice 3, D5): the confirm has already
  // happened in BandStartOverControl — clear ONLY this band's
  // progress for this subject (the same helper the picker card
  // uses), then re-deal from the first unsolved case of the
  // cleared band (Case 1) and reset the case's own state, all
  // without leaving the case.
  const startOver = () => {
    stopSupportPlayback();
    clearBandSubjectProgress(
      subjectId,
      items.map((entry) => entry.id),
    );
    setIndex(
      firstUnsolvedIndex(
        items.map((entry) => entry.id),
        readSubjectProgress()[subjectId] ?? [],
      ),
    );
    setPicked(null);
    setLoseRevealed(false);
    setStageRevealAnswer(null);
    setSupportHeard(false);
    setShowEnd(false);
    setReplay(false);
    wrongKeysRef.current.clear();
    stageWrongRef.current = 0;
    setPhase("main");
  };

  // End-screen Play again (PT-2): replay the finished band from
  // Case 1 WITHOUT clearing saved progress. Clearing stays behind
  // the Start over confirm above; a replay solve advances the
  // replay instead of showing the end screen again.
  const playAgain = () => {
    stopSupportPlayback();
    setIndex(0);
    setPicked(null);
    setLoseRevealed(false);
    setStageRevealAnswer(null);
    setSupportHeard(false);
    setShowEnd(false);
    setReplay(true);
    wrongKeysRef.current.clear();
    stageWrongRef.current = 0;
    setPhase("main");
  };

  // The header controls for the shell's bar (Slice 3, plus the
  // spec-canvas ruling 2026-12-09): three controls. "← All
  // subjects" rides SiteHeader's back slot — the labelled way back
  // to the subject cards, on the same handler as "Save and exit":
  // the picker, with everything recorded. It is wayfinding, not a
  // second exit word; keeping both labels for one action is the
  // owner's recorded exception (canvas conflict F2). "Save and
  // exit" — the subjects exit word — and the band-scoped "Start
  // over" ride together in SiteHeader's exit slot. No End game
  // here (it ends the whole session, not this stream) and no
  // GeoDetective resume (Q3: a control acts only on its own
  // domain).
  const saveAndExitButton = onSaveAndExit ? (
    <Button
      variant="secondary"
      data-testid="save-and-exit-button"
      className="min-h-[44px]"
      onClick={onSaveAndExit}
    >
      Save and exit
    </Button>
  ) : null;
  const backControl = onSaveAndExit ? (
    <SectionBackLink label="All subjects" testId="case-back-to-subjects" onClick={onSaveAndExit} />
  ) : undefined;
  const headerControls =
    saveAndExitButton || items.length > 0 ? (
      <>
        {saveAndExitButton}
        {items.length > 0 ? (
          <BandStartOverControl
            subjectTitle={title}
            band={band}
            openerTestId="case-start-over"
            onConfirm={startOver}
          />
        ) : null}
      </>
    ) : undefined;

  if (!item || !answer) {
    return (
      <section className="mode-screen mx-auto flex min-h-dvh w-full max-w-(--page-narrow) flex-col px-5 pt-2 pb-8 why-learn-screen subject-case-screen">
        {/* nav null: slim mid-puzzle chrome */}
        <SiteHeader onHome={onExit} nav={null} back={backControl} status={null} mute={null} endGame={headerControls} />
        <h1 ref={headingRef} tabIndex={-1} className="mode-title mt-4 text-3xl text-fg">
          {`${title} puzzle`}
        </h1>
        <p className="mt-4 text-fg">
          No {title.toLowerCase()} puzzle is ready for this age band yet.
        </p>
        {/* The shared footer (footer standardization, 2026-11-18),
            here in its Stories-lead form, as on the case screen. */}
        <SiteFooter lead={<ReadAloudPrefSettings />} />
      </section>
    );
  }

  // The entry currently being asked: the follow-up once the main
  // answer is correct, otherwise the entry itself.
  const active = phase === "followUp" && answer.followUp ? answer.followUp : answer;

  // Shared correct-answer path for picks and typed numbers: advance
  // the phase, and celebrate once, on the first correct answer.
  const onCorrect = () => {
    setPhase((p) => advanceCasePhase(answer, p, true));
    setPicked(null);
    // Per-subject progress (subject-progress.ts): a correct pick
    // in the main phase solves the unit, so record it under this
    // case's registry subject id — never a test id, so renaming a
    // test id can't orphan a player's saved progress.
    // The store's set semantics make a repeat record a no-op.
    if (phase === "main") recordUnitComplete(subjectId, item.id);
    if (phase === "main" && onCelebrate && !hasCelebratedFirstWin()) {
      markFirstWinCelebrated();
      onCelebrate({ ...celebrationSpec("mystery-solved", "first-puzzle-win"), label: "Puzzle solved" });
    }
  };

  // A drag stage solves the whole puzzle itself — every round,
  // including the one the record carries as its follow-up — so its
  // correct landing completes the item outright: no follow-up
  // question follows a stage. Progress and celebration are the
  // shell's, exactly as on the pick path.
  const onStageCorrect = () => {
    setPhase("done");
    setPicked(null);
    recordUnitComplete(subjectId, item.id);
    if (onCelebrate && !hasCelebratedFirstWin()) {
      markFirstWinCelebrated();
      onCelebrate({ ...celebrationSpec("mystery-solved", "first-puzzle-win"), label: "Puzzle solved" });
    }
  };

  // Shared wrong-answer path for picks and typed numbers: the
  // pick stands as feedback, and on the entry question of a
  // subject that passes a `loseReveal` hook the SECOND distinct
  // wrong answer also reveals — on EVERY item, whether or not
  // the item has a summary (the summary explains where one
  // exists; the L1 lose path, paced per the owner's 2026-11-19
  // decisions — see lose-reveal.ts). The hook's return value no
  // longer gates the counting; passing the hook at all is the
  // opt-in. `key` names the answer for distinctness: a pick keys
  // by its choice string, a typed answer by its parsed value (or
  // the shared unparseable key). The reveal is gated on the
  // entry question only — a follow-up's wrong answer never
  // counts and never reveals. When the reveal fires, the
  // supportive line is voiced first (playSupportLine) and the
  // scene's solved performance waits for it.
  const onWrong = (value: string, key: string) => {
    setPicked(value);
    if (phase === "main" && loseReveal) {
      if (recordDistinctWrong(wrongKeysRef.current, key)) {
        setLoseRevealed(true);
        playSupportLine();
      }
    }
  };

  const pick = (choice: string) => {
    if (solved || loseRevealed) return;
    if (choice === active.correct) {
      onCorrect();
    } else {
      onWrong(choice, choice);
    }
  };

  const checkNumber = (value: number | null, raw: string) => {
    if (solved || loseRevealed) return;
    // A number entry carries its value; an unparseable typed answer
    // is wrong the same way a wrong pick is.
    if (value === null || active.value === undefined || value !== active.value) {
      onWrong(raw, typedWrongKey(value));
    } else {
      onCorrect();
    }
  };

  // The drag stage's wrong landings (kit/types `stage`): the
  // stage counts distinct wrongs per ROUND (it owns the rounds),
  // so a landing without a reveal answer is feedback only — the
  // pick stands for the host, the stage's own beat teaches — and
  // the landing carrying `revealAnswer` (second distinct wrong
  // on the same round) fires the same shell reveal as the pick
  // path, naming that round's answer, never an earlier round's
  // or the item record's anchor answer.
  const onStageWrong = (value: string, revealAnswer?: string) => {
    setPicked(value);
    stageWrongRef.current += 1;
    if (revealAnswer && phase === "main" && loseReveal) {
      setStageRevealAnswer(revealAnswer);
      setLoseRevealed(true);
      playSupportLine();
    }
  };

  // The drag stage slot (kit/types `stage`): when the subject
  // returns a stage for this item it replaces the clue card, the
  // answer card and the result band (the stage carries its own
  // win). The lose reveal still replaces the stage, exactly as
  // it replaces the answer card.
  const stageNode =
    stage && !loseRevealed
      ? stage(item, {
          onCorrect: onStageCorrect,
          onWrong: onStageWrong,
          solved,
          reduced,
          band,
        })
      : null;

  // The scene node itself: a scene hook may return null for an
  // item, and then no cap wrapper renders at all — an empty
  // grid row would still take its gap.
  const sceneNode = scene ? scene(item, scenePhase, reduced, band) : null;

  const nextCase = () => {
    stopSupportPlayback();
    const solvedIds = readSubjectProgress()[subjectId] ?? [];
    // PT-2: solving the set's last puzzle ends on the shared
    // end screen instead of wrapping back to puzzle 1 (the
    // decision, replay included, is next-case.ts).
    const outcome = nextCaseOutcome(
      items.map((entry) => entry.id),
      solvedIds,
      index,
      replay,
    );
    if (outcome.kind === "end") {
      setShowEnd(true);
      return;
    }
    setIndex(outcome.index);
    setPicked(null);
    setLoseRevealed(false);
    setStageRevealAnswer(null);
    setSupportHeard(false);
    wrongKeysRef.current.clear();
    stageWrongRef.current = 0;
    setPhase("main");
  };

  const wrongCount = wrongKeysRef.current.size + stageWrongRef.current;
  // Bind how the case ended into the resultExtra hook once, here,
  // so the solved result and lose-reveal sections below render it
  // through the plain post-solve call shape — the standing-text
  // contract every subject's act 3 relies on — while the hook
  // still receives the outcome: solved with the wrong count, or
  // revealed after the second distinct wrong answer. A correct
  // pick never sets loseRevealed, so the two sections each get
  // their own kind. The drag-stage branch, which sits above both
  // sections, calls the hook directly with its solved outcome.
  const resultExtra = resultExtraHook
    ? (extraItem: UnitItem, extraReduced: boolean, extraBand: AgeGroup) =>
        resultExtraHook(extraItem, extraReduced, extraBand, {
          kind: loseRevealed ? "revealed" : "solved",
          wrongCount,
        })
    : undefined;

  return (
    <section
      className="mode-screen mx-auto flex min-h-dvh w-full max-w-(--page-narrow) flex-col px-5 pt-2 pb-8 why-learn-screen subject-case-screen"
      data-testid={`${subjectId}-case`}
      data-band={band}
      data-item={item.id}
    >
      {/* The shared shell (PR 3 Step 3.4): SiteHeader carries the
          one Home control — the legacy ScreenShell's BrandHomeButton
          lockup goes — with "← All subjects" in its back slot and
          Save and exit and the band-scoped Start over together in
          its exit slot (Slice 3; back control: spec-canvas ruling
          2026-12-09). The titles are this screen's own
          content block, in the same classes ScreenShell rendered.
          The page's top padding is 8px, not the old frame's 32px:
          the shell header's row carries its own vertical padding
          and is ~24px taller than the old home bar — the page gives
          that height back here so the case content keeps its
          measured place (the picker migration, Step 3.3, set this
          pattern). The end-of-flow Home pill (EndOfFlowHome) in the
          result sections below stays: it is the sanctioned end
          surface, not header/footer chrome. */}
      <SiteHeader onHome={onExit} nav={null} back={backControl} status={null} mute={null} endGame={headerControls} />
      <p className="name-eyebrow mt-4">Puzzles · Why it matters</p>
      <h1 ref={headingRef} tabIndex={-1} className="mode-title mt-1 text-3xl text-fg">
        {`Why Do We Learn This? — ${title}`}
      </h1>
      <p className="mt-2 text-fg">
        {/* Item 14 (Stream W): the case count rides the shared
            Pill — the one AA count readout — not plain small
            text. The band beside it is the shell's own line. */}
        <Pill>{`Puzzle ${index + 1} of ${items.length}`}</Pill>
        {` · Ages ${band}`}
      </p>

      {showEnd ? (
        /* PT-2: the set is finished — the shared end screen with
           the result and two choices, Play again (a replay from
           Case 1 that keeps saved progress) and Back to subjects.
           Never a silent wrap to puzzle 1. */
        <>
        <SetEndScreen
          title="You finished the set!"
          resultLine={
            hasMoreToEarn?.(band)
              ? `You finished these ${title} puzzles — earn the next tier to unlock more!`
              : items.length === 1
                ? `You solved the ${title} puzzle!`
                : `You solved all ${items.length} ${title} puzzles!`
          }
          onPlayAgain={playAgain}
          backLabel={onSaveAndExit ? "Back to subjects" : "Back"}
          onBack={onSaveAndExit ?? onExit}
          testId={`${subjectId}-end`}
        />
        {certificate ? <Certificate {...certificate} /> : null}
        </>
      ) : (
      <div className="mt-3 grid gap-3">
        {/* Holmes & Watson (flag-gated inside the host, default off =
            not rendered at all). Props come from the answer-blind
            whitelist builder ONLY (subject-host-props.ts): the pair
            never receives the item, the answer, or a pick's value.
            display:contents keeps this layout identical, mirroring
            LoopScreen's detective host slot. */}
        {pairOn ? (
        <div style={{ display: "contents" }} data-testid="subject-detective-host-slot">
          <Suspense fallback={null}>
            <SubjectDetectiveHost
              {...buildSubjectDetectiveHostProps({
                solved,
                wrongPick: picked !== null && !solved,
                finished: solved && index === items.length - 1,
              })}
            />
          </Suspense>
        </div>
        ) : null}
        {lessonGate ? lessonGate(item, reduced, (unlocked) => setGateOpenFor(unlocked ? item.id : null)) : lead ? lead(item, reduced) : null}
        {!gated && sceneNode ? <div className="subject-scene-cap">{sceneNode}</div> : null}
        {gated ? (
          <p role="status">📖 Learn the lesson first — the puzzle unlocks when it is done.</p>
        ) : stageNode ?? <ClueCard tier={title} index={0} text={item.why} revealed reduced={reduced} />}
        {gated ? null : stageNode ? (
          solved ? (
            <>
              {resultExtraHook ? resultExtraHook(item, reduced, band, { kind: "solved", wrongCount }) : null}
              {items.length > 1 || setFinished ? (
            <button
              type="button"
              className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-4 py-2 text-fg"
              data-testid={`${subjectId}-next-puzzle`}
              onClick={nextCase}
            >
              🔎 Next puzzle
            </button>
              ) : null}
            </>
          ) : null
        ) : solved ? (
          <section
            aria-label="You solved it"
            className="loop-reveal mode-surface rounded-2xl border p-4"
            data-testid={`${subjectId}-result`}
          >
            <p className="verdict-headline loop-verdict-headline">🎯 You got it!</p>
            <p className="mt-2 text-fg">
              The answer is <strong>{answer.correct}</strong>.{" "}{answer.derivation}
            </p>
            {answer.followUp ? (
              <p className="mt-2 text-fg">
                Follow-up: <strong>{answer.followUp.correct}</strong>.{" "}
                {answer.followUp.derivation}
              </p>
            ) : null}
            {resultExtra ? resultExtra(item, reduced, band) : null}
            <p className="mt-3 text-fg" data-testid={`${subjectId}-used-in`}>
              {usedInLine(item.useElsewhere)}
            </p>
            {readMore ? <ReadMoreCard readMore={readMore} /> : null}
            <div className="mt-4 grid gap-2">
              {items.length > 1 || setFinished ? (
                <button
                  type="button"
                  className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-4 py-2 text-fg"
                  onClick={nextCase}
                >
                  🔎 Next puzzle
                </button>
              ) : null}
              <EndOfFlowHome onHome={onExit} testId="home-button-end" variant="secondary" className="w-full rounded-xl" />
            </div>
          </section>
        ) : loseRevealed ? (
          <section
            ref={loseRevealRef}
            tabIndex={-1}
            aria-label="The answer, and how it solves"
            className="loop-reveal mode-surface rounded-2xl border p-4"
            data-testid={`${subjectId}-lose-reveal`}
          >
            <p className="mt-2 text-fg" data-testid={`${subjectId}-lose-support`}>
              {LOSE_SUPPORT_LINE}
            </p>
            <p className="mt-2 text-fg" data-testid={`${subjectId}-lose-answer`}>
              The answer is <strong>{stageRevealAnswer ?? answer.correct}</strong> — here's how.
            </p>
            {resultExtra ? resultExtra(item, reduced, band) : null}
            <p className="mt-3 text-fg" data-testid={`${subjectId}-used-in`}>
              {usedInLine(item.useElsewhere)}
            </p>
            {readMore ? <ReadMoreCard readMore={readMore} /> : null}
            <div className="mt-4 grid gap-2">
              {items.length > 1 ? (
                <button
                  type="button"
                  className="min-h-[44px] w-full rounded-xl border border-line bg-bg px-4 py-2 text-fg"
                  onClick={nextCase}
                >
                  🔎 Next puzzle
                </button>
              ) : null}
              <EndOfFlowHome onHome={onExit} testId="home-button-end" variant="secondary" className="w-full rounded-xl" />
            </div>
          </section>
        ) : (
          <AnswerCard
            key={`${item.id}:${phase}`}
            prompt={active.prompt}
            choices={active.choices}
            picked={picked}
            onPick={pick}
            testId={`${subjectId}-answer-card`}
            kind={active.kind ?? "choice"}
            onNumber={checkNumber}
            moveFocus={phase === "followUp"}
          />
        )}
        {/* One announcer for the lose reveal. Empty until the reveal
            so the answer is not in the tree early, and not on the
            visible lines — those stay plain text. */}
        <p className="sr-only" role="status" data-testid={`${subjectId}-lose-announcer`}>
          {loseRevealed ? `${LOSE_SUPPORT_LINE} The answer is ${stageRevealAnswer ?? answer.correct} — here's how.` : ""}
        </p>
      </div>
      )}
      {/* No second exit at the bottom: the case's controls live
          in the header (Slice 3) — Save and exit and the
          band-scoped Start over — and the footer below is the
          shared SiteFooter alone. */}
      {/* The shared footer (footer standardization, 2026-11-18):
          SiteFooter + Grandpa's band under the case, its tailored
          lead the read-aloud "Stories:" settings — the same lead
          Home carries. */}
      <SiteFooter lead={<ReadAloudPrefSettings />} />
    </section>
  );
}
