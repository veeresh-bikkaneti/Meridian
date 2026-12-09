/**
 * ProgressDashboard — the "Your progress" screen (Slice 4, issue
 * #696), opened from the subject picker's hero row.
 *
 * The screen is a view of the globally-set age band ONLY: one
 * block per subject in the picker's fixed order, each block
 * showing that band's "N of M solved" beside a progress bar (the
 * text is the bar's equivalent, kept adjacent), a Resume control
 * naming the case it lands on, and — only while the band has
 * progress — the band-scoped Start over. A subject with no
 * progress in this band reads "Not started" and carries no
 * controls. No other band's counts, cases, or controls appear
 * here, and no subject-level totals: switching the global band
 * re-scopes this screen exactly as it re-scopes the picker cards,
 * because both derive from dashboardBlocks / bandProgress.
 *
 * Start over reuses the shared BandStartOverControl (the scoped
 * confirm from Slice 3); the clear itself is the picker's own
 * band-scoped helper, so only this subject's progress in this
 * band is cleared. Resume hands the subject's module back to the
 * picker, whose case screen deals the first unsolved case — the
 * same case the Resume label names.
 */
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { AgeGroup, SubjectModule } from "../kit/types.ts";
import { BandStartOverControl } from "./BandStartOverControl";
import type { DashboardBlock } from "./progress-dashboard.ts";

export function ProgressDashboard({
  band,
  blocks,
  onBack,
  onResume,
  onStartOver,
}: {
  /** The globally-set band — the only band this screen shows. */
  band: AgeGroup;
  /** One block per subject, in picker order, for `band` only. */
  blocks: readonly DashboardBlock[];
  /** Return to the subject picker. */
  onBack: () => void;
  /** Open this subject's case at the current band. */
  onResume: (mod: SubjectModule) => void;
  /** Clear ONLY this block's band progress for its subject. */
  onStartOver: (block: DashboardBlock) => void;
}) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Arrival focus, the picker pattern: land on the heading so
  // focus is never stranded on the entry button left behind.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div data-testid="progress-dashboard" data-band={band}>
      <div className="screen-hero mode-card mt-4 overflow-hidden">
        <div className="screen-hero-band px-5 pt-1 pb-5">
          <p className="name-eyebrow mt-4">Case file · Why it matters</p>
          <h1 ref={headingRef} tabIndex={-1} className="mode-title text-3xl text-fg mt-1">
            Your progress
          </h1>
          <p className="mt-2 text-fg">{`Ages ${band} · Pick up any subject where you left it.`}</p>
          <div className="mt-3">
            <Button
              variant="secondary"
              className="min-h-11 rounded-full"
              data-testid="progress-dashboard-back"
              onClick={onBack}
            >
              ← Back to subjects
            </Button>
          </div>
        </div>
      </div>
      <ul className="mt-5 flex flex-col gap-3" data-testid="progress-dashboard-blocks">
        {blocks.map((block) => {
          const percent = block.total > 0 ? Math.round((block.solvedCount / block.total) * 100) : 0;
          return (
            <li
              key={block.id}
              className="why-learn-card flex w-full flex-col p-4 text-fg"
              data-testid={`dashboard-block-${block.id}`}
            >
              <span className="mode-title leading-tight">{block.title}</span>
              {block.module ? (
                <>
                  <span className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="text-sm text-fg" data-testid={`dashboard-progress-${block.id}`}>
                      {`${block.solvedCount} of ${block.total} solved`}
                    </span>
                    <span
                      className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-muted/40"
                      role="progressbar"
                      aria-label={`${block.title}: ${block.solvedCount} of ${block.total} solved`}
                      aria-valuemin={0}
                      aria-valuemax={block.total}
                      aria-valuenow={block.solvedCount}
                    >
                      <span className="block h-full bg-accent" style={{ width: `${percent}%` }} />
                    </span>
                  </span>
                  {block.hasProgress ? (
                    <span className="mt-3 flex flex-wrap items-center gap-3">
                      <Button
                        variant="secondary"
                        className="min-h-11 rounded-full"
                        data-testid={`dashboard-resume-${block.id}`}
                        aria-label={`Resume ${block.title}, Case ${block.resumeCase} of ${block.total}, Ages ${band}`}
                        onClick={() => onResume(block.module!)}
                      >
                        {`Resume · Case ${block.resumeCase} of ${block.total}`}
                      </Button>
                      <BandStartOverControl
                        subjectTitle={block.title}
                        band={band}
                        openerTestId={`dashboard-start-over-${block.id}`}
                        onConfirm={() => {
                          onStartOver(block);
                          setNotice(`${block.title} started over for Ages ${band}`);
                        }}
                      />
                    </span>
                  ) : (
                    <span className="mt-2 text-sm text-muted">Not started</span>
                  )}
                </>
              ) : (
                <span className="mt-2 text-sm text-muted">Coming soon</span>
              )}
            </li>
          );
        })}
      </ul>
      {notice ? (
        <p className="mt-3 text-sm text-fg" role="status">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
