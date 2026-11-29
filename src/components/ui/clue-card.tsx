import { Rise } from "./rise";

export function ClueCard({
  tier,
  index,
  text,
  revealed,
  reduced,
}: {
  tier: string;
  index: number;
  text: string;
  revealed: boolean;
  reduced: boolean;
}) {
  const body = revealed ? (
    <Rise key={`revealed-${index}`} reduced={reduced} index={index}>
      <p className="mt-1 text-fg">{text}</p>
    </Rise>
  ) : (
    <p className="mt-1 text-sm text-muted">
      <span aria-hidden="true">🔒 </span>Unlocks after your next guess.
    </p>
  );
  return (
    <article
      aria-label={`Clue ${index + 1}: ${tier}${revealed ? "" : " (locked)"}`}
      className="mode-card p-4"
    >
      <p className="name-eyebrow">
        Clue {index + 1} · {tier}
      </p>
      {body}
    </article>
  );
}
