/** Topic-specific animated cause-and-effect flow scenes.
 * Step drives what is highlighted; reduced motion = static. */
const SCENES: Record<string, { label: string; emoji: string[] }> = {
  "forest:meet-the-forest": { label: "Sunlight reaches canopy, leaves make food, shade falls, homes form", emoji: ["☀️", "🍃", "🌿", "🐦"] },
  "forest:trunk-diameter": { label: "Biltmore stick held at set distance, aligned, sighted, read", emoji: ["📏", "🌳", "👀", "✅"] },
  "forest:tree-height": { label: "Distance measured, eye line drawn, clinometer sights top, height computed", emoji: ["👣", "➖", "🔺", "🌲", "⛰️"] },
  "forest:succession": { label: "Disturbance, first plants, soil builds, forest returns", emoji: ["🌋", "🌱", "🪱", "🌳"] },
  "forest:spacing-and-plots": { label: "Plot marked, trees counted, expanded to an acre, spacing judged", emoji: ["⬜", "🌲", "✖️", "📐"] },
  "forest:basal-area-and-volume": { label: "Trunk face measured, areas added, expanded per acre, log volume estimated", emoji: ["⭕", "➕", "🗺️", "🪵"] },
  "forest:fire-and-stewardship": { label: "Goal set, fuel checked, low fire planned, regrowth watched", emoji: ["🎯", "🍂", "🔥", "🌱"] },
};
export function FlowScene({ topicId, step, total, reduced }: {
  topicId: string; step: number; total: number; reduced: boolean;
}) {
  const scene = SCENES[topicId] ?? SCENES["forest:meet-the-forest"]!;
  const icons = scene.emoji.slice(0, Math.max(total, 1));
  return (
    <svg viewBox="0 0 640 170" role="img" aria-label={scene.label} className="forest-flow-svg">
      <defs>
        <linearGradient id="forest-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfe6f7" /><stop offset="100%" stopColor="#e8f7df" />
        </linearGradient>
      </defs>
      <rect width="640" height="170" fill="url(#forest-sky)" rx="14" />
      <rect y="132" width="640" height="38" fill="#7fbf6a" />
      {icons.map((icon, i) => {
        const x = 70 + i * (500 / Math.max(icons.length - 1, 1));
        const active = i === step; const done = i < step;
        return (
          <g key={i} opacity={done || active ? 1 : 0.35}
            style={reduced ? undefined : { transition: "opacity .45s, transform .45s", transform: active ? "translateY(-8px) scale(1.18)" : undefined, transformOrigin: `${x}px 95px` }}>
            <ellipse cx={x} cy={140} rx={34} ry={8} fill="#000" opacity={0.14} />
            <circle cx={x} cy={92} r={active ? 42 : 34} fill={active ? "#fff3b0" : "#ffffff"} stroke={active ? "#e8a100" : "#8fbf7a"} strokeWidth={active ? 5 : 3} />
            <text x={x} y={108} textAnchor="middle" fontSize={active ? 44 : 36}>{icon}</text>
            {i < icons.length - 1 && (
              <path d={`M ${x + 42} 92 L ${x + 500 / Math.max(icons.length - 1, 1) - 42} 92`}
                stroke={done ? "#2e7d32" : "#9db89a"} strokeWidth={5} strokeDasharray={done ? undefined : "7 7"} markerEnd="url(#forest-arrow)" />
            )}
          </g>
        );
      })}
      <defs><marker id="forest-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L7,3 L0,6 Z" fill="#2e7d32" /></marker></defs>
    </svg>
  );
}
