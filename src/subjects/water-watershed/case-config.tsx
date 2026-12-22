/**
 * Water & Watershed case flow — the config the subject
 * module's load() returns (contract I1). The subject's
 * config for the shared SubjectCase, passing Water &
 * Watershed's title, subject id, band items and answer
 * lookup.
 *
 * Clue film: the config passes the scene hook, returning
 * the module-owned WaterFilm for every item in every band.
 * The hook is answer-blind — SubjectCase hands it the phase
 * from the case's own state, never the answer. No
 * resultExtra: no scene carries a narrated summary in this
 * wave.
 *
 * The flow-trace stage: the stage hook returns the
 * WaterStage board for the one stage item and null for
 * every other, which keeps the remaining items on the
 * standard choice form. The stage rides this lazy chunk
 * (load()), never the entry. It honours the reduced-motion
 * flag the shell hands it: the board never moves a cell
 * by itself.
 *
 * Lose path: the config passes the loseReveal hook,
 * opting the subject into the production lose path (owner
 * ruling, 2026-12-08: the second distinct wrong answer
 * reveals). No water item carries an act-3 summary, so the
 * hook names no summaries: a reveal shows the supportive
 * line and the answer line alone. On the stage, wrong
 * counting is per step: the first distinct wrong landing
 * is feedback, and the second distinct wrong landing on
 * the same step is the shell's reveal, naming the correct
 * next cell.
 */
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { FLOW_TRACE_ITEM_ID, itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { WaterFilm } from "./film/WaterFilm";
import { WaterStage } from "./stage/WaterStage";

const waterWatershedCaseConfig: SubjectCaseConfig = {
  title: "Water & Watershed",
  subjectId: "water-watershed",
  ...courseworkFor("water-watershed"),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <WaterFilm key={item.id} description={description} itemId={item.id} phase={phase} reduced={reduced} />;
  },
  stage: (item, ctx) =>
    item.id === FLOW_TRACE_ITEM_ID ? (
      <WaterStage
        key={item.id}
        onCorrect={ctx.onCorrect}
        onWrong={ctx.onWrong}
        reduced={ctx.reduced}
      />
    ) : null,
};

export default waterWatershedCaseConfig;
