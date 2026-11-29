import { useEffect, useState, type ReactNode } from "react";

/** Clue-reveal stagger (motionmaxxing M2): uneven 50–70ms gaps keep the
 * cascade organic. Only applied when a clue index is supplied and motion
 * is allowed — under reduced motion every Rise lands as an instant fade. */
export const CLUE_RISE_DELAY_MS = [0, 60, 125, 185, 255];

/** Single rise on mount; opacity-only fade under reduced motion. */
export function Rise({
  children,
  reduced,
  index,
}: {
  children: ReactNode;
  reduced: boolean;
  /** Clue position (0-based) — drives the M2 stagger; omitted = no delay. */
  index?: number;
}) {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const stateClass = entered
    ? reduced
      ? "opacity-100"
      : "translate-y-0 opacity-100"
    : reduced
      ? "opacity-0"
      : "translate-y-4 opacity-0";
  const delay =
    index === undefined || reduced ? 0 : (CLUE_RISE_DELAY_MS[index] ?? 0);
  return (
    <div
      className={`transition-all ${stateClass}`}
      style={{
        transitionDuration: reduced ? "150ms" : "400ms",
        transitionTimingFunction: "var(--ease-snap-settle)",
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}
