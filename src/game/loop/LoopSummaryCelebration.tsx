import type { JSX } from "react";
import { useEffect, useState } from "react";

// The game-end celebration on the GeoDetective session summary — a
// SIBLING of src/components/summary-detective-celebration.tsx, not a
// reuse of it. The classic component is score-shaped: its props are
// totalScore + a per-edition score split, its frame renders a big
// score number, and its aria-label announces "your score of N".
// GeoDetective has no score — its session ends in cases closed — so
// the frame here carries the loop's own count instead. The pair is
// the shared finished dialogue clip (pair-clip.tsx), with the
// degradation matrix and yield handshake shared with the classic.
//
// Why this is its own lazy component: LoopSessionSummary renders it
// only when the `detectivePair` flag is on, behind React.lazy, so a
// flag-off session pays ~zero bundle cost for the pair and contains
// no pair DOM at all. It fires exactly once per mount — one mount per
// summary presentation, so exactly one game-end celebration per
// session end.
import {
  readConnectionSignals,
  resolveSummaryCelebrationMode,
} from "@/game/loop/detective/detective-degradation";
import { PairClip } from "@/components/ui/pair-clip";
import { pairClipInstanceId } from "@/components/ui/pair-clip-line";
import { PAIR_HOST_DEPS } from "@/hooks/pair-host-deps";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import "@/assets/detective.css";



export default function LoopSummaryCelebration(props: {
  casesClosed: number;
}): JSX.Element {
  const { casesClosed } = props;
  const reducedMotion = usePrefersReducedMotion();
  // Mode is read once, at mount: the summary is a resting screen, so
  // the boot-time signals are the session's truth (the flags pattern).
  const [mode] = useState(() =>
    resolveSummaryCelebrationMode({
      reducedMotion,
      ...readConnectionSignals(),
    }),
  );
  const animated = mode === "animated";
  // The celebration "plays" (and any narration yields) while the
  // finished dialogue clip plays; static mode never plays.
  const [playing, setPlaying] = useState(false);
  // Unique per mount: the session auto-line dedup must not
  // silence a later summary's finished clip.
  const [mountId] = useState(pairClipInstanceId);

  /* The yield handshake — the celebration-overlay pattern verbatim:
   * announce on play, release on settle/unmount. The
   * data-celebration attribute on the root covers a narration that
   * mounts while the celebration is already in flight. */
  useEffect(() => {
    if (!playing) return;
    window.dispatchEvent(new Event("meridian:celebration-open"));
    return () => {
      window.dispatchEvent(new Event("meridian:celebration-close"));
    };
  }, [playing]);

  return (
    <div
      className="mb-3 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[rgba(232,182,76,0.28)] bg-black/30 px-3 py-2"
      data-testid="loop-summary-celebration"
      data-mode={mode}
      data-celebration={playing ? "active" : undefined}
    >
      <PairClip
        deps={PAIR_HOST_DEPS}
        moment="finished"
        playKey={`summary-finished:${mountId}`}
        forcePainted={!animated}
        onPlayingChange={setPlaying}
      />
      {/* The count in the celebration frame: the same cases-closed
          total the summary lists below — presented here so the
          celebration itself carries the result. */}
      <div className="min-w-32 text-center">
        <p
          className="font-display text-4xl tabular-nums"
          data-testid="loop-celebration-cases-closed"
        >
          {casesClosed}
        </p>
        <p className="mt-0.5 text-xs text-white/60">cases closed</p>
      </div>
    </div>
  );
}
