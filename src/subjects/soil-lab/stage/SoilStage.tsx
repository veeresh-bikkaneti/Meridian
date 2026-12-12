/**
 * Soil Lab texture stage — drag the pin onto the texture
 * triangle where the given mix belongs (the mental math
 * TicketStage seam: the shell owns the page, header,
 * progress and lose-reveal presentation; this stage only
 * reports landings).
 *
 * The question stands first, in plain words, before any
 * gesture instruction. The pin starts in the middle of the
 * triangle, claiming no region. Drag it, tap the triangle,
 * or move it with the arrow keys and press Enter: the
 * landing is judged by the classifier, so the pin's spot
 * and the mix always mean the same class. A wrong landing
 * names the region the pin sits in — feedback about the
 * pin, never the answer — and the second distinct wrong
 * region is the shell's reveal.
 *
 * Reduced motion: the pin jumps instead of travelling
 * (the stage root carries data-reduced and the stylesheet
 * drops the pin's transition). Touch targets are 48px;
 * the pin is a real button, so keyboard and screen-reader
 * players get the same puzzle.
 */
import { useRef, useState } from "react";
import "./stage.css";
import { classifyTexture, mixToPoint, pointToMix } from "../texture.ts";
import {
  STAGE_MIX,
  STAGE_TARGET,
  STAGE_TRIANGLE,
  START_MIX,
  formatMix,
  gridlinesFor,
  landingOutcome,
  movePin,
  wrongKey,
  type PinDirection,
} from "./soil-stage-data.ts";
import type { SoilMix, TextureClass } from "../texture.ts";

const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 240;
const DRAG_START_PX = 8;

type Phase = "aim" | "placed" | "won";

export function SoilStage({
  onCorrect,
  onWrong,
  reduced,
}: {
  onCorrect: () => void;
  onWrong: (value: string, revealAnswer?: string) => void;
  reduced: boolean;
}) {
  const [pinMix, setPinMix] = useState<SoilMix>(START_MIX);
  const [phase, setPhase] = useState<Phase>("aim");
  const [hint, setHint] = useState("");
  const [landedClass, setLandedClass] = useState<TextureClass | null>(null);
  const [dragging, setDragging] = useState(false);
  const seenWrongRef = useRef<Set<TextureClass>>(new Set());
  const revealedRef = useRef(false);
  const justDraggedRef = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const pinPoint = mixToPoint(pinMix, STAGE_TRIANGLE);
  const gridlines = gridlinesFor(STAGE_TRIANGLE);

  const place = (mix: SoilMix) => {
    if (phase !== "aim" || revealedRef.current) return;
    const landed = classifyTexture(mix.sand, mix.silt, mix.clay);
    const outcome = landingOutcome(landed, STAGE_TARGET, seenWrongRef.current);
    if (outcome === "correct") {
      setLandedClass(landed);
      setHint("");
      setPhase("placed");
      return;
    }
    seenWrongRef.current.add(landed);
    if (outcome === "reveal") {
      revealedRef.current = true;
      onWrong(wrongKey(landed), STAGE_TARGET);
      return;
    }
    setHint(`That spot is ${landed}. The mix needs a different corner of the triangle.`);
    onWrong(wrongKey(landed));
  };

  const mixFromClient = (clientX: number, clientY: number): SoilMix | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = ((clientX - rect.left) / rect.width) * VIEW_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * VIEW_HEIGHT;
    return pointToMix({ x, y }, STAGE_TRIANGLE);
  };

  const onPinPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setDragging(true);
    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) >= DRAG_START_PX) moved = true;
      if (!moved) return;
      const mix = mixFromClient(ev.clientX, ev.clientY);
      if (mix) setPinMix(mix);
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDragging(false);
      if (!moved) return;
      justDraggedRef.current = true;
      const mix = mixFromClient(ev.clientX, ev.clientY);
      if (mix) {
        setPinMix(mix);
        place(mix);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onPinClick = () => {
    // A drag that ends on the pin also fires click: the
    // release already placed, so the click must not place
    // twice. A plain tap places at the pin's spot.
    if (justDraggedRef.current) {
      justDraggedRef.current = false;
      return;
    }
    place(pinMix);
  };

  const onPinKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const direction = (
      {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
      } as Record<string, PinDirection>
    )[e.key];
    if (direction) {
      e.preventDefault();
      setPinMix((mix) => movePin(mix, direction));
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      place(pinMix);
    }
  };

  const onTriangleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const mix = mixFromClient(e.clientX, e.clientY);
    if (!mix) return;
    setPinMix(mix);
    place(mix);
  };

  const finish = () => {
    setPhase("won");
    onCorrect();
  };

  return (
    <div
      className="soil-stage"
      data-testid="soil-stage"
      data-phase={phase}
      data-dragging={dragging ? "true" : undefined}
      data-reduced={reduced ? "true" : undefined}
    >
      <p className="soil-say" data-testid="soil-say">
        A soil mix is {STAGE_MIX.sand}% sand, {STAGE_MIX.silt}% silt, and {STAGE_MIX.clay}% clay.
        Drag the pin onto the triangle where this mix belongs.
      </p>
      <p className="soil-readout" role="status" data-testid="soil-readout">
        Pin: {formatMix(pinMix)}
      </p>
      <div className="soil-board">
        <svg
          ref={svgRef}
          className="soil-triangle"
          viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="Texture triangle: clay at the top, sand at the bottom left, silt at the bottom right"
          onClick={onTriangleClick}
        >
          <polygon
            className="soil-triangle-fill"
            points={`${STAGE_TRIANGLE.top.x},${STAGE_TRIANGLE.top.y} ${STAGE_TRIANGLE.bottomLeft.x},${STAGE_TRIANGLE.bottomLeft.y} ${STAGE_TRIANGLE.bottomRight.x},${STAGE_TRIANGLE.bottomRight.y}`}
          />
          {gridlines.map((line, i) => (
            <line
              key={i}
              className="soil-grid"
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
            />
          ))}
          <polygon
            className="soil-triangle-edge"
            points={`${STAGE_TRIANGLE.top.x},${STAGE_TRIANGLE.top.y} ${STAGE_TRIANGLE.bottomLeft.x},${STAGE_TRIANGLE.bottomLeft.y} ${STAGE_TRIANGLE.bottomRight.x},${STAGE_TRIANGLE.bottomRight.y}`}
          />
          <text className="soil-corner" x={STAGE_TRIANGLE.top.x} y={STAGE_TRIANGLE.top.y - 6} textAnchor="middle">
            Clay
          </text>
          <text className="soil-corner" x={STAGE_TRIANGLE.bottomLeft.x} y={STAGE_TRIANGLE.bottomLeft.y + 20} textAnchor="middle">
            Sand
          </text>
          <text className="soil-corner" x={STAGE_TRIANGLE.bottomRight.x} y={STAGE_TRIANGLE.bottomRight.y + 20} textAnchor="middle">
            Silt
          </text>
        </svg>
        <button
          type="button"
          className="soil-pin"
          data-testid="soil-pin"
          style={{
            left: `${(pinPoint.x / VIEW_WIDTH) * 100}%`,
            top: `${(pinPoint.y / VIEW_HEIGHT) * 100}%`,
          }}
          aria-label={`Soil pin. ${formatMix(pinMix)}. Arrow keys move it, Enter places it.`}
          onPointerDown={onPinPointerDown}
          onClick={onPinClick}
          onKeyDown={onPinKeyDown}
        >
          <span className="soil-pin-dot" aria-hidden="true" />
        </button>
      </div>
      <p className="soil-hint" role="status" data-testid="soil-hint">
        {hint}
      </p>
      {phase === "placed" && landedClass ? (
        <div className="soil-placed" data-testid="soil-placed">
          <p>
            That spot is {landedClass} — the mix&apos;s home on the triangle.
          </p>
          <button type="button" className="soil-finish" data-testid="soil-finish" onClick={finish}>
            Finish
          </button>
        </div>
      ) : null}
      {phase === "won" ? (
        <div className="soil-win" data-testid="soil-win">
          <p>
            Found it: {STAGE_MIX.sand}% sand, {STAGE_MIX.silt}% silt, {STAGE_MIX.clay}% clay is{" "}
            {STAGE_TARGET}. The triangle&apos;s twelve regions are the twelve classes.
          </p>
        </div>
      ) : null}
    </div>
  );
}
