/**
 * MentalMathFilm — one answer-blind field plate per puzzle,
 * rendered through the shared kit/FieldPlate. Every record has
 * a plate (18 of 18) and the case config always passes the
 * item id, so there is no drawn fallback to keep in sync.
 * Lazy chunk via the case config, never the entry.
 */
import "./film.css";
import { FieldPlate } from "../../kit/FieldPlate.tsx";
import tenPercent from "./plates/ten-percent-treasure.webp";
import ticket from "./plates/ticket-to-twelve.webp";
import squareStaircasePlate from "./plates/square-staircase.webp";
import walkThePointPlate from "./plates/walk-the-point.webp";
import splitTheElevenPlate from "./plates/split-the-eleven.webp";
import halveItTenItPlate from "./plates/halve-it-ten-it.webp";
import endsInFivePlate from "./plates/ends-in-five.webp";
import anyBaseEitherSidePlate from "./plates/any-base-either-side.webp";
import proveItRaceItPlate from "./plates/prove-it-race-it.webp";
import makeNinePlate from "./plates/make-nine.webp";
import doubleDoublePlate from "./plates/double-double.webp";
import friendOfAHundredPlate from "./plates/friend-of-a-hundred.webp";
import almostAHundredPlate from "./plates/almost-a-hundred.webp";
import nearTheBasePlate from "./plates/near-the-base.webp";
import digitSumDetectivePlate from "./plates/digit-sum-detective.webp";
import crosswisePlate from "./plates/crosswise.webp";
import squareNearAHundredPlate from "./plates/square-near-a-hundred.webp";
import percentSwapPlate from "./plates/percent-swap.webp";
const PLATES: Record<string, string> = {
  "mental-math:tricks:ten-percent-treasure": tenPercent,
  "mental-math:tricks:ticket-to-twelve": ticket,
  "mental-math:tricks:square-staircase": squareStaircasePlate,
  "mental-math:tricks:walk-the-point": walkThePointPlate,
  "mental-math:tricks:split-the-eleven": splitTheElevenPlate,
  "mental-math:tricks:halve-it-ten-it": halveItTenItPlate,
  "mental-math:tricks:ends-in-five": endsInFivePlate,
  "mental-math:tricks:any-base-either-side": anyBaseEitherSidePlate,
  "mental-math:tricks:prove-it-race-it": proveItRaceItPlate,
  "mental-math:tricks:make-nine": makeNinePlate,
  "mental-math:tricks:double-double": doubleDoublePlate,
  "mental-math:tricks:friend-of-a-hundred": friendOfAHundredPlate,
  "mental-math:tricks:almost-a-hundred": almostAHundredPlate,
  "mental-math:tricks:near-the-base": nearTheBasePlate,
  "mental-math:tricks:digit-sum-detective": digitSumDetectivePlate,
  "mental-math:tricks:crosswise": crosswisePlate,
  "mental-math:tricks:square-near-a-hundred": squareNearAHundredPlate,
  "mental-math:tricks:percent-swap": percentSwapPlate,
};
import type { MentalMathFilmDescription } from "../scenes.ts";

export function MentalMathFilm({
  description, phase, reduced, itemId,
}: {
  description: MentalMathFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
  itemId?: string;
}): React.ReactElement | null {
  return (
    <FieldPlate src={itemId ? PLATES[itemId] : undefined}
      labelSetup={description.labelSetup} labelSolved={description.labelSolved}
      phase={phase} reduced={reduced} classPrefix="mmf" />
  );
}
