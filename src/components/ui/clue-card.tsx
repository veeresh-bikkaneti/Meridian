/**
 * ClueCard — the one clue card every case flow reads through: the
 * GeoDetective loop's clue file and the subject cases' lead card
 * (SubjectCase) render the same card, so it lives in shared-ui
 * (layer 4) where both feature areas may import it (TD-04 PR B;
 * extracted from src/game/loop/LoopScreen.tsx with no visual
 * change). Rise, the mount-rise wrapper the card's reveal uses,
 * moves with it — LoopScreen still imports Rise for its reveal.
 */
import { useEffect, useState, type ReactNode } from "react";

/** Clue-reveal stagger (motionmaxxing M2): uneven 50–70ms gaps keep the
 * cascade organic. Only applied when a clue index is supplied and motion
 * is allowed — under reduced motion every Rise lands as an instant fade. */
const CLUE_RISE_DELAY_MS = [0, 60, 125, 185, 255];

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

export function ClueCard({
  tier,
  index,
  text,
  revealed,
  reduced,
  extra = false,
  lockNote = "Unlocks after your next guess.",
}: {
  tier: string;
  index: number;
  text: string;
  revealed: boolean;
  reduced: boolean;
  /** The pity extra card (FW-09.11): dashed brass border and a
   * "★ Extra clue" eyebrow so the gift is visible as a gift. The
   * card is still the case's own next ladder card. */
  extra?: boolean;
  /** Truthful locked note (rules-copy clueLockNote). */
  lockNote?: string;
}) {
  const body = revealed ? (
    <Rise key={`revealed-${index}`} reduced={reduced} index={index}>
      <p className="mt-1 text-fg">{text}</p>
    </Rise>
  ) : (
    <p className="mt-1 text-sm text-muted">
      <span aria-hidden="true">🔒 </span>{lockNote}
    </p>
  );
  return (
    <article
      aria-label={
        extra
          ? `Extra clue from Holmes and Watson: ${tier}`
          : `Clue ${index + 1}: ${tier}${revealed ? "" : " (locked)"}`
      }
      data-testid={extra ? "pity-extra-clue" : undefined}
      className="mode-card p-4"
      // Inline, not a utility class: the unlayered .mode-card border
      // in styles.css beats Tailwind's layered utilities, so a
      // border-dashed utility never paints (measured in the FW-09.11
      // capture — the extra card rendered solid).
      style={extra ? { border: "2px dashed var(--atlas-brass-rule)" } : undefined}
    >
      <p className="name-eyebrow">
        {extra ? "★ Extra clue · from Holmes & Watson" : `Clue ${index + 1} · ${tier}`}
      </p>
      {body}
    </article>
  );
}
