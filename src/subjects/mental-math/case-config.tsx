/**
 * Mental Math case flow — the config the mental-math subject
 * module's load() returns (contract I1).
 *
 * The flow itself (ClueCard -> AnswerCard -> result) lives in
 * src/subjects/shared/SubjectCase.tsx. The config passes the
 * subject's title, its subject id (so progress records under
 * "mental-math" and the case test ids read mental-math-case /
 * mental-math-answer-card / mental-math-result), its band items and
 * its answer lookup. The trick cases carry no scene description yet,
 * so they play text-only until the trick stage lands.
 *
 * Lose path: the config passes the loseReveal hook, opting the
 * subject into the production lose path (owner ruling, 2026-12-08:
 * the cluster follows the production rule — the second distinct
 * wrong answer reveals). No trick item carries an act-3 summary, so
 * the hook names no summaries: a reveal shows the supportive line
 * and the answer line alone. The first-wrong dialogue beat is the
 * dialogue slice, not this config.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";

const mentalMathCaseConfig: SubjectCaseConfig = {
  title: "Mental Math",
  subjectId: "mental-math",
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
};

export default mentalMathCaseConfig;
