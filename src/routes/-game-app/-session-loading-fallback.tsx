/**
 * Session loading fallback (TD-06.18b): the Suspense fallback for
 * play-intent screen chunks, moved verbatim out of the game composer
 * (src/routes/-game-app.tsx). It sits beside the composer in the
 * shell layer; the composer is its only consumer.
 */
/**
 * Suspense fallback while a play-intent screen chunk (GeoDetective /
 * Cold Trail) downloads — PR #203 panel (Design BLOCK): the boot splash
 * it replaces is bottom-anchored brand markup with no status role, so
 * in-session it was silent to screen readers and visually unrelated to
 * the top-anchored screens it precedes. This clone of MapLoadingFallback's
 * pill sits at the top of the same shell the destination screens render
 * (reserved header space, no layout jump on arrival), NAMES the
 * destination, and announces via role="status". BootSplash remains only
 * at the boot !ready gate. Focus is not stranded: the destination
 * screens focus their heading on mount.
 */
export function SessionLoadingFallback({ label }: { label: string }) {
  // TD-06.4: a section — the shell owns the single `<main>`.
  return (
    <section className="mx-auto flex min-h-dvh w-full max-w-(--page-narrow) flex-col px-5 py-8">
      <div
        role="status"
        data-testid="session-loading"
        className="flex items-center gap-2.5 self-start rounded-full border border-line bg-surface py-2.5 pr-5 pl-3.5 text-sm font-medium text-fg"
      >
        <span
          aria-hidden="true"
          className="meridian-spinner block h-4 w-4 rounded-full border-2 border-muted/40 border-t-fg"
        />
        {label}
      </div>
    </section>
  );
}
