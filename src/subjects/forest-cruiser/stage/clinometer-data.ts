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

export type WrongLanding = { kind: "wrong"; value: string; revealAnswer?: string };
export type Landing = { kind: "aligned" } | WrongLanding;

/**
 * Judge one confirmed sighting angle. A wrong angle is one
 * distinct wrong landing; the second distinct wrong landing of
 * the round carries the reveal answer, per the stage contract.
 * Repeating the same wrong angle is feedback only.
 */
export function sightingOutcome(
  angleDeg: number,
  priorWrongValues: readonly string[],
): Landing {
  if (angleDeg === STAGE_TARGET_ANGLE_DEG) return { kind: "aligned" };
  return wrongLanding(`${angleDeg} degrees`, priorWrongValues);
}

/** Judge one height pick after the sight line is set. */
export function heightOutcome(
  heightFt: number,
  priorWrongValues: readonly string[],
): WrongLanding | { kind: "correct" } {
  if (heightFt === STAGE_HEIGHT_FT) return { kind: "correct" };
  return wrongLanding(`${heightFt} feet`, priorWrongValues);
}

function wrongLanding(value: string, priorWrongValues: readonly string[]): WrongLanding {
  const distinct = new Set(priorWrongValues);
  const isNew = !distinct.has(value);
  if (isNew && distinct.size >= 1) {
    return { kind: "wrong", value, revealAnswer: STAGE_REVEAL_ANSWER };
  }
  return { kind: "wrong", value };
}
