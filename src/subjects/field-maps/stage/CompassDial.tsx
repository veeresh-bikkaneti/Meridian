/**
 * Compass dial for the azimuth item. The shell owns the page, the
 * header, progress, and the lose reveal. This board reports one
 * onCorrect when the needle lands on the target, and onWrong per
 * wrong confirm. The second distinct wrong confirm asks the shell
 * to reveal the target.
 *
 * Arrow keys step the needle. Enter confirms. Turn buttons are the
 * touch path. The degree line is the heading; the ink color is not.
 */
import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import "./stage.css";
import { azimuthsMatch, DIAL_TARGET_AZIMUTH } from "../field-math.ts";
import { compassKey } from "./compass-logic.ts";

const HIT = { minWidth: 44, minHeight: 44 };
const REVEAL_ON_WRONG = 2;

export function CompassDial({
  target = DIAL_TARGET_AZIMUTH,
  reduced,
  onCorrect,
  onWrong,
}: {
  target?: number;
  reduced: boolean;
  onCorrect: () => void;
  onWrong: (value: string, revealAnswer?: string) => void;
}) {
  const [azimuth, setAzimuth] = useState(0);
  const [note, setNote] = useState("Needle at 0 degrees. North is 0.");
  const [solved, setSolved] = useState(false);
  const wrongKeys = useRef(new Set<string>());
  const finished = useRef(false);

  const applyKey = (key: string) => {
    if (finished.current) return;
    const next = compassKey(azimuth, key);
    if (!next) return;
    if (next.confirm) {
      confirm(azimuth);
      return;
    }
    setAzimuth(next.azimuth);
    setNote(`Needle at ${next.azimuth} degrees.`);
  };

  const confirm = (heading: number) => {
    if (finished.current) return;
    if (azimuthsMatch(heading, target)) {
      finished.current = true;
      setSolved(true);
      setNote(`Set. The needle reads ${heading} degrees, the landmark's azimuth.`);
      onCorrect();
      return;
    }
    const key = String(heading);
    wrongKeys.current.add(key);
    const reveal = wrongKeys.current.size >= REVEAL_ON_WRONG;
    setNote(
      reveal
        ? `Not that heading. The landmark is ${target} degrees.`
        : `Not yet. The needle reads ${heading} degrees. The landmark is ${target}.`,
    );
    onWrong(key, reveal ? String(target) : undefined);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!compassKey(azimuth, event.key)) return;
    event.preventDefault();
    applyKey(event.key);
  };

  return (
    <section
      className={reduced ? "fm-dial is-still" : "fm-dial can-move"}
      aria-label="Compass dial"
      onKeyDown={onKeyDown}
    >
      <h2 className="fm-question">Turn the needle to {target} degrees.</h2>
      <p className="fm-hint">
        Azimuth is degrees clockwise from north. Arrow keys step by five. Enter sets the heading.
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={azimuth}
        aria-valuetext={`${azimuth} degrees`}
        aria-label="Compass needle"
      >
        <svg className="fm-face" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="78" fill="none" stroke="#243044" strokeWidth="3" />
          <text x="100" y="28" textAnchor="middle" fill="#1a1a1a" fontSize="14">N</text>
          <text x="178" y="104" textAnchor="middle" fill="#1a1a1a" fontSize="14">E</text>
          <text x="100" y="186" textAnchor="middle" fill="#1a1a1a" fontSize="14">S</text>
          <text x="22" y="104" textAnchor="middle" fill="#1a1a1a" fontSize="14">W</text>
          <g className="fm-needle" transform={`rotate(${azimuth} 100 100)`}>
            <polygon points="100,36 93,108 107,108" fill="#243044" />
            <circle cx="100" cy="100" r="5" fill="#f7f4ee" stroke="#243044" strokeWidth="2" />
          </g>
        </svg>
      </div>
      <p className="fm-readout" aria-live="polite">
        {note}
      </p>
      <div className="fm-controls">
        <button type="button" style={HIT} disabled={solved} onClick={() => applyKey("ArrowLeft")}>
          Turn left
        </button>
        <button type="button" style={HIT} disabled={solved} onClick={() => applyKey("ArrowRight")}>
          Turn right
        </button>
        <button type="button" style={HIT} disabled={solved} onClick={() => confirm(azimuth)}>
          Set this heading
        </button>
      </div>
    </section>
  );
}
