/**
 * Clinometer sightline stage (ages 10-18): two rounds. Tilt the
 * sight line to the top of the trunk, then pick the height. The
 * second round is the record's follow-up. onCorrect fires only
 * after that height is right — the shell completes the item
 * there and does not ask the follow-up again. The shell owns
 * the page, header, progress and lose-reveal presentation; this
 * stage only reports landings through the callbacks.
 *
 * Keyboard path: the sight line is a slider, so arrow keys tilt
 * it and Enter on the confirm button sets it; height choices
 * are plain buttons. Touch targets are at least 44 by 44
 * pixels, text contrast is held at 4.5 to 1 or better, and
 * reduced motion removes the sight line's travel animation —
 * the line still moves when the player moves it, it just does
 * not glide. Only transform and opacity animate.
 *
 * Imported only by case-config.tsx, which the registry reaches
 * through the subject module's dynamic load() — so it rides the
 * lazy chunk, never the entry.
 */
import { useState } from "react";
import "./stage.css";
import {
  DRAW_EYE_X,
  DRAW_EYE_Y,
  DRAW_SIGHT_LENGTH,
  DRAW_TREE_TOP_X,
  DRAW_TREE_TOP_Y,
  DRAW_VIEW_H,
  DRAW_VIEW_W,
  STAGE_ANGLE_STEP_DEG,
  STAGE_MAX_ANGLE_DEG,
  STAGE_MIN_ANGLE_DEG,
  STAGE_ROUNDS,
  STAGE_START_ANGLE_DEG,
  applyStageStep,
  clampAngle,
  initialStage,
  percentForAngle,
} from "./clinometer-data";

/** Ground line. The eye, the tree top and the sight-line length
 * live in clinometer-data so a test can pin 45° to the tree top. */
const GROUND_Y = 170;
const EYE_X = DRAW_EYE_X;
const EYE_Y = DRAW_EYE_Y;
const TRUNK_X = DRAW_TREE_TOP_X;
const TREE_TOP_Y = DRAW_TREE_TOP_Y;
const SIGHT_END_X = EYE_X + DRAW_SIGHT_LENGTH;

export function ClinometerStage({
  onCorrect,
  onWrong,
  reduced,
}: {
  onCorrect: () => void;
  onWrong: (value: string, revealAnswer?: string) => void;
  reduced: boolean;
}) {
  const [step, setStep] = useState(initialStage);
  const [angle, setAngle] = useState(STAGE_START_ANGLE_DEG);
  const [hint, setHint] = useState("");
  const [won, setWon] = useState(false);
  const round = STAGE_ROUNDS[step.roundIndex] ?? STAGE_ROUNDS[0];
  const aligned = step.phase === "height";

  const confirmSighting = () => {
    const outcome = applyStageStep(step, { type: "sight", angleDeg: angle });
    setStep(outcome.state);
    if (outcome.effect.kind === "aligned") {
      setHint("Sight line set. Now work out the height.");
      return;
    }
    if (outcome.effect.kind !== "wrong") return;
    setHint(
      angle < round.angleDeg
        ? "That line falls short of the top. Tilt it up a little more."
        : "That line overshoots the top. Ease it down a little.",
    );
    onWrong(outcome.effect.value);
  };

  const pickHeight = (heightFt: number) => {
    const outcome = applyStageStep(step, { type: "height", heightFt });
    setStep(outcome.state);
    if (outcome.effect.kind === "done") {
      setWon(true);
      setHint("That is the height: the climb plus your eye height.");
      onCorrect();
      return;
    }
    if (outcome.effect.kind === "next") {
      setAngle(STAGE_START_ANGLE_DEG);
      setHint("Right. Same angle, a new distance. Set the sight line again.");
      return;
    }
    if (outcome.effect.kind !== "wrong") return;
    setHint("Not quite. The climb over the baseline, then add your eye height.");
    onWrong(outcome.effect.value, outcome.effect.revealAnswer);
  };

  return (
    <section className="fc-stage" aria-label="Clinometer sightline">
      <p className="fc-question">
        You stand {round.distanceFt} feet from a trunk and your eyes are{" "}
        {round.eyeHeightFt} feet above the ground. Tilt the sight line to{" "}
        {round.angleDeg} degrees, then work out how tall the tree is.
      </p>
      <svg
        className="fc-drawing"
        viewBox={`0 0 ${DRAW_VIEW_W} ${DRAW_VIEW_H}`}
        role="img"
        aria-label={`Sight line at ${angle} degrees, ${percentForAngle(angle)} percent`}
      >
        <line x1="0" y1={GROUND_Y} x2={DRAW_VIEW_W} y2={GROUND_Y} className="fc-ground" />
        <rect x={TRUNK_X - 5} y={TREE_TOP_Y + 16} width="10" height={GROUND_Y - (TREE_TOP_Y + 16)} className="fc-trunk" />
        <circle cx={TRUNK_X} cy={TREE_TOP_Y + 16} r="16" className="fc-canopy" />
        <circle cx={EYE_X} cy={EYE_Y - 14} r="7" className="fc-observer" />
        <line x1={EYE_X} y1={EYE_Y} x2={EYE_X} y2={GROUND_Y} className="fc-observer" />
        <g
          className={reduced ? "fc-sightline fc-still" : "fc-sightline"}
          style={{ transform: `rotate(${-angle}deg)`, transformOrigin: `${EYE_X}px ${EYE_Y}px` }}
        >
          <line x1={EYE_X} y1={EYE_Y} x2={SIGHT_END_X} y2={EYE_Y} className="fc-sight" />
        </g>
        <line x1={EYE_X} y1={EYE_Y} x2={TRUNK_X} y2={EYE_Y} className="fc-baseline" />
      </svg>
      <p className="fc-readout" aria-live="polite">
        Sight line: {angle} degrees ({percentForAngle(angle)} percent)
      </p>
      {!aligned && !won && (
        <div className="fc-controls">
          <button
            type="button"
            className="fc-button"
            aria-label="Tilt the sight line down"
            onClick={() => setAngle((a) => clampAngle(a - STAGE_ANGLE_STEP_DEG))}
          >
            −
          </button>
          <label className="fc-slider-label">
            Sight line angle in degrees
            <input
              className="fc-slider"
              type="range"
              min={STAGE_MIN_ANGLE_DEG}
              max={STAGE_MAX_ANGLE_DEG}
              step={STAGE_ANGLE_STEP_DEG}
              value={angle}
              onChange={(event) => setAngle(clampAngle(Number(event.target.value)))}
            />
          </label>
          <button
            type="button"
            className="fc-button"
            aria-label="Tilt the sight line up"
            onClick={() => setAngle((a) => clampAngle(a + STAGE_ANGLE_STEP_DEG))}
          >
            +
          </button>
          <button type="button" className="fc-button fc-confirm" onClick={confirmSighting}>
            Set the sight line
          </button>
        </div>
      )}
      {aligned && !won && (
        <div className="fc-controls" role="group" aria-label="How tall is the tree?">
          {round.choices.map((heightFt) => (
            <button
              key={heightFt}
              type="button"
              className="fc-button fc-choice"
              onClick={() => pickHeight(heightFt)}
            >
              {heightFt} feet
            </button>
          ))}
        </div>
      )}
      {hint && (
        <p className="fc-hint" aria-live="polite">
          {hint}
        </p>
      )}
    </section>
  );
}
