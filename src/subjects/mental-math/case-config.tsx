/**
 * Mental Math case flow — the config the mental-math subject
 * module's load() returns (contract I1).
 *
 * The flow itself (ClueCard -> AnswerCard -> result) lives in
 * src/subjects/shared/SubjectCase.tsx. The config passes the
 * subject's title, its subject id (so progress records under
 * "mental-math" and the case test ids read mental-math-case /
 * mental-math-answer-card / mental-math-result), its band items and
 * its answer lookup.
 *
 * Ticket to Twelve carries the drag stage (owner-approved mockup,
 * 2026-12-10): its move is a gesture — drag the extra chips into
 * the ticket boxes — so the stage hook returns the TicketStage
 * board for that one puzzle and null for every other, which keeps
 * the remaining puzzles on the standard choice form until their
 * own stages land. The stage rides this lazy chunk (load()), never
 * the entry.
 *
 * Lose path: the config passes the loseReveal hook, opting the
 * subject into the production lose path (owner ruling, 2026-12-08:
 * the cluster follows the production rule — the second distinct
 * wrong answer reveals). No trick item carries an act-3 summary, so
 * the hook names no summaries: a reveal shows the supportive line
 * and the answer line alone. On the stage, wrong counting is per
 * ticket: the first distinct wrong on a ticket plays the
 * Teacher/Student dialogue beat; the second distinct wrong on
 * the same ticket is the shell's reveal, naming that ticket's
 * answer.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { TicketStage } from "./stage/TicketStage";
import { clueSceneFor } from "./scenes";
import { MentalMathFilm } from "./film/MentalMathFilm";

const TICKET_TO_TWELVE = "mental-math:tricks:ticket-to-twelve";

const mentalMathCaseConfig: SubjectCaseConfig = {
  title: "Mental Math",
  subjectId: "mental-math",
  ...courseworkFor("mental-math"),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <MentalMathFilm key={item.id} description={description} itemId={item.id} phase={phase} reduced={reduced} />;
  },
  stage: (item, ctx) =>
    item.id === TICKET_TO_TWELVE
      ? createElement(TicketStage, {
          // Keyed by item so a re-deal (Start over) remounts a
          // fresh board instead of keeping a solved one.
          key: item.id,
          onCorrect: ctx.onCorrect,
          onWrong: ctx.onWrong,
        })
      : null,
};

export default mentalMathCaseConfig;
