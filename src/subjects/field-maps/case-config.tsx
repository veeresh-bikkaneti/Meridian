/**
 * Field Maps case flow. The shared SubjectCase owns the page.
 * The compass dial replaces the choice card for the azimuth item
 * only; every other item stays on the standard choice form.
 * The compass dial and field-math ride this lazy chunk.
 */
import { createElement } from "react";
import type { SubjectCaseConfig } from "../kit/types.ts";
import { itemsForGroup } from "./items";
import { answerFor } from "./answers";
import { CompassDial } from "./stage/CompassDial";
import { DIAL_TARGET_AZIMUTH } from "./field-math";

const AZIMUTH_DIAL = "field-maps:compass:azimuth-dial";

const fieldMapsCaseConfig: SubjectCaseConfig = {
  title: "Field Maps",
  subjectId: "field-maps",
  itemsForGroup,
  answerFor,
  loseReveal: () => false,
  stage: (item, ctx) =>
    item.id === AZIMUTH_DIAL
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
