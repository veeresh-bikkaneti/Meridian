/**
 * MentalMathFilm — module-owned clue picture per puzzle,
 * Water pattern. Draws only the givens (the shells, the
 * staircase, the split digits); the answer is never drawn.
 * Numbers shown are the question's own givens. Solved phase
 * sets a slow drift; reduced motion moves nothing.
 */
import "./film.css";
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

const INK = "#22303c";
const PAPER = "#fff7e0";
const ACCENT = "#f59e0b";
const BLUE = "#3b82f6";
const GREEN = "#22c55e";
const PINK = "#f472b6";

function Frame({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <>
      <rect x="0" y="0" width="320" height="190" fill={PAPER} />
      <circle cx="290" cy="28" r="15" fill="#fde047" stroke={INK} strokeWidth="2" />
      {children}
    </>
  );
}
function Num({ x, y, s, size = 30, fill = INK }: { x: number; y: number; s: string; size?: number; fill?: string }): React.ReactElement {
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="800" fill={fill} fontFamily="inherit">{s}</text>;
}
function Shell({ x, y }: { x: number; y: number }): React.ReactElement {
  return (
    <g stroke={INK} strokeWidth="2">
      <path d={`M${x - 14} ${y + 8} Q ${x} ${y - 18} ${x + 14} ${y + 8} Z`} fill="#fda4af" />
      <path d={`M${x} ${y - 14} V${y + 8} M${x - 8} ${y - 8} L${x - 5} ${y + 8} M${x + 8} ${y - 8} L${x + 5} ${y + 8}`} fill="none" />
    </g>
  );
}

function Scene({ d }: { d: MentalMathFilmDescription }): React.ReactElement {
  switch (d.scene) {
    case "percent-shells":
      return (<Frame>
        {[0,1,2,3].map((r) => [0,1,2,3,4].map((k) => <Shell key={`${r}-${k}`} x={52 + k * 34} y={66 + r * 30} />))}
        <rect x="222" y="52" width="76" height="104" rx="8" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        {[0,1,2,3,4,5,6,7,8,9].map((i) => (
          <rect key={i} x="228" y={58 + i * 9.4} width="64" height="7.6" fill={i === 0 ? ACCENT : "#e2e8f0"} className={i === 0 ? "mmf-glow" : undefined} />
        ))}
        <Num x={118} y={40} s={`${d.pct} of ${d.total}`} size={24} />
      </Frame>);
    case "staircase":
      return (<Frame>
        {[0,1,2,3,4].map((i) => (
          <g key={i}>
            <rect x={36 + i * 52} y={150 - i * 26} width="52" height={26 + i * 26} fill={[PINK,ACCENT,GREEN,BLUE,"#a78bfa"][i]} stroke={INK} strokeWidth="2.5" />
            <Num x={62 + i * 52} y={140 - i * 26} s={String([121,144,169,196,225][i])} size={17} fill="#ffffff" />
          </g>
        ))}
        <path className="mmf-drift" d="M44 128 L268 24" stroke={INK} strokeWidth="3" strokeDasharray="7 7" fill="none" />
        <Num x={292} y={52} s="?" size={34} fill={ACCENT} />
      </Frame>);
    case "walk-point":
      return (<Frame>
        <Num x={160} y={86} s={d.total} size={58} />
        <circle className="mmf-drift" cx="226" cy="88" r="11" fill={ACCENT} stroke={INK} strokeWidth="2.5" />
        <path d="M96 122 H240 M226 112 l12 10 l-12 10" fill="none" stroke={INK} strokeWidth="3" />
        {[0,1,2].map((i) => <circle key={i} cx={120 + i * 44} cy="146" r="5" fill={BLUE} />)}
        <Num x={160} y={44} s={d.pct} size={28} fill={BLUE} />
      </Frame>);
    case "split-eleven": {
      const [a, b] = [d.n[0], d.n[1]];
      return (<Frame>
        <Num x={76} y={108} s={a} size={64} fill={BLUE} />
        <rect x="128" y="58" width="64" height="64" rx="10" fill="#ffffff" stroke={ACCENT} strokeWidth="4" strokeDasharray="8 6" className="mmf-glow" />
        <Num x={160} y={104} s="+" size={40} fill={ACCENT} />
        <Num x={244} y={108} s={b} size={64} fill={PINK} />
        <path d="M96 140 Q 160 166 224 140" fill="none" stroke={INK} strokeWidth="3" />
        <Num x={160} y={44} s="× 11" size={28} />
      </Frame>);
    }
    case "halve-ten":
      return (<Frame>
        <rect x="36" y="66" width="118" height="44" rx="8" fill={BLUE} stroke={INK} strokeWidth="2.5" />
        <rect x="166" y="66" width="118" height="44" rx="8" fill="#93c5fd" stroke={INK} strokeWidth="2.5" />
        <path d="M160 52 V126" stroke={ACCENT} strokeWidth="5" strokeDasharray="7 6" />
        <Num x={160} y={44} s={d.n} size={32} />
        <Num x={95} y={96} s="½" size={30} fill="#ffffff" /><Num x={225} y={96} s="½" size={30} fill="#ffffff" />
        <Num x={160} y={158} s="× 10" size={30} fill={GREEN} />
      </Frame>);
    case "ends-five":
      return (<Frame>
        <rect x="76" y="34" width="132" height="132" fill={GREEN} stroke={INK} strokeWidth="3" />
        <rect x="208" y="34" width="36" height="132" fill="#bbf7d0" stroke={INK} strokeWidth="2.5" />
        <rect x="76" y="166" width="168" height="0" fill="none" />
        <Num x={142} y={112} s={d.n} size={44} fill="#ffffff" />
        <circle className="mmf-drift" cx="262" cy="150" r="24" fill={ACCENT} stroke={INK} strokeWidth="2.5" />
        <Num x={262} y={160} s="25" size={22} fill="#ffffff" />
      </Frame>);
    case "ticket-base":
      return (<Frame>
        <path d="M36 52 H284" stroke={INK} strokeWidth="3" strokeDasharray="8 6" />
        <Num x={160} y={40} s={`base ${d.base}`} size={22} fill={BLUE} />
        <rect x="52" y="72" width="96" height="72" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <rect x="172" y="72" width="96" height="72" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <Num x={100} y={120} s={d.a} size={40} /><Num x={220} y={120} s={d.b} size={40} />
        <Num x={160} y={118} s="×" size={34} fill={ACCENT} />
        <path className="mmf-drift" d="M100 72 V56 M220 72 V56" stroke={ACCENT} strokeWidth="4" />
      </Frame>);
    case "expansion":
      return (<Frame>
        <rect x="70" y="42" width="120" height="84" fill={BLUE} stroke={INK} strokeWidth="2.5" />
        <rect x="190" y="42" width="62" height="84" fill={PINK} stroke={INK} strokeWidth="2.5" />
        <rect x="70" y="126" width="120" height="42" fill={GREEN} stroke={INK} strokeWidth="2.5" />
        <rect x="190" y="126" width="62" height="42" fill={ACCENT} stroke={INK} strokeWidth="2.5" />
        <Num x={130} y={94} s="10·10" size={22} fill="#ffffff" />
        <Num x={161} y={30} s="(10 + a)(10 + b)" size={24} />
      </Frame>);
    case "make-nine":
      return (<Frame>
        {[0,1,2,3,4,5,6,7,8].map((r) => [0,1,2,3,4,5,6].map((k) => (
          <circle key={`${r}-${k}`} cx={86 + k * 25} cy={38 + r * 16} r="6.5" fill={r === 8 ? ACCENT : BLUE} stroke={INK} strokeWidth="1.5" />
        )))}
        <Num x={160} y={184} s={`9 × ${d.n}`} size={26} />
      </Frame>);
    case "double-double":
      return (<Frame>
        {[1,2,4].map((rows, ri) => [0,1,2,3,4,5].map((k) => (
          <circle key={`${ri}-${k}`} cx={66 + k * 38} cy={52 + ri * 48} r="13" fill={[BLUE,GREEN,ACCENT][ri]} stroke={INK} strokeWidth="2" />
        )))}
        <path className="mmf-drift" d="M286 44 v96 M276 128 l10 14 l10 -14" fill="none" stroke={INK} strokeWidth="3" />
        <Num x={160} y={32} s={`4 × ${d.n}`} size={26} />
      </Frame>);
    case "friend-hundred":
      return (<Frame>
        {[0,1,2,3,4,5,6,7,8,9].map((r) => [0,1,2,3,4,5,6,7,8,9].map((k) => {
          const filled = r * 10 + k < Number(d.n);
          return <rect key={`${r}-${k}`} x={86 + k * 16} y={26 + r * 15} width="13" height="12" rx="3"
            fill={filled ? BLUE : "#ffffff"} stroke={filled ? INK : ACCENT} strokeWidth="1.6" className={filled ? undefined : "mmf-glow"} />;
        }))}
        <Num x={160} y={186} s={`${d.n} + ? = 100`} size={24} />
      </Frame>);
    case "almost-hundred":
      return (<Frame>
        {[0,1,2,3].map((r) => [0,1,2,3,4,5,6,7,8,9].map((k) => (
          <circle key={`${r}-${k}`} cx={44 + k * 26} cy={62 + r * 30} r="9" fill={GREEN} stroke={INK} strokeWidth="1.6" />
        )))}
        <g className="mmf-drift">
          <circle cx="282" cy="44" r="15" fill={PINK} stroke={INK} strokeWidth="2.5" />
          <Num x={282} y={52} s="−1" size={18} fill="#ffffff" />
        </g>
        <Num x={140} y={38} s={`99 × ${d.n}`} size={28} />
      </Frame>);
    case "digit-sum":
      return (<Frame>
        {[0,1,2].map((i) => (
          <g key={i}>
            <circle cx={76 + i * 84} cy="76" r="24" fill={[PINK,ACCENT,BLUE][i]} stroke={INK} strokeWidth="2.5" />
            <circle cx={68 + i * 84} cy="70" r="3.4" fill={INK} /><circle cx={84 + i * 84} cy="70" r="3.4" fill={INK} />
            <path d={`M${66 + i * 84} 86 Q ${76 + i * 84} 94 ${86 + i * 84} 86`} fill="none" stroke={INK} strokeWidth="3" />
          </g>
        ))}
        {[0,1,2,3,4,5,6,7,8,9,10,11].map((k) => (
          <circle key={k} cx={66 + k * 17} cy={142 + (k % 2) * 16} r="7" fill="#fde047" stroke={INK} strokeWidth="1.6" />
        ))}
        <Num x={160} y={40} s="4,731" size={30} />
      </Frame>);
    case "crosswise":
      return (<Frame>
        <Num x={110} y={76} s={d.a} size={54} fill={BLUE} />
        <Num x={110} y={142} s={d.b} size={54} fill={PINK} />
        <path className="mmf-drift" d="M196 52 L268 128 M268 52 L196 128" stroke={ACCENT} strokeWidth="6" fill="none" />
        <Num x={160} y={112} s="×" size={36} />
      </Frame>);
    case "square-near":
      return (<Frame>
        <rect x="76" y="26" width="168" height="150" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="8 6" />
        <rect x="76" y="42" width="152" height="134" fill={BLUE} stroke={INK} strokeWidth="2.5" />
        <rect x="228" y="26" width="16" height="16" fill={ACCENT} className="mmf-glow" />
        <Num x={152} y={118} s={d.n} size={46} fill="#ffffff" />
        <Num x={160} y={188} s="× itself" size={20} />
      </Frame>);
    case "percent-swap":
      return (<Frame>
        <rect x="44" y="52" width="232" height="36" rx="9" fill={BLUE} stroke={INK} strokeWidth="2.5" />
        <rect x="44" y="52" width="19" height="36" rx="9" fill={ACCENT} />
        <rect x="44" y="116" width="232" height="36" rx="9" fill={GREEN} stroke={INK} strokeWidth="2.5" />
        <rect x="44" y="116" width="37" height="36" rx="9" fill={ACCENT} />
        <Num x={196} y={78} s={`${d.pct} of ${d.total}`} size={24} fill="#ffffff" />
        <path className="mmf-drift" d="M292 70 q22 32 0 64 M282 122 l10 14 l10 -14" fill="none" stroke={INK} strokeWidth="3" />
        <Num x={160} y={180} s="swap!" size={24} fill={PINK} />
      </Frame>);
  }
}

export function MentalMathFilm({
  description, phase, reduced, itemId,
}: {
  description: MentalMathFilmDescription;
  phase: "setup" | "solved";
  reduced: boolean;
  itemId?: string;
}): React.ReactElement {
  const label = phase === "solved" ? description.labelSolved : description.labelSetup;
  const plate = itemId ? PLATES[itemId] : undefined;
  if (plate) return <img src={plate} alt={label} width={640} height={380} loading="lazy" className={`mmf-film${phase === "solved" ? " mmf-solved" : ""}${reduced ? " mmf-reduced" : ""}`} />;
  return (
    <svg viewBox="0 0 320 190" role="img" aria-label={label}
      className={`mmf-film${phase === "solved" ? " mmf-solved" : ""}${reduced ? " mmf-reduced" : ""}`}>
      <Scene d={description} />
    </svg>
  );
}
