/**
 * FieldMapsFilm — module-owned clue picture per puzzle,
 * Water pattern. Draws the givens (contours, compass, ruler,
 * footprints); the answer is never drawn. Solved phase sets
 * a slow drift; reduced motion moves nothing.
 */
import "./film.css";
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

const INK = "#22303c";
const PAPER = "#fef3c7";
const BROWN = "#b45309";
const WATER = "#0284c7";
const GREEN = "#4da33a";
const RED = "#dc2626";

function Map({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <>
      <rect x="0" y="0" width="320" height="190" fill={PAPER} />
      {[52, 104, 156, 208, 260].map((x) => (
        <path key={x} d={`M${x} 0 V190`} stroke="#e7c46a" strokeWidth="1.5" />
      ))}
      {[38, 76, 114, 152].map((y) => (
        <path key={y} d={`M0 ${y} H320`} stroke="#e7c46a" strokeWidth="1.5" />
      ))}
      {children}
    </>
  );
}
function Contours({ cx = 160, cy = 96, n = 5, gap = 17, thickEvery = 0 }: {
  cx?: number; cy?: number; n?: number; gap?: number; thickEvery?: number;
}): React.ReactElement {
  return (
    <g fill="none" stroke={BROWN}>
      {Array.from({ length: n }, (_, i) => {
        const r = 16 + i * gap;
        const thick = thickEvery > 0 && i % thickEvery === thickEvery - 1;
        return (
          <ellipse key={i} cx={cx} cy={cy} rx={r * 1.35} ry={r * 0.82}
            strokeWidth={thick ? 5 : 2.2} className={thick ? "fmf-glow" : undefined} />
        );
      })}
      <path d={`M${cx - 13} ${cy + 8} L${cx} ${cy - 16} L${cx + 13} ${cy + 8} Z`} fill="#a16207" stroke={INK} strokeWidth="2" />
    </g>
  );
}
function Compass({ needle = -30, dashed = false }: { needle?: number; dashed?: boolean }): React.ReactElement {
  const rad = (needle * Math.PI) / 180;
  const x = 160 + Math.sin(rad) * 56;
  const y = 96 - Math.cos(rad) * 56;
  const bx = 160 - Math.sin(rad) * 56;
  const by = 96 + Math.cos(rad) * 56;
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <circle cx="160" cy="96" r="70" fill="#ffffff" />
      <path d="M160 34 L172 96 L160 158 L148 96 Z" fill="#e2e8f0" />
      <path d="M98 96 L160 84 L222 96 L160 108 Z" fill="#e2e8f0" />
      {dashed ? <path d={`M160 96 L${bx} ${by}`} stroke={RED} strokeWidth="5" strokeDasharray="8 6" className="fmf-glow" /> : null}
      <path d={`M160 96 L${x} ${y}`} stroke={RED} strokeWidth="6" />
      <circle cx="160" cy="96" r="7" fill={INK} />
      <text x="160" y="24" textAnchor="middle" fontSize="22" fontWeight="800" fill={INK}>N</text>
    </g>
  );
}

function Scene({ d }: { d: FieldMapsFilmDescription }): React.ReactElement {
  switch (d.scene) {
    case "contour-close":
      return (<Map>
        <Contours cx={128} cy={96} n={6} gap={13} />
        <path d="M216 168 L286 44 L306 168 Z" fill="#d8c9a8" stroke={INK} strokeWidth="2.5" />
        <path d="M238 168 L282 84 M258 168 L290 110" stroke={BROWN} strokeWidth="3" fill="none" className="fmf-glow" />
      </Map>);
    case "contour-interval":
      return (<Map>
        <Contours n={4} gap={24} />
        <rect x="196" y="34" width="62" height="28" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <text x="227" y="54" textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>120</text>
        <rect x="222" y="118" width="62" height="28" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2" />
        <text x="253" y="138" textAnchor="middle" fontSize="19" fontWeight="800" fill={INK}>100</text>
        <path d="M210 66 V112" stroke={RED} strokeWidth="5" className="fmf-glow" />
      </Map>);
    case "cardinal":
      return (<Map><g className="fmf-drift"><Compass needle={0} /></g></Map>);
    case "convert-ruler":
      return (<Map>
        <rect x="30" y="64" width="260" height="34" fill="#fde68a" stroke={INK} strokeWidth="2.5" />
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${42 + i * 20} 64 v${i % 3 === 0 ? 20 : 11}`} stroke={INK} strokeWidth="2.4" />
        ))}
        <rect x="30" y="118" width="260" height="34" fill="#bfdbfe" stroke={INK} strokeWidth="2.5" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${42 + i * 30} 152 v-${i % 2 === 0 ? 20 : 11}`} stroke={INK} strokeWidth="2.4" />
        ))}
        <path d="M30 106 H290" stroke={RED} strokeWidth="4" strokeDasharray="8 6" className="fmf-glow" />
      </Map>);
    case "map-ruler":
      return (<Map>
        <Contours cx={104} cy={92} n={4} gap={20} />
        <path d="M36 162 C 110 128 190 150 286 84" fill="none" stroke={RED} strokeWidth="5" strokeDasharray="11 8" className="fmf-drift" />
        <g transform="rotate(-14 170 128)">
          <rect x="62" y="114" width="216" height="30" fill="#fde68a" stroke={INK} strokeWidth="2.5" />
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M${76 + i * 20} 114 v${i % 5 === 0 ? 19 : 10}`} stroke={INK} strokeWidth="2.4" />
          ))}
        </g>
      </Map>);
    case "back-azimuth":
      return (<Map><Compass needle={270} dashed /></Map>);
    case "elevation-gain":
      return (<Map>
        <Contours cx={170} cy={100} n={5} gap={19} />
        <path d="M52 164 C 110 140 150 116 172 96" fill="none" stroke={RED} strokeWidth="6" strokeDasharray="10 7" className="fmf-drift" />
        <circle cx="52" cy="164" r="8" fill={GREEN} stroke={INK} strokeWidth="2" />
        <path d="M172 96 v-34 M172 62 l30 9 l-30 9" fill={RED} stroke={INK} strokeWidth="2" />
        <text x="52" y="186" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>860</text>
        <text x="196" y="52" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK}>1,100</text>
      </Map>);
    case "valley-v":
      return (<Map>
        {[0,1,2,3].map((i) => (
          <path key={i} d={`M${26 + i * 8} ${34 + i * 10} L160 ${118 - i * 16} L${294 - i * 8} ${34 + i * 10}`}
            fill="none" stroke={BROWN} strokeWidth="3" />
        ))}
        <path d="M160 176 V104" stroke={WATER} strokeWidth="9" fill="none" className="fmf-drift" />
        <path d="M146 122 l14 -18 l14 18" fill="none" stroke={WATER} strokeWidth="6" />
      </Map>);
    case "pacing":
      return (<Map>
        <path d="M0 150 Q 110 132 320 146 V190 H0 Z" fill="#bbf7d0" />
        {[0,1,2,3,4,5].map((i) => (
          <g key={i} transform={`translate(${44 + i * 46} ${150 - (i % 2) * 22}) rotate(${i % 2 ? 14 : -14})`}>
            <ellipse cx="0" cy="0" rx="10" ry="17" fill="#8a5a33" stroke={INK} strokeWidth="2" />
            <ellipse cx="0" cy="20" rx="8" ry="7" fill="#8a5a33" stroke={INK} strokeWidth="2" />
          </g>
        ))}
        <path d="M36 104 H292" stroke={RED} strokeWidth="4" strokeDasharray="9 7" className="fmf-drift" />
        <text x="164" y="88" textAnchor="middle" fontSize="21" fontWeight="800" fill={INK}>40 paces</text>
      </Map>);
    case "acre-thermo":
      return (<Map>
        <rect x="42" y="42" width="128" height="112" fill="#86efac" stroke={INK} strokeWidth="3" />
        <path d="M42 98 H170 M106 42 V154" stroke={GREEN} strokeWidth="3" />
        <path d="M238 154 V52" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M238 154 V84" stroke={RED} strokeWidth="8" strokeLinecap="round" className="fmf-glow" />
        <circle cx="238" cy="162" r="17" fill={RED} stroke={INK} strokeWidth="2.5" />
        {[64, 88, 112, 136].map((y) => <path key={y} d={`M252 ${y} h18`} stroke={INK} strokeWidth="3" />)}
        <path d="M196 168 Q 238 156 292 168" fill="none" stroke={WATER} strokeWidth="7" className="fmf-drift" />
      </Map>);
    case "slope":
      return (<Map>
        <path d="M44 164 L244 52 L244 164 Z" fill="#bbf7d0" stroke={INK} strokeWidth="3" />
        <path d="M44 164 H244" stroke={RED} strokeWidth="6" className="fmf-glow" />
        <path d="M244 164 V52" stroke={WATER} strokeWidth="6" className="fmf-glow" />
        <text x="140" y="186" textAnchor="middle" fontSize="19" fontWeight="800" fill={RED}>run</text>
        <text x="272" y="112" textAnchor="middle" fontSize="19" fontWeight="800" fill={WATER}>rise</text>
        <path d="M196 52 l14 -22 l14 22 Z" fill="#2e7d4f" stroke={INK} strokeWidth="2" />
      </Map>);
    case "chains":
      return (<Map>
        <path d="M0 142 Q 110 126 320 140 V190 H0 Z" fill="#bbf7d0" />
        {[0,1,2,3,4,5,6,7].map((i) => (
          <ellipse key={i} cx={52 + i * 31} cy={112 + Math.sin(i * 1.2) * 7} rx="17" ry="10"
            fill="none" stroke={i % 2 ? "#64748b" : INK} strokeWidth="5"
            transform={`rotate(${i % 2 ? 24 : -24} ${52 + i * 31} ${112 + Math.sin(i * 1.2) * 7})`} className="fmf-glow" />
        ))}
        <path d="M36 112 V164 M284 112 V164" stroke="#8a5a33" strokeWidth="7" />
        <path d="M36 82 H284" stroke={RED} strokeWidth="4" strokeDasharray="9 7" className="fmf-drift" />
      </Map>);
    default:
      return <Map>{null}</Map>;
  }
}

export function FieldMapsFilm({
  description, phase, reduced, itemId,
}: {
  description: FieldMapsFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
  itemId?: string;
}): React.ReactElement {
  const label = phase === "solved" ? description.labelSolved : description.labelSetup;
  const plate = itemId ? PLATES[itemId] : undefined;
  if (plate) return <img src={plate} alt={label} width={640} height={380} loading="lazy" className={`fmf-film${phase === "solved" ? " fmf-solved" : ""}${reduced ? " fmf-reduced" : ""}`} />;
  return (
    <svg viewBox="0 0 320 190" role="img" aria-label={label}
      className={`fmf-film${phase === "solved" ? " fmf-solved" : ""}${reduced ? " fmf-reduced" : ""}`}>
      <Scene d={description} />
    </svg>
  );
}
