import type { JSX } from "react";
import { Suspense, lazy, useEffect, useRef } from "react";

// The Storyteller mascot stays out of the initial bundle (lazy chunk).
const StorytellerNarration = lazy(() => import("./ui/storyteller"));
// Unit B: the detective pair's game-end celebration also stays out of
// the initial bundle — and out of the DOM entirely unless the
// detectivePair flag is on (the prop below is the only door).
const SummaryDetectiveCelebration = lazy(
  () => import("./summary-detective-celebration"),
);
import { formatLength, unitForSessionSummary } from "@/game/units";
import {
  formatSuccessRate,
} from "@/game/session-facade";
import {
  DIFFICULTY_LABELS,
  EDITION_LABELS,
} from "@/game/session-constants";
import {
  type SessionSummary,
} from "@/game/session";
import { SHARE_URL, sessionShareText, withShareLink } from "@/game/share-action";
import { LEARNING_COPY, type GrowthSummary } from "@/game/learning";
import { REVIEW_DECK_COPY } from "@/game/review-deck";
import { Button } from "@/components/ui/button";
import { ShareButton } from "./ui/share-button";

/**
 * #306: the ONE height of the summary caption slot. The slot holds this
 * box for the dialog's whole life — before the lazy chunk resolves, while
 * the caption shows, when the audio-failure line (+ retry hint) is
 * appended, and after the caption dismisses — so the score and stats
 * below it never jump while being read. (The action buttons are pinned in
 * the dialog footer, so they are independent of the caption either way;
 * the slot is kept because it is cheap and stops the content jumping.)
 * Sized (rem, so it tracks the root font size) to the tallest caption
 * state: the line plus the longest failure text at the narrowest
 * 320px viewport (measured 123.5px with the play-rejected retry hint;
 * 8rem = 128px). tests/e2e/storyteller.spec.ts asserts the real caption
 * plus failure line fits inside this slot and that Share score never
 * moves, so a copy or metric change that outgrows it fails CI instead of
 * silently shifting the content again.
 */
const STORYTELLER_SUMMARY_SLOT_HEIGHT = "8rem";

/**
 * End-of-game summary (endless mode). Shown after the player explicitly ends
 * the game — never auto-shown. The totals span the whole session (every
 * edition played since the game started), with a per-edition score
 * breakdown. The total is announced via the aria-live region.
 *
 * When the learning-outcomes flag is on, a "My growth" section renders the
 * player's own progress (places explored/mastered, day streak, regions
 * where their pins are landing closer) — encouragement about learning, not
 * a leaderboard. Never names distances in a shaming way; share text is
 * unchanged (learning records never leave the device).
 */
export function RunSummaryCard(props: {
  summary: SessionSummary;
  regionName: string;
  /** The session's date key, for the share text's date line. */
  dateKey: string;
  /** Growth data, flag-gated. Null when the flag is off. */
  growth?: GrowthSummary | null;
  /**
   * Unit B (flag-gated, the growth pattern): when the detectivePair
   * flag is on, Holmes & Watson mount on this card and celebrate the
   * final session score. Absent/false = the summary is exactly
   * today's — no pair DOM, and the lazy chunk is never requested.
   */
  detectiveCelebration?: boolean;
  onDone: () => void;
  onPlayAgain: () => void;
  /**
   * "Review my misses" invitation (flag-gated): starts a review session
   * over the due deck cards. Rendered only when reviewDueCount > 0 — the
   * deck is an invitation, never a gate.
   */
  onReview?: () => void;
  /** Cards currently due for review. */
  reviewDueCount?: number;
  /**
   * Friend-challenge offers (flag-gated, all editions): the sender's own
   * route (primary) and a fresh route in the same region (secondary).
   * URL, text, and label arrive fully built — the count is a prop, never
   * re-derived here by decoding the link (the mc2 codec made the old
   * decode-it-yourself count the wrong tool for this card).
   */
  challengePrimary?: {
    url: string;
    text: string;
    label: string;
    /** The sender's exact played route: its share opens a preview
     * sheet first (the exact-route privacy disclosure lives there,
     * manifest §1(d)); a fresh-route primary shares directly, as the
     * shipped surface always has. */
    exact?: boolean;
  } | null;
  challengeSecondary?: { url: string; text: string; label: string } | null;
  /** Opens the exact-route preview sheet (owner renders the sheet). */
  onChallengePrimaryPreview?: () => void;
}): JSX.Element {
  const { summary, regionName, dateKey, growth, detectiveCelebration, onDone, onPlayAgain, onReview, reviewDueCount, challengePrimary, challengeSecondary, onChallengePrimaryPreview } = props;
  // One unit for the whole card: miles only when EVERY played region is a
  // USA context (state edition, or the United States country run);
  // mixed or empty sessions fail closed to kilometers (owner ruling 2026-10-11).
  const summaryUnit = unitForSessionSummary(summary.regions);
  // P1-2 (WCAG 2.4.3): when the narration caption auto-dismisses with focus
  // on its speaker/replay, focus must land somewhere sensible inside this
  // role="dialog" — the "Play again" button, mirroring result-card's
  // onDismiss → Next-place CTA pattern.
  const modalRef = useRef<HTMLDivElement | null>(null);
  const focusPlayAgain = () => {
    modalRef.current
      ?.querySelector<HTMLElement>('[data-testid="play-again"]')
      ?.focus({ preventScroll: true });
  };
  // Wave 1 P0 Item 3 (3C): the dialog traps focus, closes on Escape,
  // and starts with focus inside. Focusables are computed live on every
  // keydown (the narration caption mounts/unmounts its own buttons).
  const dialogFocusables = (root: HTMLElement): HTMLElement[] => {
    const out: HTMLElement[] = [];
    root
      .querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      .forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) out.push(el);
      });
    return out;
  };
  useEffect(() => {
    const root = modalRef.current;
    if (!root) return;
    // Initial focus inside the dialog: first focusable control, else
    // the dialog itself (tabIndex -1 below).
    const first = dialogFocusables(root)[0];
    (first ?? root).focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onDialogKeyDown = (e: React.KeyboardEvent) => {
    const root = modalRef.current;
    if (!root) return;
    if (e.key === "Escape") {
      e.stopPropagation();
      onDone();
      return;
    }
    if (e.key !== "Tab") return;
    const items = dialogFocusables(root);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const current = document.activeElement as HTMLElement | null;
    const idx = current ? items.indexOf(current) : -1;
    if (e.shiftKey) {
      if (idx <= 0) {
        e.preventDefault();
        items[items.length - 1]?.focus({ preventScroll: true });
      }
    } else if (idx === items.length - 1 || idx === -1) {
      e.preventDefault();
      items[0]?.focus({ preventScroll: true });
    }
  };
  // Session totals only — no per-place emoji strip; the session banks
  // totals, never per-place scores (see sessionShareText). Composed
  // here so the failure-fallback preview below shows the exact text
  // the share sheet and clipboard carry, link last (issue #590).
  const text = withShareLink(sessionShareText({ summary, regionName, dateKey }), SHARE_URL);
  // Breakdowns render from the same summary object the share text uses —
  // unplayed difficulty modes are omitted (never shown as 0%), and region
  // names come from the session verbatim.
  const playedDifficulties = summary.byDifficulty.filter((m) => m.places > 0);
  const regionGroups = (
    [
      { edition: "state", label: "States" },
      { edition: "country", label: "Countries" },
      { edition: "globe", label: "Globe" },
    ] as const
  )
    .map((g) => ({
      ...g,
      regions: summary.regions.filter((r) => r.edition === g.edition),
    }))
    .filter((g) => g.regions.length > 0);
  return (
    <div
      ref={modalRef}
      className="pointer-events-auto absolute inset-0 z-40 flex bg-black/60 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game summary"
      tabIndex={-1}
      onKeyDown={onDialogKeyDown}
    >
      {/* #306: the card is taller than most viewports (~1000px). It is
          capped to the viewport (max-h-full) and split in two: the
          score / stats / caption content scrolls (keyboard-reachable:
          tabIndex 0, the focus trap includes it), and the action buttons
          sit in a pinned footer that is always fully on screen, so their
          position never depends on the caption or on scrolling.
          short-landscape (landscape, height <= 500px — phones on their
          side): stacked, the ~240px footer left the scroll region ~45px at
          568x320, so the caption was clipped and its box ran under Share.
          There the card goes side by side instead: content (with the
          caption slot) scrolls in the left column at the card's full
          height, the actions sit in a fixed-width right column. Share
          still never depends on the caption, and the two never overlap. */}
      <div className="m-auto flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-white/10 bg-[rgba(10,12,16,0.95)] text-white shadow-2xl short-landscape:max-w-2xl short-landscape:flex-row">
        <div
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-6 pb-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white short-landscape:pb-6"
          data-testid="summary-content"
          role="region"
          aria-label="Summary details"
          tabIndex={0}
        >
        {/* Storyteller narration (caption only — figure is banner-only per
            owner ruling 2026-10-10): the closing-chapter beat. One line,
            text-first + speaker. */}
        {/* #306 (supersedes the #289 sized-fallback copy): a fixed-height
            slot reserves the caption's box from the first frame to the
            last. The lazy fallback, the caption itself, the appended
            audio-failure line and the dismissed state all render INSIDE
            it, so the content below never jumps — the late mount (#289)
            and the dismissal collapse / failure growth (#306) were the
            same layout bug. The action buttons live in the pinned footer
            and never depend on this slot. Always reserved, whatever the caption is doing
            (sound off, narration yielded to a celebration or the tour,
            dismissed): the slot decides layout, never the caption. The
            slot itself is pointer-events-none (the caption re-enables its
            own taps); empty states render an aria-hidden, inert filler
            (storyteller.tsx modal variant + this fallback), so the empty
            box is never announced, focused or tapped. */}
        <div
          className="pointer-events-none mb-2"
          data-testid="storyteller-slot"
          style={{ height: STORYTELLER_SUMMARY_SLOT_HEIGHT }}
        >
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                inert
                className="pointer-events-none h-full"
                data-testid="storyteller-slot-empty"
              />
            }
          >
            <StorytellerNarration
              screen="summary"
              trigger="summary"
              lineKey="summary"
              showFigure={false}
              variant="modal"
              onDismiss={focusPlayAgain}
            />
          </Suspense>
        </div>
        {/* Unit B: the game-end celebration frame (flag-gated). It
            sits under the narration slot because the narration yields
            to it while it plays (the celebration handshake — see
            summary-detective-celebration.tsx). Flag off: nothing here
            at all, not even the lazy chunk request. */}
        {detectiveCelebration ? (
          <Suspense fallback={null}>
            <SummaryDetectiveCelebration
              totalScore={summary.totalScore}
              byEdition={summary.byEdition}
            />
          </Suspense>
        ) : null}
        <p className="text-[11px] tracking-wider text-white/60 uppercase">{regionName}</p>
        <h2 className="mt-1 font-display text-2xl">Game over</h2>

        <div className="mt-4 text-center">
          <p className="font-display text-5xl tabular-nums">{summary.totalScore}</p>
          <p className="mt-1 text-sm text-white/60">total score</p>
        </div>

        <div data-testid="summary-edition-breakdown" className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3">
          <h3 className="text-[11px] font-normal tracking-wider text-white/60 uppercase">Score by edition</h3>
          <dl className="mt-2 space-y-1.5 text-sm">
            {summary.byEdition.map((b) => (
              <div key={b.edition} className="flex justify-between">
                <dt className="text-white/60">
                  {EDITION_LABELS[b.edition]}{" "}
                  <span className="text-white/40">
                    · {b.places} {b.places === 1 ? "place" : "places"}
                  </span>
                </dt>
                <dd className="tabular-nums">{b.score.toLocaleString("en-US")}</dd>
              </div>
            ))}
          </dl>
        </div>

        {playedDifficulties.length > 0 ? (
          <div
            data-testid="summary-difficulty-breakdown"
            className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3"
          >
            <h3 className="text-[11px] font-normal tracking-wider text-white/60 uppercase">
              By difficulty
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              {playedDifficulties.map((m) => (
                <li key={m.difficulty} className="tabular-nums">
                  <span className="text-white/60">
                    {DIFFICULTY_LABELS[m.difficulty]} —{" "}
                  </span>
                  {m.hits}/{m.places} ({formatSuccessRate(m.hits, m.places)}) ·{" "}
                  {m.score.toLocaleString("en-US")} pts
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {regionGroups.length > 0 ? (
          <div
            data-testid="summary-region-breakdown"
            className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3"
          >
            <h3 className="text-[11px] font-normal tracking-wider text-white/60 uppercase">
              By region
            </h3>
            {regionGroups.map((g) => (
              <div key={g.edition} className="mt-2">
                <h4 className="text-[11px] font-normal tracking-wider text-white/40 uppercase">
                  {g.label}
                </h4>
                <ul className="mt-1 space-y-1.5 text-sm">
                  {g.regions.map((r) => (
                    <li key={r.regionId} className="tabular-nums">
                      <span className="text-white/60">{r.regionName} — </span>
                      {r.score.toLocaleString("en-US")} pts · {r.places}{" "}
                      {r.places === 1 ? "place" : "places"}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-white/60">Places played</dt>
            <dd className="tabular-nums">{summary.placesPlayed}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/60">Hits</dt>
            <dd className="tabular-nums">{summary.hits}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/60">Average per place</dt>
            <dd data-testid="summary-avg" className="tabular-nums">
              {summary.averagePerPlace}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/60">Best streak</dt>
            <dd data-testid="summary-best-streak" className="tabular-nums">
              {summary.bestStreak >= 2 ? `🔥 ${summary.bestStreak}` : "—"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/60">Average distance</dt>
            <dd className="tabular-nums">{formatLength(summary.averageDistanceKm, summaryUnit)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/60">Best pin</dt>
            <dd className="tabular-nums">
              {summary.bestDistanceKm !== null
                ? formatLength(summary.bestDistanceKm, summaryUnit)
                : "—"}
            </dd>
          </div>
        </dl>

        {growth ? (
          <div
            data-testid="growth-section"
            className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3"
          >
            <h3 className="text-[11px] font-normal tracking-wider text-white/60 uppercase">
              {LEARNING_COPY.summaryHeader}
            </h3>
            <dl className="mt-2 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-white/60">{LEARNING_COPY.placesExplored}</dt>
                <dd className="tabular-nums">{growth.explored}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">{LEARNING_COPY.placesMastered}</dt>
                <dd className="tabular-nums">{growth.mastered}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/60">{LEARNING_COPY.dayStreak}</dt>
                <dd className="tabular-nums">
                  {growth.dayStreak} — {LEARNING_COPY.dayStreakNudge}
                </dd>
              </div>
            </dl>
            {growth.improvingRegions.map((t) => (
              <p key={t.regionId} className="mt-2 text-sm text-emerald-100/90">
                Your pins are landing closer in {t.regionName}!
              </p>
            ))}
            {onReview && (reviewDueCount ?? 0) > 0 ? (
              <Button
                variant="secondary"
                className="mt-3 w-full"
                onClick={onReview}
                data-testid="summary-review-deck"
              >
                {REVIEW_DECK_COPY.summaryCta} ({reviewDueCount})
              </Button>
            ) : null}
          </div>
        ) : null}

        </div>
        <div
          className="flex shrink-0 flex-col gap-2 border-t border-white/10 px-6 pt-4 pb-6 short-landscape:w-56 short-landscape:overflow-y-auto short-landscape:overscroll-contain short-landscape:border-t-0 short-landscape:border-l short-landscape:p-4"
          data-testid="summary-actions"
        >
          <ShareButton
            title="Meridian score"
            text={text}
            url={SHARE_URL}
            label="Share score"
            className="w-full"
            failureFallback={
              <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-left font-sans text-sm leading-relaxed text-white">
                {text}
              </pre>
            }
          />
          {challengePrimary?.exact && onChallengePrimaryPreview ? (
            <Button className="w-full" onClick={onChallengePrimaryPreview}>
              {challengePrimary.label}
            </Button>
          ) : challengePrimary ? (
            <div data-testid="challenge-share-container" data-challenge-url={challengePrimary.url}>
              <ShareButton
                title="Meridian friend challenge"
                text={challengePrimary.text}
                url={challengePrimary.url}
                label={challengePrimary.label}
                className="w-full"
                failureFallback={
                  // If the share sheet and the clipboard both fail, the
                  // button says "Copy manually" — the link has to be
                  // somewhere visible to copy, or that state is a dead
                  // end. Same selectable-text block as the score share
                  // above.
                  <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap wrap-anywhere rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-left font-sans text-sm leading-relaxed text-white">
                    {challengePrimary.text}
                  </pre>
                }
              />
            </div>
          ) : null}
          {challengeSecondary ? (
            <div data-testid="challenge-share-secondary" data-challenge-url={challengeSecondary.url}>
              <ShareButton
                title="Meridian friend challenge"
                text={challengeSecondary.text}
                url={challengeSecondary.url}
                label={challengeSecondary.label}
                className="w-full"
                failureFallback={
                  <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap wrap-anywhere rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-left font-sans text-sm leading-relaxed text-white">
                    {challengeSecondary.text}
                  </pre>
                }
              />
            </div>
          ) : null}
          <Button data-testid="play-again" className="w-full" onClick={onPlayAgain}>
            Play again
          </Button>
          <Button variant="secondary" className="w-full" onClick={onDone}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
