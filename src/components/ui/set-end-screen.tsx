/**
 * SetEndScreen: the ONE end-of-set screen (PT-2). When the last
 * flag is answered or the last puzzle of a subject is solved,
 * the child lands here — the result in plain words and two
 * clear choices, Play again and Back to the section — instead
 * of the set silently starting over at item 1.
 *
 * The back choice is a section hash link (the SectionBackLink
 * navigation: in-app inside the game shell, a real anchor from
 * another route) or an in-app callback (a puzzle back to its
 * subject picker), exactly one of the two.
 */
import { Button } from "@/components/ui/button";
import { sectionHref, sectionLinkClick } from "@/components/ui/section-back-link";

type SetEndScreenProps = {
  /** The finish headline, e.g. "You finished the set!" */
  title: string;
  /** The result in one plain line. */
  resultLine: string;
  onPlayAgain: () => void;
  /** The back choice's label, e.g. "Back to Map Games". */
  backLabel: string;
  testId?: string;
} & ({ backHash: string; onBack?: never } | { onBack: () => void; backHash?: never });

export function SetEndScreen({
  title,
  resultLine,
  onPlayAgain,
  backLabel,
  testId,
  backHash,
  onBack,
}: SetEndScreenProps) {
  return (
    <section aria-label={title} data-testid={testId} className="mode-card mt-6 p-5">
      <h2 className="mode-title text-2xl font-semibold text-fg">{title}</h2>
      <p className="mt-2 text-fg">{resultLine}</p>
      <div className="mt-4 grid gap-2">
        <Button
          type="button"
          size="lg"
          data-testid="set-end-play-again"
          className="min-h-[48px] w-full"
          onClick={onPlayAgain}
        >
          Play again
        </Button>
        {backHash ? (
          <Button asChild variant="secondary" size="lg" className="min-h-[48px] w-full">
            <a
              href={sectionHref(backHash)}
              data-testid="set-end-back"
              onClick={sectionLinkClick(backHash)}
            >
              {backLabel}
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            data-testid="set-end-back"
            className="min-h-[48px] w-full"
            onClick={onBack}
          >
            {backLabel}
          </Button>
        )}
      </div>
    </section>
  );
}
