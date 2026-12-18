/**
 * PityClues.tsx — Watson's extra-clue offer and Holmes's open line
 * (FW-09.11), in the game's expedition-journal theme: parchment card,
 * brass rule, Space Mono eyebrow (name-eyebrow), Karla body.
 *
 * Both render IN FLOW — they push content down, never cover the
 * heading, the map, or a control. The offer is a choice, never forced:
 * two ≥52px buttons, and declining is final for this trigger. Tapping
 * the spoken line asks the screen to enqueue it on the pair's speech
 * queue (tap speech mode); in auto mode the screen enqueues it when
 * the card appears. The queue is sequential, so a line can never speak
 * over a guess read.
 */
import { Button } from "@/components/ui/button";
import { PITY_OFFER_LINE, PITY_OPEN_LINE } from "./pity-clues";

function PityLine({
  who,
  line,
  onTapLine,
}: {
  who: string;
  line: string;
  onTapLine: () => void;
}) {
  return (
    <>
      <p className="name-eyebrow">{who}</p>
      <button
        type="button"
        onClick={onTapLine}
        aria-label={`Listen: ${line}`}
        className="mt-1 block min-h-[52px] w-full text-left text-[17px] text-fg"
      >
        {line}
        <span aria-hidden="true" className="mt-2 block text-sm font-semibold text-muted">
          🔊 Listen
        </span>
      </button>
    </>
  );
}

export function PityOfferCard({
  onAccept,
  onDecline,
  onTapLine,
}: {
  onAccept: () => void;
  onDecline: () => void;
  onTapLine: () => void;
}) {
  return (
    <section
      aria-label="Watson offers an extra clue card"
      data-testid="pity-offer"
      className="mode-card mt-4 p-4"
      style={{ borderColor: "var(--atlas-brass-rule)" }}
    >
      <PityLine who="Watson" line={PITY_OFFER_LINE} onTapLine={onTapLine} />
      <div className="mt-3 flex flex-wrap gap-2 max-[480px]:flex-col">
        <Button
          type="button"
          onClick={onAccept}
          data-testid="pity-accept"
          className="min-h-[52px] px-6 text-base max-[480px]:w-full"
        >
          Yes — extra clue, please
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onDecline}
          data-testid="pity-decline"
          className="min-h-[52px] border border-line px-6 text-base max-[480px]:w-full"
        >
          No thanks, I&apos;m fine
        </Button>
      </div>
    </section>
  );
}

export function PityOpenCard({ onTapLine }: { onTapLine: () => void }) {
  return (
    <section
      aria-label="Holmes on the extra clue card"
      data-testid="pity-open-line"
      className="mode-card mt-4 p-4"
      style={{ borderColor: "var(--atlas-brass-rule)" }}
    >
      <PityLine who="Holmes" line={PITY_OPEN_LINE} onTapLine={onTapLine} />
    </section>
  );
}
