/**
 * Animated flow diagram — warm illustrated scene cards (raindrop,
 * stream, fish and leaf characters drawn as SVG shapes with
 * gradients and soft shadows; no emoji nodes) reveal one cause at
 * a time, earlier steps stay visible. Step labels sit in pills
 * below their card so they never overlap the art. Play/Pause/
 * Replay plus manual stepping; reduced motion gets a static
 * diagram with the same captions and a text list of the chain.
 */
import { useEffect, useRef, useState } from "react";
import { edgeKey, type DiagramArt, type FlowDiagram as Diagram } from "./diagrams.ts";

const STEP_MS = 2600;
const LABEL_LINE_CHARS = 15;
const CARD_W = 100;
const CARD_H = 64;
function wrapLabel(label: string): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of label.split(" ")) {
    if (current && current.length + word.length + 1 > LABEL_LINE_CHARS) {
      lines.push(current); current = word;
    } else { current = current ? `${current} ${word}` : word; }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

/** Smiling face shared by the scene characters. */
function Face(props: { x?: number; y?: number; s?: number }): React.ReactElement {
  const { x = 0, y = 0, s = 1 } = props;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-6" cy="-2" r="2.4" fill="#17303f" />
      <circle cx="6" cy="-2" r="2.4" fill="#17303f" />
      <circle cx="-5.2" cy="-2.8" r="0.8" fill="#ffffff" />
      <circle cx="6.8" cy="-2.8" r="0.8" fill="#ffffff" />
      <path d="M-4 3 Q0 7 4 3" fill="none" stroke="#17303f" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="-11" cy="3" r="3" fill="#fda4af" opacity="0.75" />
      <circle cx="11" cy="3" r="3" fill="#fda4af" opacity="0.75" />
    </g>
  );
}

const dropPath = "M0 -24 C 9 -12 16 -4 16 5 A 16 15 0 1 1 -16 5 C -16 -4 -9 -12 0 -24 Z";
function Drop(props: { x?: number; y?: number; s?: number; sad?: boolean }): React.ReactElement {
  return (
    <g transform={`translate(${props.x ?? 0} ${props.y ?? 0}) scale(${props.s ?? 1})`}>
      <path d={dropPath} fill="url(#ww-art-drop)" stroke="#0369a1" strokeWidth="1.6" />
      <ellipse cx="-6" cy="-4" rx="3.4" ry="6" fill="#ffffff" opacity="0.65" transform="rotate(-18 -6 -4)" />
      {props.sad ? (
        <g>
          <circle cx="-6" cy="4" r="2.2" fill="#17303f" /><circle cx="6" cy="4" r="2.2" fill="#17303f" />
          <path d="M-4 13 Q0 9 4 13" fill="none" stroke="#17303f" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ) : <Face y={5} />}
    </g>
  );
}
function Fish(props: { x?: number; y?: number; sad?: boolean }): React.ReactElement {
  return (
    <g transform={`translate(${props.x ?? 0} ${props.y ?? 0})`}>
      <path d="M14 0 L30 -13 Q26 0 30 13 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />
      <ellipse cx="-2" cy="0" rx="21" ry="13" fill="url(#ww-art-fish)" stroke="#b45309" strokeWidth="1.4" />
      <path d="M-4 -12 Q4 -20 10 -11 Q2 -8 -4 -12 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1.2" />
      <path d="M2 4 Q10 10 4 14 Q-2 8 2 4 Z" fill="#fbbf24" opacity="0.9" />
      <path d="M-12 -9 Q-7 0 -12 9" fill="none" stroke="#b45309" strokeWidth="1.6" opacity="0.7" />
      <circle cx="-14" cy="-3" r="2.6" fill="#17303f" />
      <circle cx="-13.2" cy="-3.8" r="0.9" fill="#ffffff" />
      {props.sad
        ? <path d="M-20 6 Q-16 3 -12 6" fill="none" stroke="#17303f" strokeWidth="1.6" strokeLinecap="round" />
        : <path d="M-20 3 Q-16 7 -12 3" fill="none" stroke="#17303f" strokeWidth="1.6" strokeLinecap="round" />}
      <circle cx="-9" cy="3" r="3" fill="#fda4af" opacity="0.7" />
    </g>
  );
}
function Leaf(props: { x?: number; y?: number; s?: number; fall?: boolean }): React.ReactElement {
  return (
    <g transform={`translate(${props.x ?? 0} ${props.y ?? 0}) scale(${props.s ?? 1}) rotate(${props.fall ? 38 : -14})`}>
      <path d="M0 -22 C 16 -14 20 4 8 18 C 2 24 -6 24 -10 16 C -18 2 -12 -16 0 -22 Z"
        fill={props.fall ? "url(#ww-art-fall)" : "url(#ww-art-leaf)"}
        stroke={props.fall ? "#b45309" : "#15803d"} strokeWidth="1.6" />
      <path d="M-2 20 Q0 0 2 -18" fill="none" stroke={props.fall ? "#92400e" : "#166534"}
        strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
      <Face y={2} s={0.85} />
    </g>
  );
}
function Cloud(props: { x?: number; y?: number; grey?: boolean }): React.ReactElement {
  return (
    <g transform={`translate(${props.x ?? 0} ${props.y ?? 0})`}>
      <path d="M-24 10 A12 11 0 0 1 -22 -8 A15 14 0 0 1 4 -16 A12 11 0 0 1 24 -4 A11 10 0 0 1 20 10 Z"
        fill={props.grey ? "url(#ww-art-cloud-grey)" : "#ffffff"}
        stroke={props.grey ? "#64748b" : "#bae6fd"} strokeWidth="1.6" />
      <Face y={-2} s={0.9} />
    </g>
  );
}
function Sprout(props: { x?: number; y?: number }): React.ReactElement {
  return (
    <g transform={`translate(${props.x ?? 0} ${props.y ?? 0})`}>
      <path d="M0 22 Q-2 6 0 -6" fill="none" stroke="#15803d" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M0 -4 C -16 -16 -24 -8 -22 2 C -12 4 -3 2 0 -4 Z" fill="url(#ww-art-leaf)" stroke="#15803d" strokeWidth="1.4" />
      <path d="M0 -8 C 12 -22 24 -16 23 -4 C 13 -1 3 -2 0 -8 Z" fill="url(#ww-art-leaf)" stroke="#15803d" strokeWidth="1.4" />
      <ellipse cx="0" cy="23" rx="17" ry="4.5" fill="#92400e" opacity="0.85" />
      <Face y={10} s={0.8} />
    </g>
  );
}
function Rocks(): React.ReactElement {
  return (
    <g>
      <ellipse cx="-20" cy="16" rx="17" ry="10" fill="url(#ww-art-rock)" stroke="#78716c" strokeWidth="1.4" />
      <ellipse cx="16" cy="18" rx="19" ry="11" fill="url(#ww-art-rock)" stroke="#78716c" strokeWidth="1.4" />
      <ellipse cx="-2" cy="8" rx="15" ry="9" fill="#d6d3d1" stroke="#78716c" strokeWidth="1.4" />
      <path d="M-34 2 Q-24 -4 -14 2 M6 -2 Q16 -8 26 -2" fill="none" stroke="#ffffff"
        strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
    </g>
  );
}
function StreamRibbon(props: { wide?: boolean }): React.ReactElement {
  return (
    <g>
      <path d={props.wide
        ? "M-50 12 Q-25 2 0 12 T50 12 V32 H-50 Z"
        : "M-50 20 Q-25 12 0 20 T50 20 V32 H-50 Z"}
        fill="url(#ww-art-water)" opacity="0.95" />
      <path d="M-38 18 Q-28 13 -18 18 M4 22 Q14 17 24 22" fill="none" stroke="#ffffff"
        strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
    </g>
  );
}

/** One warm illustrated scene per node kind, in card-local coords. */
function NodeArt(props: { art: DiagramArt }): React.ReactElement {
  switch (props.art) {
    case "rain":
      return (<g><Cloud x={-8} y={-12} /><Drop x={14} y={12} s={0.72} />
        <path d="M-30 6 l-4 9 M-16 8 l-4 9" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" /></g>);
    case "divide":
      return (<g>
        <path d="M-42 24 L-8 -24 L14 8 L26 -8 L44 24 Z" fill="url(#ww-art-hill)" stroke="#15803d" strokeWidth="1.6" />
        <path d="M-16 -12 L-8 -24 L0 -12 L-6 -9 L-10 -13 Z" fill="#ffffff" />
        <path d="M-8 -18 Q-20 2 -34 20 M-6 -18 Q8 0 30 20" fill="none" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
        <Drop x={0} y={-14} s={0.5} /></g>);
    case "drop":
      return (<g><StreamRibbon /><Drop y={-4} /></g>);
    case "gauge":
      return (<g><StreamRibbon />
        <rect x="-7" y="-26" width="14" height="42" rx="4" fill="#fff7ed" stroke="#9a3412" strokeWidth="1.8" />
        {[-18, -8, 2].map((y) => <line key={y} x1="-7" y1={y} x2="1" y2={y} stroke="#9a3412" strokeWidth="2" />)}
        <rect x="-7" y="4" width="14" height="12" fill="#38bdf8" opacity="0.8" />
        <path d="M7 -26 L30 -19 L7 -12 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1.4" /></g>);
    case "sprout":
      return (<g><StreamRibbon /><Sprout y={-2} /></g>);
    case "stream":
      return (<g><StreamRibbon wide /><Drop x={-16} y={-10} s={0.8} /><Fish x={16} y={16} /></g>);
    case "leaf":
      return (<g><StreamRibbon /><Leaf y={-6} /><Sprout x={28} y={6} /></g>);
    case "runoff":
      return (<g>
        <path d="M-50 26 L50 -6 V32 H-50 Z" fill="url(#ww-art-soil)" />
        <path d="M-40 8 Q-10 2 22 -6" fill="none" stroke="#7c4a21" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <Cloud x={-22} y={-16} grey />
        <path d="M6 4 Q24 0 40 -4" fill="none" stroke="#a16207" strokeWidth="4" strokeLinecap="round" />
        <circle cx="18" cy="10" r="3" fill="#92400e" /><circle cx="32" cy="4" r="2.4" fill="#92400e" /></g>);
    case "cloudy":
      return (<g><StreamRibbon wide />
        <ellipse cx="-14" cy="16" rx="16" ry="7" fill="#a8a29e" opacity="0.75" />
        <ellipse cx="16" cy="20" rx="18" ry="7" fill="#d6d3d1" opacity="0.8" />
        <Cloud y={-12} grey /></g>);
    case "bubbles":
      return (<g><StreamRibbon wide />
        {[[-24, 2, 7], [-6, -12, 9], [14, -2, 6], [28, -16, 5], [2, 8, 5]].map(([cx, cy, r]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r={r} fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.6" opacity="0.9" />
            <circle cx={cx - r / 3} cy={cy - r / 3} r={r / 3.4} fill="#ffffff" />
          </g>))}
        <Fish x={8} y={18} sad /></g>);
    case "mayfly":
      return (<g><StreamRibbon /><Rocks />
        <ellipse cx="-14" cy="-16" rx="16" ry="6" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.3" transform="rotate(-32 -14 -16)" opacity="0.95" />
        <ellipse cx="14" cy="-16" rx="16" ry="6" fill="#fef9c3" stroke="#ca8a04" strokeWidth="1.3" transform="rotate(32 14 -16)" opacity="0.95" />
        <ellipse cx="0" cy="-4" rx="7" ry="13" fill="url(#ww-art-fish)" stroke="#b45309" strokeWidth="1.4" />
        <path d="M-3 8 Q-8 20 -13 26 M0 9 Q0 22 -2 28 M3 8 Q8 20 13 26" fill="none" stroke="#b45309" strokeWidth="1.6" strokeLinecap="round" />
        <Face y={-8} s={0.75} /></g>);
    case "riffle":
      return (<g><StreamRibbon wide /><Rocks /><Drop x={26} y={-14} s={0.55} /></g>);
    case "net":
      return (<g><StreamRibbon />
        <path d="M-26 -22 L14 6" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
        <path d="M14 6 L38 -14 L44 14 Q28 26 14 6 Z" fill="#e0f2fe" stroke="#0369a1" strokeWidth="1.8" opacity="0.9" />
        <path d="M20 -2 L40 4 M24 8 L42 -6" stroke="#7dd3fc" strokeWidth="1.4" />
        <Fish x={-18} y={14} /></g>);
    case "tray":
      return (<g>
        <rect x="-36" y="2" width="72" height="20" rx="7" fill="url(#ww-art-water)" stroke="#0369a1" strokeWidth="1.8" />
        <ellipse cx="-14" cy="12" rx="9" ry="4" fill="#a8a29e" /><ellipse cx="12" cy="14" rx="11" ry="4" fill="#d6d3d1" />
        <circle cx="16" cy="-12" r="15" fill="#ffffff" fillOpacity="0.55" stroke="#9a3412" strokeWidth="3.4" />
        <path d="M27 -1 L40 14" stroke="#9a3412" strokeWidth="5" strokeLinecap="round" />
        <Drop x={-22} y={-12} s={0.62} /></g>);
    case "clipboard":
      return (<g>
        <rect x="-20" y="-26" width="40" height="50" rx="6" fill="#fff7ed" stroke="#9a3412" strokeWidth="1.8" />
        <rect x="-9" y="-30" width="18" height="9" rx="4" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />
        <path d="M-13 -12 l4 4 l7 -8 M-13 2 l4 4 l7 -8" fill="none" stroke="#16a34a" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M4 -13 H14 M4 1 H14 M-13 15 H14" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
        <Leaf x={30} y={14} s={0.62} /></g>);
    case "fish":
      return (<g><StreamRibbon wide /><Fish y={-8} />
        <circle cx="-34" cy="-18" r="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" />
        <circle cx="34" cy="-22" r="3" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" /></g>);
    case "dam":
      return (<g><StreamRibbon wide />
        <path d="M-14 -26 H16 L22 22 H-20 Z" fill="url(#ww-art-rock)" stroke="#57534e" strokeWidth="1.8" />
        <path d="M-17 -10 H18 M-19 6 H20 M-2 -26 V-10 M8 -10 V6 M-8 6 V22" stroke="#78716c" strokeWidth="1.6" />
        <Fish x={-32} y={12} /></g>);
    case "eggs":
      return (<g><StreamRibbon wide /><Rocks />
        {[[-16, 2], [-4, -4], [8, 0], [18, -8], [-10, -12]].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="6.5" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r="2.4" fill="#f97316" />
          </g>))}</g>);
    case "wheat":
      return (<g>
        <path d="M-50 24 Q0 14 50 24 V32 H-50 Z" fill="url(#ww-art-soil)" />
        {[-24, 0, 24].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 24 Q-2 2 0 -16" fill="none" stroke="#ca8a04" strokeWidth="3" strokeLinecap="round" />
            {[-16, -8, 0].map((y) => (
              <g key={y}>
                <ellipse cx="-6" cy={y} rx="6" ry="3.4" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" transform={`rotate(-38 -6 ${y})`} />
                <ellipse cx="6" cy={y} rx="6" ry="3.4" fill="#fde68a" stroke="#d97706" strokeWidth="1.2" transform={`rotate(38 6 ${y})`} />
              </g>))}
          </g>))}
        <Face y={8} s={0.8} /></g>);
    case "bloom":
      return (<g><StreamRibbon wide />
        {[[-26, 8, 11], [-6, 2, 14], [16, 8, 12], [30, 0, 8], [4, -12, 9]].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="url(#ww-art-bloom)" stroke="#15803d" strokeWidth="1.5" opacity="0.95" />))}
        <Face x={-6} y={2} s={0.9} /></g>);
    case "fallleaf":
      return (<g><StreamRibbon wide /><Leaf x={-14} y={-8} fall /><Leaf x={18} y={8} s={0.8} fall /></g>);
    case "microbes":
      return (<g><StreamRibbon wide />
        {[[-24, -8], [2, -16], [24, -4]].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy})`}>
            <path d="M-11 0 Q-16 -8 -20 -6 M-8 -8 Q-12 -16 -16 -15 M0 -11 V-19 M9 -8 Q13 -15 17 -14 M11 1 Q17 -3 20 0"
              fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" />
            <ellipse rx="12" ry="10" fill="url(#ww-art-microbe)" stroke="#6d28d9" strokeWidth="1.5" />
            <Face s={0.7} />
          </g>))}
        <circle cx="-6" cy="14" r="4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.4" /></g>);
    case "flask":
      return (<g><StreamRibbon />
        <path d="M-6 -26 H6 V-12 L18 16 Q19 24 11 24 H-11 Q-19 24 -18 16 L-6 -12 Z"
          fill="#ffffff" fillOpacity="0.65" stroke="#0369a1" strokeWidth="2" />
        <path d="M-13 6 H13 L18 16 Q19 24 11 24 H-11 Q-19 24 -18 16 Z" fill="url(#ww-art-water)" />
        <circle cx="-4" cy="14" r="3" fill="#ffffff" opacity="0.85" />
        <circle cx="6" cy="10" r="2.2" fill="#ffffff" opacity="0.85" />
        <Drop x={28} y={-12} s={0.6} /></g>);
    case "scale":
      return (<g>
        <path d="M0 -24 V20 M-30 -16 H30" stroke="#92400e" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="0" cy="-24" r="4.5" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />
        <path d="M-30 -16 L-42 2 M-30 -16 L-18 2 M30 -16 L18 2 M30 -16 L42 2" stroke="#92400e" strokeWidth="1.8" />
        <path d="M-44 2 A14 8 0 0 0 -16 2 Z" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
        <path d="M16 2 A14 8 0 0 0 44 2 Z" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
        <Drop x={-30} y={-8} s={0.5} /><Leaf x={30} y={-8} s={0.55} />
        <path d="M-14 24 H14" stroke="#92400e" strokeWidth="4" strokeLinecap="round" /></g>);
  }
}

export function FlowDiagram(props: { diagram: Diagram; reduced: boolean }): React.ReactElement {
  const { diagram, reduced } = props;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const last = diagram.steps.length - 1;
  const current = diagram.steps[Math.min(step, last)];

  useEffect(() => {
    if (!playing || reduced) return;
    timer.current = window.setInterval(() => {
      setStep((s) => {
        if (s >= last) { setPlaying(false); return s; }
        return s + 1;
      });
    }, STEP_MS);
    return () => { if (timer.current) window.clearInterval(timer.current); };
  }, [playing, reduced, last]);

  const nodeById = new Map(diagram.nodes.map((n) => [n.id, n]));
  return (
    <section className="ww-diagram" aria-label={diagram.title}>
      <h3>🌊 {diagram.title}</h3>
      <svg viewBox="0 0 500 290" role="img" aria-label={`${diagram.title}: ${current.caption}`}
        style={{ width: "100%", height: "auto" }}>
        <defs>
          <linearGradient id="ww-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="70%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#d9f99d" />
          </linearGradient>
          <linearGradient id="ww-art-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="62%" stopColor="#fef3c7" />
            <stop offset="100%" stopColor="#bbf7d0" />
          </linearGradient>
          <linearGradient id="ww-art-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" /><stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
          <radialGradient id="ww-art-drop" cx="0.35" cy="0.28" r="0.95">
            <stop offset="0%" stopColor="#e0f2fe" /><stop offset="55%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </radialGradient>
          <linearGradient id="ww-art-leaf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86efac" /><stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
          <linearGradient id="ww-art-fall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" /><stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="ww-art-fish" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" /><stop offset="100%" stopColor="#f97316" />
          </linearGradient>
          <linearGradient id="ww-art-hill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bbf7d0" /><stop offset="100%" stopColor="#4d7c0f" />
          </linearGradient>
          <linearGradient id="ww-art-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d6a05a" /><stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <radialGradient id="ww-art-rock" cx="0.35" cy="0.3" r="0.95">
            <stop offset="0%" stopColor="#e7e5e4" /><stop offset="100%" stopColor="#a8a29e" />
          </radialGradient>
          <radialGradient id="ww-art-cloud-grey" cx="0.4" cy="0.3" r="0.95">
            <stop offset="0%" stopColor="#f8fafc" /><stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
          <radialGradient id="ww-art-bloom" cx="0.35" cy="0.3" r="0.95">
            <stop offset="0%" stopColor="#bbf7d0" /><stop offset="100%" stopColor="#22c55e" />
          </radialGradient>
          <radialGradient id="ww-art-microbe" cx="0.35" cy="0.3" r="0.95">
            <stop offset="0%" stopColor="#ddd6fe" /><stop offset="100%" stopColor="#8b5cf6" />
          </radialGradient>
          <marker id="ww-arrow" viewBox="0 0 10 10" refX="8" refY="5"
            markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#0284c7" />
          </marker>
          {diagram.nodes.map((node) => (
            <clipPath key={node.id} id={`ww-clip-${diagram.lessonId}-${node.id}`}>
              <rect x={-CARD_W / 2} y={-CARD_H / 2} width={CARD_W} height={CARD_H} rx="16" />
            </clipPath>
          ))}
        </defs>
        <rect x="0" y="0" width="500" height="290" rx="18" fill="url(#ww-sky)" />
        <circle cx="462" cy="34" r="19" fill="#fbbf24" opacity="0.9" />
        <circle cx="462" cy="34" r="26" fill="#fde68a" opacity="0.35" />
        <path d="M0 254 Q 90 226 190 250 T 380 248 T 500 254 V290 H0 Z" fill="#86efac" opacity="0.55" />
        <path d="M0 272 Q 120 254 250 270 T 500 270 V290 H0 Z" fill="#38bdf8" opacity="0.4" />
        {diagram.edges.map((edge) => {
          const a = nodeById.get(edge.from); const b = nodeById.get(edge.to);
          if (!a || !b) return null;
          const active = current.edges.includes(edgeKey(edge));
          const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2 - 14;
          return (
            <path key={edgeKey(edge)} d={`M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`}
              fill="none" stroke={active ? "#0284c7" : "#a9c6d4"}
              strokeWidth={active ? 5 : 3} strokeLinecap="round"
              strokeDasharray={active ? undefined : "2 7"}
              markerEnd={active ? "url(#ww-arrow)" : undefined}
              className={active && !reduced ? "ww-diagram-edge-active" : undefined} />
          );
        })}
        {diagram.nodes.map((node) => {
          const shown = current.nodes.includes(node.id);
          const lines = wrapLabel(node.label);
          const pillW = Math.min(118, Math.max(...lines.map((l) => l.length)) * 7.4 + 18);
          const pillH = lines.length * 15 + 9;
          return (
            <g key={node.id} className="ww-diagram-node" data-art={node.art}
              opacity={shown ? 1 : 0.55}
              transform={`translate(${node.x} ${node.y})`}>
              <ellipse cx="3" cy={CARD_H / 2 + 5} rx="46" ry="7" fill="#0b5563" opacity="0.18" />
              <g clipPath={`url(#ww-clip-${diagram.lessonId}-${node.id})`}>
                <rect x={-CARD_W / 2} y={-CARD_H / 2} width={CARD_W} height={CARD_H}
                  fill="url(#ww-art-sky)" />
                <circle cx="36" cy="-20" r="9" fill="#fbbf24" opacity="0.95" />
                <path d="M-50 24 Q-28 10 -6 22 T50 20 V32 H-50 Z" fill="#86efac" opacity="0.8" />
                <NodeArt art={node.art} />
              </g>
              <rect x={-CARD_W / 2} y={-CARD_H / 2} width={CARD_W} height={CARD_H} rx="16"
                fill="none" stroke={shown ? "#0b5563" : "#7ba7b5"} strokeWidth={shown ? 3 : 2} />
              <g transform={`translate(0 ${CARD_H / 2 + 7})`}>
                <rect x={-pillW / 2} y="0" width={pillW} height={pillH} rx="9"
                  fill="#fffdf5" stroke="#0b5563" strokeWidth="1.4" opacity="0.97" />
                <text textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#17303f">
                  {lines.map((line, i) => (
                    <tspan key={line} x="0" y={16 + i * 15}>{line}</tspan>
                  ))}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      <p aria-live="polite">Step {Math.min(step, last) + 1} of {diagram.steps.length}: {current.title}. {current.caption}</p>
      <div>
        <button type="button" className="ww-lesson-btn" disabled={step === 0}
          onClick={() => setStep(Math.max(0, step - 1))}>← Previous</button>
        {!reduced ? (
          <button type="button" className="ww-lesson-btn" onClick={() => {
            if (step >= last) setStep(0);
            setPlaying(!playing);
          }}>{playing ? "⏸ Pause" : "▶ Play"}</button>
        ) : null}
        <button type="button" className="ww-lesson-btn" disabled={step >= last}
          onClick={() => setStep(Math.min(last, step + 1))}>Next →</button>
        <button type="button" className="ww-lesson-btn"
          onClick={() => { setStep(0); setPlaying(false); }}>↺ Replay</button>
        {diagram.steps.map((s, i) => (
          <button key={s.title} type="button" className="ww-lesson-btn"
            aria-label={`Go to step ${i + 1}: ${s.title}`} aria-pressed={i === step}
            onClick={() => setStep(i)}>{i + 1}</button>
        ))}
      </div>
      <details>
        <summary>Read the chain as text</summary>
        <ol>{diagram.steps.map((s) => <li key={s.title}><strong>{s.title}.</strong> {s.caption}</li>)}</ol>
      </details>
    </section>
  );
}
