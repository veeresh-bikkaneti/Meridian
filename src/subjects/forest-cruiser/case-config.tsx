/**
 * Forest Cruiser case flow — the config the subject module's
 * load() returns (contract I1). The flow itself lives in the
 * shared SubjectCase screen; the config passes the title, the
 * subject id, the band items, the answer lookup, the clue-scene
 * hook (every item carries a scene in scenes.ts, answer-blind
 * like chemistry's) and the clinometer stage for the one item
 * whose move is a gesture. The subject ships dark, so nothing
 * here is reachable until the release flip.
 *
 * The lead hook opens the teach-first Forest walk (lesson, flow,
 * narration, tiered quiz). No read-more exposure: Forest shows no
 * source URLs or unverified external video; the certificate stays.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { ForestBeta } from "./ui/ForestBeta";
import { ClueScene } from "@/components/ui/clue-scene/ClueScene";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { ClinometerStage } from "./stage/ClinometerStage";
import { ForestFilm, hasForestFilmPlate } from "./film/ForestFilm";

const CLINOMETER_ITEM = "forest-cruiser:height:clinometer-sightline";
const LEAD_ITEMS = new Set([
  "forest-cruiser:meet-the-forest:roots-drink",
  "forest-cruiser:meet-the-forest:understory-home",
  "forest-cruiser:meet-the-forest:plan-habitat",
]);

const forestCruiserCaseConfig: SubjectCaseConfig = {
  title: "Forest Cruiser",
  subjectId: "forest-cruiser",
  certificate: { stationLabel: "Forest Cruiser", nextLabel: "Next station: Wildlife", expertCelebration: true },
  // Teach-first walk mounts on the first item of every age band.
  // Gating the outer shell question behind the lesson needs the
  // shared pre-lesson hook (integrator, FW-11.7) — Open.
  lead: (item, reduced) =>
    LEAD_ITEMS.has(item.id) ? <ForestBeta reduced={reduced} /> : null,
  itemsForGroup,
  answerFor,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return hasForestFilmPlate(item.id) ? <ForestFilm key={item.id} itemId={item.id} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} /> : <ClueScene key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
  // Both rounds live in the stage. onCorrect fires only after
  // the follow-up height is right. The shell then sets the item
  // done and does not ask that follow-up again.
  stage: (item, ctx) =>
    item.id === CLINOMETER_ITEM
      ? createElement(ClinometerStage, {
          // Keyed by item so a re-deal remounts a fresh board.
          key: item.id,
          onCorrect: ctx.onCorrect,
          onWrong: ctx.onWrong,
          reduced: ctx.reduced,
        })
      : null,
};

export default forestCruiserCaseConfig;
