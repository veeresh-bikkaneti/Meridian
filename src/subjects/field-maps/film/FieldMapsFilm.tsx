/**
 * FieldMapsFilm — one answer-blind field plate per puzzle,
 * rendered through the shared kit/FieldPlate. Every record has
 * a plate (14 of 14) and the case config always passes the
 * item id, so there is no drawn fallback to keep in sync.
 * Lazy chunk via the case config, never the entry.
 */
import "./film.css";
import { FieldPlate } from "../../kit/FieldPlate.tsx";
import contourSteep from "./plates/contour-steep.webp";
import intervalStepsPlate from "./plates/interval-steps.webp";
import compassFour from "./plates/compass-four.webp";
import feetMetersPlate from "./plates/feet-meters.webp";
import quadInchesPlate from "./plates/quad-inches.webp";
import azimuthDialPlate from "./plates/azimuth-dial.webp";
import backAzimuthPlate from "./plates/back-azimuth.webp";
import elevationGainPlate from "./plates/elevation-gain.webp";
import valleyVPlate from "./plates/valley-v.webp";
import knownCoursePlate from "./plates/known-course.webp";
import acresAndCelsiusPlate from "./plates/acres-and-celsius.webp";
import slopePercentPlate from "./plates/slope-percent.webp";
import groundMetersPlate from "./plates/ground-meters.webp";
import chainsPlate from "./plates/chains.webp";
const PLATES: Record<string, string> = {
  "field-maps:contour:steep-or-gentle": contourSteep,
  "field-maps:contour:interval-steps": intervalStepsPlate,
  "field-maps:compass:four-directions": compassFour,
  "field-maps:convert:feet-meters": feetMetersPlate,
  "field-maps:scale:quad-inches": quadInchesPlate,
  "field-maps:compass:azimuth-dial": azimuthDialPlate,
  "field-maps:compass:back-azimuth": backAzimuthPlate,
  "field-maps:contour:elevation-gain": elevationGainPlate,
  "field-maps:contour:valley-v": valleyVPlate,
  "field-maps:pace:known-course": knownCoursePlate,
  "field-maps:convert:acres-and-celsius": acresAndCelsiusPlate,
  "field-maps:contour:slope-percent": slopePercentPlate,
  "field-maps:scale:ground-meters": groundMetersPlate,
  "field-maps:pace:chains": chainsPlate,
};
import type { FieldMapsFilmDescription } from "../scenes.ts";

export function FieldMapsFilm({
  description, phase, reduced, itemId,
}: {
  description: FieldMapsFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
  itemId?: string;
}): React.ReactElement | null {
  return (
    <FieldPlate src={itemId ? PLATES[itemId] : undefined}
      labelSetup={description.labelSetup} labelSolved={description.labelSolved}
      phase={phase} reduced={reduced} classPrefix="fmf" />
  );
}
