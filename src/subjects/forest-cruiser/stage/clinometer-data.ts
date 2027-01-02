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

const CLINOMETER_ITEM = "forest-cruiser:height:clinometer-sightline";

/** One sighting round. Numbers come from that round's prompt so the
 * stage cannot drift from the record. The shell does not ask the
 * follow-up after onCorrect, so both rounds live here. */
export type SightRound = {
  distanceFt: number;
  eyeHeightFt: number;
  angleDeg: number;
  heightFt: number;
  choices: readonly number[];
};

function choiceNumbers(choices: readonly string[]): number[] {
  return choices
    .map((choice) => Number(choice.replace(/[^0-9.]/g, "")))
    .sort((a, b) => a - b);
}

function givensFromPrompt(prompt: string): {
  distanceFt: number;
  angleDeg: number;
  eyeHeightFt: number;
} {
  const distanceFt = Number(prompt.match(/stand (?:on level ground, )?(\d+(?:\.\d+)?) feet/)?.[1]);
  const angleDeg = Number(prompt.match(/(\d+(?:\.\d+)?) degrees/)?.[1]);
  const eyeHeightFt = Number(prompt.match(/eyes are (\d+(?:\.\d+)?) feet/)?.[1]);
  if (![distanceFt, angleDeg, eyeHeightFt].every((n) => Number.isFinite(n) && n > 0)) {
    throw new Error("clinometer stage: prompt is missing distance, angle, or eye height");
  }
  return { distanceFt, angleDeg, eyeHeightFt };
}

function roundFrom(entry: { prompt: string; choices: string[]; value?: number }): SightRound {
  const givens = givensFromPrompt(entry.prompt);
  const heightFt = roundTo(
    heightFromAngle(givens.distanceFt, givens.angleDeg, givens.eyeHeightFt),
    0,
  );
  if (entry.value !== undefined && entry.value !== heightFt) {
    throw new Error(
      `clinometer stage: prompt math ${heightFt} does not match stored ${entry.value}`,
    );
  }
  return { ...givens, heightFt, choices: choiceNumbers(entry.choices) };
}

const clinometerEntry = answerFor(CLINOMETER_ITEM);
if (!clinometerEntry?.followUp) {
  throw new Error("clinometer stage: the record has no follow-up round");
}

/** Main sighting, then the record's follow-up. onCorrect waits for both. */
export const STAGE_ROUNDS: readonly SightRound[] = [
  roundFrom(clinometerEntry),
  roundFrom(clinometerEntry.followUp),
];

/** Baseline from the observer to the trunk on the first round, feet. */
export const STAGE_DISTANCE_FT = STAGE_ROUNDS[0].distanceFt;
/** Observer eye height above the ground on the first round, feet. */
export const STAGE_EYE_HEIGHT_FT = STAGE_ROUNDS[0].eyeHeightFt;
/** The sighting angle both rounds ask the player to set, degrees. */
export const STAGE_TARGET_ANGLE_DEG = STAGE_ROUNDS[0].angleDeg;
/** Smallest and largest angle the sight line can take, degrees. */
export const STAGE_MIN_ANGLE_DEG = 0;
export const STAGE_MAX_ANGLE_DEG = 60;
/** One arrow-key or button step of the sight line, degrees. */
export const STAGE_ANGLE_STEP_DEG = 5;
/** Where the sight line starts, degrees: flat, then tilted up. */
export const STAGE_START_ANGLE_DEG = 15;

/** The height the first round asks for, feet, from the pure math. */
export const STAGE_HEIGHT_FT = STAGE_ROUNDS[0].heightFt;

/** The height choices offered once the sight line is set: the
 * record's own choices, read as numbers and sorted. */
export const STAGE_HEIGHT_CHOICES: readonly number[] = STAGE_ROUNDS[0].choices;

/** The first round's answer as the shell should name it on a reveal. */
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

/** Judge one confirmed sighting angle. A miss never reveals the height. */
export function sightingOutcome(angleDeg: number): Landing {
  if (angleDeg === STAGE_TARGET_ANGLE_DEG) return { kind: "aligned" };
  return { kind: "wrong", value: `${angleDeg} degrees` };
}

/** Judge one height pick on one round. The second distinct wrong
 * height on that round carries that round's reveal. */
export function heightOutcome(
  heightFt: number,
  priorHeightWrongs: readonly string[],
  targetFt: number = STAGE_HEIGHT_FT,
): WrongLanding | { kind: "correct" } {
  if (heightFt === targetFt) return { kind: "correct" };
  const value = `${heightFt} feet`;
  const distinct = new Set(priorHeightWrongs);
  if (!distinct.has(value) && distinct.size >= 1) {
    return { kind: "wrong", value, revealAnswer: `${targetFt} feet` };
  }
  return { kind: "wrong", value };
}

export type StagePhase = "sight" | "height" | "done";

export type StageSnapshot = {
  roundIndex: number;
  phase: StagePhase;
  heightWrongs: readonly string[];
};

export type StageEvent =
  | { type: "sight"; angleDeg: number }
  | { type: "height"; heightFt: number };

export type StageEffect =
  | { kind: "aligned" }
  | { kind: "next" }
  | { kind: "done" }
  | { kind: "ignored" }
  | WrongLanding;

export function initialStage(): StageSnapshot {
  return { roundIndex: 0, phase: "sight", heightWrongs: [] };
}

/**
 * One player step. Angle misses do not enter the height list.
 * A correct height on the first round opens the follow-up and
 * clears the height list. onCorrect is the "done" effect, only
 * after the follow-up height is right.
 */
export function applyStageStep(
  state: StageSnapshot,
  event: StageEvent,
): { state: StageSnapshot; effect: StageEffect } {
  if (state.phase === "done" || state.roundIndex >= STAGE_ROUNDS.length) {
    return { state, effect: { kind: "ignored" } };
  }
  const round = STAGE_ROUNDS[state.roundIndex];
  if (!round) return { state, effect: { kind: "ignored" } };
  if (event.type === "sight") {
    if (state.phase !== "sight") return { state, effect: { kind: "ignored" } };
    if (event.angleDeg === round.angleDeg) {
      return { state: { ...state, phase: "height" }, effect: { kind: "aligned" } };
    }
    return { state, effect: { kind: "wrong", value: `${event.angleDeg} degrees` } };
  }
  if (state.phase !== "height") return { state, effect: { kind: "ignored" } };
  const judged = heightOutcome(event.heightFt, state.heightWrongs, round.heightFt);
  if (judged.kind === "correct") {
    const next = state.roundIndex + 1;
    if (next >= STAGE_ROUNDS.length) {
      return { state: { ...state, phase: "done", heightWrongs: [] }, effect: { kind: "done" } };
    }
    return {
      state: { roundIndex: next, phase: "sight", heightWrongs: [] },
      effect: { kind: "next" },
    };
  }
  const heightWrongs = state.heightWrongs.includes(judged.value)
    ? state.heightWrongs
    : [...state.heightWrongs, judged.value];
  return { state: { ...state, heightWrongs }, effect: judged };
}
