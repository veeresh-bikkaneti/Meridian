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
 * No item carries a narrated summary yet, so there is no
 * resultExtra hook and no loseReveal opt-in in this slice;
 * summaries, audio and the lose reveal are owed to the flip.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { ClueScene } from "@/components/ui/clue-scene/ClueScene";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { clueSceneFor } from "./scenes";
import { ClinometerStage } from "./stage/ClinometerStage";
import { ForestFilm, hasForestFilmPlate } from "./film/ForestFilm";

const CLINOMETER_ITEM = "forest-cruiser:height:clinometer-sightline";

const forestCruiserCaseConfig: SubjectCaseConfig = {
  title: "Forest Cruiser",
  subjectId: "forest-cruiser",
  ...courseworkFor("forest-cruiser"),
  itemsForGroup,
  answerFor,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return hasForestFilmPlate(item.id) ? <ForestFilm key={item.id} itemId={item.id} labelSetup={description.labelSetup} labelSolved={description.labelSolved} phase={phase} reduced={reduced} /> : <ClueScene key={item.id} description={description} phase={phase} reduced={reduced} />;
  },
  // The stage grades the main sighting only. onCorrect hands the
  // round back to the shell, which still serves this record's
  // follow-up. Angle misses do not reveal the height.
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
