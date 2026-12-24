/**
 * Clinometer stage data — the one gesture round and its pure
 * outcome rules, kept apart from the component so the keyboard
 * path, the wrong counting and the reveal rule are testable
 * without a screen. The givens match the clinometer-sightline
 * record in ../items.ts; records.test.ts pins every given and
 * the height the stage asks for to that record, and the height
 * choices are read from the record itself, never restated.
 */
import { answerFor, heightFromAngle, roundTo } from "../answers.ts";

/** Baseline from the observer to the trunk, feet. */
export const STAGE_DISTANCE_FT = 50;
/** Observer eye height above the ground, feet. */
export const STAGE_EYE_HEIGHT_FT = 5;
/** The sighting angle the round asks the player to set, degrees. */
export const STAGE_TARGET_ANGLE_DEG = 45;
/** Smallest and largest angle the sight line can take, degrees. */
export const STAGE_MIN_ANGLE_DEG = 0;
export const STAGE_MAX_ANGLE_DEG = 60;
/** One arrow-key or button step of the sight line, degrees. */
export const STAGE_ANGLE_STEP_DEG = 5;
/** Where the sight line starts, degrees: flat, then tilted up. */
export const STAGE_START_ANGLE_DEG = 15;

/** The height the round asks for, feet, from the pure math. */
export const STAGE_HEIGHT_FT = roundTo(
  heightFromAngle(STAGE_DISTANCE_FT, STAGE_TARGET_ANGLE_DEG, STAGE_EYE_HEIGHT_FT),
  0,
);

/** The height choices offered once the sight line is set: the
 * record's own choices, read as numbers and sorted. */
export const STAGE_HEIGHT_CHOICES: readonly number[] = (
  answerFor("forest-cruiser:height:clinometer-sightline")?.choices ?? []
)
  .map((choice) => Number(choice.replace(/[^0-9.]/g, "")))
  .sort((a, b) => a - b);

/** The answer as the shell should name it on a reveal. */
export const STAGE_REVEAL_ANSWER = `${STAGE_HEIGHT_FT} feet`;

/** Percent-slope reading for an angle, for the readout: the
 * sight line climbs this many feet per hundred feet of run. */
export function percentForAngle(angleDeg: number): number {
  return roundTo(Math.tan((angleDeg * Math.PI) / 180) * 100, 0);
}

/** Clamp an angle to the sight line's travel, on the step grid. */
export function clampAngle(angleDeg: number): number {
  const stepped = Math.round(angleDeg / STAGE_ANGLE_STEP_DEG) * STAGE_ANGLE_STEP_DEG;
  return Math.min(STAGE_MAX_ANGLE_DEG, Math.max(STAGE_MIN_ANGLE_DEG, stepped));
}

/** Drawing geometry, in SVG units. The tree top sits on the 45°
 * sight line: the rise from the eye equals the run, and the sight
 * line is exactly long enough to end on that point. */
export const DRAW_EYE_X = 40;
export const DRAW_EYE_Y = 150;
export const DRAW_TREE_TOP_Y = 30;
export const DRAW_TREE_TOP_X = DRAW_EYE_X + (DRAW_EYE_Y - DRAW_TREE_TOP_Y);
export const DRAW_SIGHT_LENGTH = (DRAW_EYE_Y - DRAW_TREE_TOP_Y) * Math.SQRT2;
export const DRAW_VIEW_W = 320;
export const DRAW_VIEW_H = 190;

/** Where a sight line of the stage's length ends, SVG units.
 * y grows downward, so a positive angle climbs toward smaller y. */
export function sightLineEnd(angleDeg: number): { x: number; y: number } {
  const radians = (angleDeg * Math.PI) / 180;
  return {
    x: DRAW_EYE_X + DRAW_SIGHT_LENGTH * Math.cos(radians),
    y: DRAW_EYE_Y - DRAW_SIGHT_LENGTH * Math.sin(radians),
  };
}

export type WrongLanding = { kind: "wrong"; value: string; revealAnswer?: string };
export type Landing = { kind: "aligned" } | WrongLanding;

/**
 * Judge one confirmed sighting angle. Angle misses are counted
 * on their own and never reveal the height: the height choices
 * are not on screen yet. Repeating the same wrong angle is
 * feedback only.
 */
export function sightingOutcome(
  angleDeg: number,
  _priorAngleWrongs: readonly string[],
): Landing {
  if (angleDeg === STAGE_TARGET_ANGLE_DEG) return { kind: "aligned" };
  // Angle misses stay feedback. The height is not on screen yet,
  // so a second miss does not name it.
  return { kind: "wrong", value: `${angleDeg} degrees` };
}

/** Judge one height pick after the sight line is set. Height
 * misses are counted apart from angle misses. The second
 * distinct wrong height carries the reveal. */
export function heightOutcome(
  heightFt: number,
  priorHeightWrongs: readonly string[],
): WrongLanding | { kind: "correct" } {
  if (heightFt === STAGE_HEIGHT_FT) return { kind: "correct" };
  const value = `${heightFt} feet`;
  const distinct = new Set(priorHeightWrongs);
  if (!distinct.has(value) && distinct.size >= 1) {
    return { kind: "wrong", value, revealAnswer: STAGE_REVEAL_ANSWER };
  }
  return { kind: "wrong", value };
}
