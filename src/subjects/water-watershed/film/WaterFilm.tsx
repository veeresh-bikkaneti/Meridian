/**
 * WaterFilm — the module-owned clue film for Water &
 * Watershed. One inline SVG per description, drawn in the
 * same ink-line style as the shared clue scenes (dark ink
 * strokes, still water, no digits, no words inside the
 * drawing). The film is answer-blind by construction: it
 * draws only the question's givens — the creek shows three
 * stretches and no readings, the join shows stream widths
 * and never an order number, the gauge shows a jar, a strip
 * or a meter with no digits.
 *
 * The solved phase only sets the water flowing (a slow CSS
 * keyframe on the water paths); it never adds the answer.
 * With `reduced`, nothing moves at all. Nothing flashes:
 * the flow is one slow dash cycle, far under three times
 * a second.
 *
 * Drawn only through the case config's scene hook, which
 * the registry reaches through the subject module's lazy
 * load() — so it rides the lazy subjects chunk, never the
 * entry.
 */
import "./film.css";
import { FieldPlate } from "../../kit/FieldPlate.tsx";
import dividePlate from "./plates/watershed-divide.webp";
import rainPathPlate from "./plates/rain-path.webp";
import streamOrderFirstPlate from "./plates/stream-order-first.webp";
import cloudyPlate from "./plates/cloudy.webp";
import detectiveField from "./plates/detective-field.webp";
import detectiveRoadPlate from "./plates/detective-road.webp";
import streamOrderUnequalPlate from "./plates/stream-order-unequal.webp";
import streamOrderThreeLevelPlate from "./plates/stream-order-three-level.webp";
import twoOutletsPlate from "./plates/two-outlets.webp";
import phPlate from "./plates/ph.webp";
import oxygenPlate from "./plates/oxygen.webp";
import detectiveConstructionPlate from "./plates/detective-construction.webp";
import detentionPlate from "./plates/detention.webp";
import bufferPlate from "./plates/buffer.webp";
import coverCropsPlate from "./plates/cover-crops.webp";
import detentionWetlandPlate from "./plates/detention-wetland.webp";
import fishBassPlate from "./plates/fish-bass.webp";
import fishBluegillPlate from "./plates/fish-bluegill.webp";
import fishCatfishPlate from "./plates/fish-catfish.webp";
import fishPallidSturgeonPlate from "./plates/fish-pallid-sturgeon.webp";
import fishTroutPlate from "./plates/fish-trout.webp";
import groundwaterWellPlate from "./plates/groundwater-well.webp";
import macroCaddisflyPlate from "./plates/macro-caddisfly.webp";
import macroDragonflyPlate from "./plates/macro-dragonfly.webp";
import macroKicknetPlate from "./plates/macro-kicknet.webp";
import macroMayflyPlate from "./plates/macro-mayfly.webp";
import macroSnailPlate from "./plates/macro-snail.webp";
import macroStoneflyPlate from "./plates/macro-stonefly.webp";
import ogallalaIrrigationPlate from "./plates/ogallala-irrigation.webp";
import platteRiverPlate from "./plates/platte-river.webp";
import probeTestingPlate from "./plates/probe-testing.webp";
import rifflePoolPlate from "./plates/riffle-pool.webp";
import riparianBufferPlate from "./plates/riparian-buffer.webp";
import runoffRainPlate from "./plates/runoff-rain.webp";
import sandhillsLakePlate from "./plates/sandhills-lake.webp";
import streamBankErosionPlate from "./plates/stream-bank-erosion.webp";
import turbidityJarPlate from "./plates/turbidity-jar.webp";
import watershedAerialPlate from "./plates/watershed-aerial.webp";
import wetlandCattailsPlate from "./plates/wetland-cattails.webp";
import wetlandRainwaterBasinPlate from "./plates/wetland-rainwater-basin.webp";
const PLATES: Record<string, string> = {
  "water-watershed:watershed:divide": dividePlate,
  "water-watershed:watershed:rain-path": rainPathPlate,
  "water-watershed:stream-order:first": streamOrderFirstPlate,
  "water-watershed:readings:cloudy": cloudyPlate,
  "water-watershed:detective:field": detectiveField,
  "water-watershed:detective:road": detectiveRoadPlate,
  "water-watershed:stream-order:unequal": streamOrderUnequalPlate,
  "water-watershed:stream-order:three-level": streamOrderThreeLevelPlate,
  "water-watershed:watershed:two-outlets": twoOutletsPlate,
  "water-watershed:readings:ph": phPlate,
  "water-watershed:readings:oxygen": oxygenPlate,
  "water-watershed:detective:construction": detectiveConstructionPlate,
  "water-watershed:stewardship:detention": detentionPlate,
  "water-watershed:stewardship:buffer": bufferPlate,
  "water-watershed:pollution-ogallala:5": coverCropsPlate,
  "water-watershed:streams-wetlands:1": detentionWetlandPlate,
  "water-watershed:fish:1": fishBassPlate,
  "water-watershed:fish:3": fishBluegillPlate,
  "water-watershed:fish:2": fishCatfishPlate,
  "water-watershed:fish:4": fishPallidSturgeonPlate,
  "water-watershed:fish:5": fishTroutPlate,
  "water-watershed:streams-wetlands:4": groundwaterWellPlate,
  "water-watershed:macroinvertebrates:6": macroCaddisflyPlate,
  "water-watershed:macroinvertebrates:7": macroDragonflyPlate,
  "water-watershed:monitoring-policy:6": macroKicknetPlate,
  "water-watershed:macroinvertebrates:1": macroMayflyPlate,
  "water-watershed:macroinvertebrates:3": macroSnailPlate,
  "water-watershed:macroinvertebrates:2": macroStoneflyPlate,
  "water-watershed:pollution-ogallala:7": ogallalaIrrigationPlate,
  "water-watershed:watersheds:4": platteRiverPlate,
  "water-watershed:quality:4": probeTestingPlate,
  "water-watershed:streams-wetlands:6": rifflePoolPlate,
  "water-watershed:pollution-ogallala:6": riparianBufferPlate,
  "water-watershed:watersheds:6": runoffRainPlate,
  "water-watershed:watersheds:7": sandhillsLakePlate,
  "water-watershed:streams-wetlands:7": streamBankErosionPlate,
  "water-watershed:quality:5": turbidityJarPlate,
  "water-watershed:watersheds:1": watershedAerialPlate,
  "water-watershed:streams-wetlands:8": wetlandCattailsPlate,
  "water-watershed:streams-wetlands:5": wetlandRainwaterBasinPlate,
};
import type { WaterFilmDescription } from "../scenes.ts";

const SOLVED_ONLY_PLATES = new Set([
  "water-watershed:fish:1",
  "water-watershed:fish:2",
  "water-watershed:fish:3",
  "water-watershed:fish:4",
  "water-watershed:fish:5",
  "water-watershed:macroinvertebrates:1",
  "water-watershed:macroinvertebrates:2",
  "water-watershed:macroinvertebrates:6",
]);

const INK = "#22303c";
const WATER = "#9fd3e8";
const GROUND = "#d8c9a8";

function CreekFilm(): React.ReactElement {
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <path d="M20 60 C 90 40, 140 80, 200 60 S 280 40, 300 60" />
      <path d="M20 130 C 90 110, 140 150, 200 130 S 280 110, 300 130" />
      <path className="ww-flow" d="M20 95 C 80 70, 120 120, 180 95 S 280 70, 300 95" stroke={WATER} strokeWidth="5" />
      <circle cx="70" cy="93" r="5" fill={INK} stroke="none" />
      <circle cx="160" cy="98" r="5" fill={INK} stroke="none" />
      <circle cx="250" cy="88" r="5" fill={INK} stroke="none" />
    </g>
  );
}

function DivideFilm(): React.ReactElement {
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <path d="M160 25 L 55 155 L 265 155" />
      <path d="M160 25 L 160 155" strokeDasharray="4 6" />
      <path d="M95 40 l -6 14 M 115 30 l -6 14" />
      <path d="M205 30 l -6 14 M 225 40 l -6 14" />
      <path className="ww-flow" d="M95 120 C 85 135, 75 145, 70 160" stroke={WATER} strokeWidth="4" />
      <path className="ww-flow" d="M225 120 C 235 135, 245 145, 250 160" stroke={WATER} strokeWidth="4" />
      <path d="M70 160 h 40 M 210 160 h 40" />
    </g>
  );
}

function RunoffFilm(): React.ReactElement {
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <rect x="20" y="60" width="120" height="70" />
      <path d="M40 40 l -5 12 M 70 35 l -5 12 M 100 40 l -5 12" />
      <path className="ww-flow" d="M30 100 h 90" stroke={WATER} strokeWidth="4" />
      <circle cx="150" cy="100" r="8" />
      <path d="M180 60 C 220 75, 260 75, 300 60" />
      <path d="M180 130 C 220 115, 260 115, 300 130" />
      <path d="M210 40 l -5 12 M 250 35 l -5 12 M 290 40 l -5 12" />
      <path d="M210 85 v 25 M 250 85 v 25 M 290 85 v 25" />
    </g>
  );
}

function JoinFilm({
  left,
  right,
  junctions,
}: {
  left: "thin" | "wide";
  right: "thin" | "wide";
  junctions: 1 | 2;
}): React.ReactElement {
  const leftWidth = left === "wide" ? 6 : 2.5;
  const rightWidth = right === "wide" ? 6 : 2.5;
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      {junctions === 2 ? (
        <>
          <path d="M70 25 C 90 60, 120 70, 160 95" strokeWidth={leftWidth} />
          <path d="M250 25 C 230 60, 200 70, 160 95" strokeWidth={rightWidth} />
          <path d="M290 60 C 260 100, 220 120, 160 140" strokeWidth="2.5" />
          <path className="ww-flow" d="M160 95 C 160 120, 160 130, 160 140" stroke={WATER} strokeWidth="5" />
          <path className="ww-flow" d="M160 140 L 160 175" stroke={WATER} strokeWidth="5" />
        </>
      ) : (
        <>
          <path d="M70 25 C 90 70, 120 90, 160 115" strokeWidth={leftWidth} />
          <path d="M250 25 C 230 70, 200 90, 160 115" strokeWidth={rightWidth} />
          <path className="ww-flow" d="M160 115 L 160 175" stroke={WATER} strokeWidth="5" />
        </>
      )}
    </g>
  );
}

function GaugeFilm({ reading }: { reading: "cloudy" | "ph" | "oxygen" }): React.ReactElement {
  if (reading === "cloudy") {
    return (
      <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
        <path d="M120 45 h 80 v 105 a 10 10 0 0 1 -10 10 h -60 a 10 10 0 0 1 -10 -10 z" />
        <path className="ww-flow" d="M125 80 C 145 72, 175 88, 195 80" stroke={WATER} strokeWidth="4" />
        <circle cx="145" cy="110" r="3" fill={INK} stroke="none" />
        <circle cx="170" cy="130" r="3" fill={INK} stroke="none" />
        <circle cx="155" cy="145" r="3" fill={INK} stroke="none" />
      </g>
    );
  }
  if (reading === "ph") {
    return (
      <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
        <rect x="40" y="80" width="240" height="34" />
        <path d="M120 80 v 34 M 200 80 v 34" />
        <path d="M120 60 L 132 78 L 108 78 Z" fill={INK} stroke="none" />
        <path d="M40 130 h 240" strokeDasharray="4 6" />
      </g>
    );
  }
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <circle cx="160" cy="100" r="58" />
      <path d="M160 100 L 118 138" strokeWidth="4" />
      <path d="M160 48 v 10 M 108 100 h 10 M 212 100 h -10" />
      <circle cx="160" cy="100" r="5" fill={INK} stroke="none" />
    </g>
  );
}

function BasinFilm(): React.ReactElement {
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <path d="M40 55 L 40 125 Q 160 170, 280 125 L 280 55" />
      <path className="ww-flow" d="M55 95 C 110 85, 210 105, 265 95" stroke={WATER} strokeWidth="4" />
      <path d="M280 110 h 25 M 292 103 l 13 7 l -13 7" />
      <path d="M60 35 l -5 12 M 90 30 l -5 12 M 120 35 l -5 12" />
    </g>
  );
}

function BufferFilm(): React.ReactElement {
  return (
    <g fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <path d="M20 45 h 280 M 20 70 h 280" />
      <path d="M40 82 l 20 28 M 90 82 l 20 28 M 140 82 l 20 28 M 190 82 l 20 28 M 240 82 l 20 28" />
      <path d="M20 110 h 280" />
      <path className="ww-flow" d="M20 150 C 80 135, 140 165, 200 150 S 280 135, 300 150" stroke={WATER} strokeWidth="5" />
      <path d="M60 60 v 10 M 110 60 v 10" />
    </g>
  );
}

export function WaterFilm({
  description,
  phase,
  reduced,
  itemId,
}: {
  description: WaterFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
  itemId?: string;
}): React.ReactElement {
  const label = phase === "solved" ? description.labelSolved : description.labelSetup;
  // Identification plates picture the answer species/order, so
  // they wait for the solved phase; setup draws the scene.
  const solvedOnly = itemId !== undefined && SOLVED_ONLY_PLATES.has(itemId);
  const plate = itemId && (!solvedOnly || phase === "solved") ? PLATES[itemId] : undefined;
  if (plate) {
    return (
      <FieldPlate src={plate} labelSetup={description.labelSetup}
        labelSolved={description.labelSolved} phase={phase}
        reduced={reduced} classPrefix="ww" />
    );
  }
  const className = `ww-film${phase === "solved" ? " ww-solved" : ""}${reduced ? " ww-reduced" : ""}`;
  return (
    <svg viewBox="0 0 320 190" role="img" aria-label={label} className={className}>
      <rect x="0" y="0" width="320" height="190" fill={GROUND} opacity="0.25" stroke="none" />
      {description.scene === "creek" ? <CreekFilm /> : null}
      {description.scene === "divide" ? <DivideFilm /> : null}
      {description.scene === "runoff" ? <RunoffFilm /> : null}
      {description.scene === "join" ? (
        <JoinFilm left={description.left} right={description.right} junctions={description.junctions} />
      ) : null}
      {description.scene === "gauge" ? <GaugeFilm reading={description.reading} /> : null}
      {description.scene === "basin" ? <BasinFilm /> : null}
      {description.scene === "buffer" ? <BufferFilm /> : null}
    </svg>
  );
}
