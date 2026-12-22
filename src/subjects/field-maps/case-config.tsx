/**
 * Field Maps case flow. The shared SubjectCase owns the page.
 * The compass dial replaces the choice card for the azimuth item
 * only; every other item stays on the standard choice form.
 * The compass dial and field-math ride this lazy chunk.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { courseworkFor } from "../kit/coursework.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { CompassDial } from "./stage/CompassDial";
import { DIAL_TARGET_AZIMUTH } from "./field-math";
import { AZIMUTH_DIAL_ID } from "./expected";
import { clueSceneFor } from "./scenes";
import { FieldMapsFilm } from "./film/FieldMapsFilm";

const fieldMapsCaseConfig: SubjectCaseConfig = {
  title: "Field Maps",
  subjectId: "field-maps",
  ...courseworkFor("field-maps"),
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  scene: (item, phase, reduced, band) => {
    if (band !== "7-10" && band !== "10-18" && band !== "18+") return null;
    const description = clueSceneFor(item.id);
    if (!description) return null;
    return <FieldMapsFilm key={item.id} description={description} itemId={item.id} phase={phase} reduced={reduced} />;
  },
  stage: (item, ctx) =>
    item.id === AZIMUTH_DIAL_ID
      ? createElement(CompassDial, {
          key: item.id,
          target: DIAL_TARGET_AZIMUTH,
          reduced: ctx.reduced,
          onCorrect: ctx.onCorrect,
          onWrong: ctx.onWrong,
        })
      : null,
};

export default fieldMapsCaseConfig;
