/**
 * ProgressDashboard — the "Your progress" screen (Slice 4, issue
 * #696), opened from the subject picker's hero row.
 *
 * The screen is a view of the globally-set age band ONLY: one
 * block per subject in the picker's fixed order, each block
 * showing that band's "N of M solved" beside a "% of the roadmap
 * covered" label, over a game-style roadmap bar (the text is the
 * bar's equivalent, kept adjacent), a Resume control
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
import "./progress-dashboard.css";
import type { AgeGroup, SubjectModule } from "../kit/types.ts";
import { BandStartOverControl } from "./BandStartOverControl";
import type { DashboardBlock } from "./progress-dashboard.ts";

/**
 * RoadmapBar — the subject's roadmap as a game life bar: a chunky
 * parchment road with a dotted trail and segment ticks, a glossy
 * green fill at the exact percent, a line-craft runner riding the
 * fill's leading edge (ready at 0%, excited run mid-road, arms-up
 * cheer at the finish flag at 100%). Styles live in
 * progress-dashboard.css, which ships with this lazy chunk. The
 * fill width is always the real percent; the ARIA progressbar
 * contract is the one the plain bar carried (valuenow = solved,
 * valuemax = total). The runner is placeholder line-craft art —
 * final character art is a separate owner call.
 */
function RoadmapRunner() {
  return (
    <svg className="roadmap-runner-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <ellipse className="r-shadow" cx="34" cy="59" rx="13" ry="2.6" />
      <g className="r-speed" aria-hidden="true">
        <path d="M2 24 H12" />
        <path d="M0 32 H11" />
        <path d="M2 40 H12" />
      </g>
      <g className="r-dust" aria-hidden="true">
        <circle className="r-dust-1" cx="24" cy="58" r="2.6" />
        <circle className="r-dust-2" cx="15" cy="59" r="2" />
        <circle className="r-dust-3" cx="32" cy="59" r="1.7" />
      </g>
      <g className="r-bob">
        <path className="r-arm r-arm-b" d="M30 26 L22 33 L27 40" />
        <path className="r-leg r-leg-b" d="M31 43 L24 49 L27 57" />
        <rect className="r-pack" x="18" y="21" width="11" height="15" rx="4" />
        <path className="r-shirt" d="M28 21 L40 24 L38 40 L29 39 Z" />
        <path className="r-shorts" d="M29 38 L38 39 L39 45 L30 44 Z" />
        <path className="r-leg r-leg-f" d="M36 44 L45 48 L43 57" />
        <path className="r-arm r-arm-f" d="M37 25 L46 31 L42 39" />
        <g className="r-head">
          <circle className="r-face" cx="41" cy="12" r="8.6" />
          <path className="r-cap" d="M32.4 10.5 A8.6 8.6 0 0 1 49.6 10.5 Z" />
          <path className="r-brim" d="M48.5 9.5 L55.5 11.5" />
          <circle className="r-eye" cx="44.5" cy="11.5" r="1.5" />
          <path className="r-smile" d="M42 15.5 Q45.5 18.2 48.5 15" />
        </g>
        <g className="r-stars" aria-hidden="true">
          <path className="r-star r-star-1" d="M52 2 L53.4 5.6 L57 7 L53.4 8.4 L52 12 L50.6 8.4 L47 7 L50.6 5.6 Z" />
          <path className="r-star r-star-2" d="M24 0 L25.2 3 L28.2 4.2 L25.2 5.4 L24 8.4 L22.8 5.4 L19.8 4.2 L22.8 3 Z" />
        </g>
      </g>
    </svg>
  );
}

function RoadmapFlag() {
  return (
    <svg className="roadmap-flag-svg" viewBox="0 0 30 42" aria-hidden="true" focusable="false">
      <circle className="flag-ball" cx="5" cy="3.4" r="2.6" />
      <path className="flag-pole" d="M5 5 V40" />
      <g className="flag-cloth">
        <path className="flag-outline" d="M5 6 H26 L22.5 11 L26 16 H5 Z" />
        <path className="flag-check" d="M9.5 6 h4.6 v5 H9.5 Z M18.7 6 h4.6 v5 h-4.6 Z M7.2 11 h4.6 v5 H7.2 Z M16.4 11 h4.6 v5 h-4.6 Z" />
      </g>
    </svg>
  );
}

function RoadmapBar({
  percent,
  solvedCount,
  total,
  title,
  blockId,
}: {
  percent: number;
  solvedCount: number;
  total: number;
  title: string;
  blockId: string;
}) {
  const state = percent >= 100 ? "done" : percent <= 0 ? "start" : "run";
  const runnerLeft = `calc(29px + (100% - 58px) * ${percent / 100})`;
  return (
    <div className="roadmap" data-state={state}>
      <div className="roadmap-runner" style={{ left: runnerLeft }}>
        <RoadmapRunner />
      </div>
      <div className="roadmap-flag">
        <RoadmapFlag />
      </div>
      <div
        className="roadmap-track"
        role="progressbar"
        aria-label={`${title}: ${solvedCount} of ${total} solved`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={solvedCount}
        data-testid={`dashboard-roadmap-${blockId}`}
      >
        <span className="roadmap-dots" />
        <span className="roadmap-fill" style={{ width: `${percent}%` }} />
        <span className="roadmap-ticks" />
      </div>
    </div>
  );
}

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
          <p className="name-eyebrow mt-4">Puzzles · Why it matters</p>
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
                  <span className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-sm text-fg" data-testid={`dashboard-progress-${block.id}`}>
                      {`${block.solvedCount} of ${block.total} solved`}
                    </span>
                    <span className="roadmap-pct">
                      <strong>{`${percent}%`}</strong>
                      {" of the roadmap covered"}
                    </span>
                  </span>
                  <RoadmapBar
                    percent={percent}
                    solvedCount={block.solvedCount}
                    total={block.total}
                    title={block.title}
                    blockId={block.id}
                  />
                  {block.hasProgress ? (
                    <span className="mt-3 flex flex-wrap items-center gap-3">
                      <Button
                        variant="secondary"
                        className="min-h-11 rounded-full"
                        data-testid={`dashboard-resume-${block.id}`}
                        aria-label={`Resume ${block.title}, Puzzle ${block.resumeCase} of ${block.total}, Ages ${band}`}
                        onClick={() => onResume(block.module!)}
                      >
                        {`Resume · Puzzle ${block.resumeCase} of ${block.total}`}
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
