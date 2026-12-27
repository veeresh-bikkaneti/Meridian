/**
 * Shared subject toolkit — the types every subject module is built
 * from (TD-04.3). This folder is layer 1 (content): the registry
 * types, the answer shape, the year helpers and the clue-scene
 * description shapes live here so subject content (items.ts,
 * answers.ts, scenes.ts) can import them without importing up into
 * the registry or a feature screen. Nothing in this folder imports
 * above layer 1.
 */
import type { ReactNode } from "react";
import type { AnswerFor } from "./answer.ts";

export type AgeGroup = "7-10" | "10-18" | "18+";
export type MotionTier = "full" | "lite" | "flat";

export type UnitItem = {
  id: string;
  group: AgeGroup;
  objective: string;
  standard: { code: string; source: string } | "UNVERIFIED";
  why: string;
  buildsOn: string[];
  useElsewhere: string[];
};

export type SubjectProps = {
  group: AgeGroup;
  tier: MotionTier;
  onExit: () => void;
};

/** One subject's case config: everything the shared case screen
 * (SubjectCase) needs from a subject — its title, id, band items,
 * answer lookup and optional hooks. Each subject default-exports
 * its config from case-config.tsx; SubjectModule.load() returns
 * it and the shell (SubjectPicker) builds the screen from it
 * (TD-04 PR B). The type lives here, in the layer-1 toolkit, so a
 * subject folder can name it without importing the screen. */
export type ReadMoreRef = {
  label: string;
  url: string;
  video?: { youtubeId: string; title: string; source: string; educatorVerify: boolean };
};

/** How a case ended, handed to `resultExtra` (see there). */
export type ResultOutcome = {
  kind: "solved" | "revealed";
  /** Distinct wrong answers on the entry question before the end. */
  wrongCount: number;
};

export type SubjectCaseConfig = {
  /** Optional coursework certificate on the end screen (slice B,
   * dark subjects only): name typed on-device, never stored. */
  certificate?: { stationLabel: string; nextLabel: string; expertCelebration?: boolean };
  /** Optional learner Read-more citation + tap-to-load video,
   * shown only after the answer (solved or lose reveal). */
  readMore?: ReadMoreRef;
  /** Subject title as kids see it ("Math", "Physics", …). */
  title: string;
  /** The registry subject id: the key progress is recorded under,
   * and the prefix for data-testids ("math" keeps math-case,
   * math-result, …). */
  subjectId: string;
  /** The subject's playable items for one age band, in deal order. */
  itemsForGroup: (group: AgeGroup) => UnitItem[];
  /** The subject's answer lookup, keyed by item id. */
  answerFor: AnswerFor;
  /** Optional card shown above the question (Journals: the clip's
   * caption text). Absent for every other subject: no change. */
  lead?: (item: UnitItem, reduced: boolean) => ReactNode;
  /** Optional teach-first gate (Envirothon stations): renders
   * above the question like `lead`, and the host hides the scene,
   * clue and answer card until the gate reports the topic's
   * lesson complete; reporting false (a reset) re-locks it. The gate stays mounted after
   * unlocking so the lesson can be reopened. Absent: no change. */
  lessonGate?: (item: UnitItem, reduced: boolean, onGateChange: (unlocked: boolean) => void) => ReactNode;
  /** Optional: true while locked content remains for this band,
   * so the end screen says more can be earned instead of claiming
   * every puzzle was solved. Absent: no change. */
  hasMoreToEarn?: (band: AgeGroup) => boolean;
  /** Optional live scene above the clue card (Math pilot,
   * feat/clue-scene-pilot: a short drawn film for the item's clue).
   * Answer-blind by construction, like the detective host: the
   * hook receives the item, a phase derived from this flow's own
   * state ("solved" once the case is done — or, on a `loseReveal`
   * item, once a wrong pick has revealed the summary — "setup"
   * before either), the reduced-motion flag and the band — never
   * the answer, a choice, or a pick. Absent for every other
   * subject: no change. */
  scene?: (item: UnitItem, phase: "setup" | "solved", reduced: boolean, band: AgeGroup) => ReactNode;
  /** Optional extra block inside the result section (act 3: the
   * summary's full script as standing text). The section renders
   * once the case is done AND on the lose reveal, so the hook
   * receives the outcome: `solved` with the count of distinct
   * wrong answers given first (0 = first-try), or `revealed`
   * after the second distinct wrong answer. A subject recording
   * progression must key off the outcome — a reveal, or a solve
   * after a miss, is never a first-try correct pick. Absent for
   * subjects without post-solve extras: no change. */
  resultExtra?: (item: UnitItem, reduced: boolean, band: AgeGroup, outcome: ResultOutcome) => ReactNode;
  /** Optional L1 lose path: passing this hook at all opts the
   * subject in — on the entry question, EVERY item's second
   * distinct wrong answer reveals (the supportive line, the
   * answer-first line, and the item's act-3 summary where one
   * exists), while the first wrong answer (and any repeat of
   * it) leaves the player at the answer card's "try again".
   * The hook's return value no longer gates the counting: it
   * names which items' summaries play as the explanation (the
   * summary rendering and narration self-gate on that).
   * Absent, every wrong answer behaves exactly as before. */
  loseReveal?: (item: UnitItem, band: AgeGroup) => boolean;
  /** Optional drag stage (Mental Math's Ticket to Twelve, owner
   * mockup 2026-12-10): an interactive board that replaces the
   * clue card + answer card for an item whose move is a gesture,
   * not a pick. Returning null keeps the standard flow for that
   * item, so one puzzle can carry a stage while its neighbours
   * stay choice form.
   *
   * The shell keeps owning the page, header, progress, celebration
   * and the lose-reveal presentation; the stage only reports
   * landings: `onCorrect` once, when the whole puzzle is solved
   * (a stage covers every round itself, so it completes the item
   * outright — no follow-up question follows it), and
   * `onWrong(value, revealAnswer?)` per wrong landing. Wrong
   * COUNTING is per round and the stage owns the rounds, so the
   * stage counts: a landing reported without `revealAnswer` is
   * feedback only (the stage's own beat), and the landing that
   * should reveal — the second distinct wrong on the SAME round
   * — carries `revealAnswer`, the current round's answer as the
   * shell should name it. That keeps the reveal from ever naming
   * an earlier round's answer (or the item record's anchor
   * answer) while a later round is on screen. The stage carries
   * its own win band; the shell adds the next-puzzle control. */
  stage?: (item: UnitItem, ctx: StageContext) => ReactNode;
};

/** What the shell hands a subject's drag stage (see `stage`). */
export type StageContext = {
  onCorrect: () => void;
  onWrong: (value: string, revealAnswer?: string) => void;
  solved: boolean;
  reduced: boolean;
  band: AgeGroup;
};

export type SubjectModule = {
  id: string;
  title: string;
  groups: AgeGroup[];
  released: boolean;
  units: UnitItem[];
  load: () => Promise<{ default: SubjectCaseConfig }>;
};
