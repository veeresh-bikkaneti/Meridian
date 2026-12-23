import type { JSX } from "react";
import { useEffect, useState } from "react";

// Unit B — the game-end celebration on the run-summary screen, in EVERY
// edition (State / Country / Globe / GeoDetective alike).
//
// Why this is its own lazy component: RunSummaryCard renders it only
// when the `detectivePair` flag is on, behind React.lazy, so the
// flag-off game pays ~zero bundle cost for the pair and — stronger —
// contains no pair DOM at all. The pair is the shared finished
// dialogue clip (pair-clip.tsx) beside the score frame; the
// GeoDetective loop state machine is never touched.
//
// The storyteller narration that lives at the top of the summary card
// yields to a celebration through the shipped handshake (the
// celebration-overlay pattern): while this celebration plays, the
// root carries data-celebration="active" and the window hears
// meridian:celebration-open; when it settles, the close event fires
// and the narration may proceed. While the celebration plays, the
// pair owns the slot — the narration stays yielded.
//
// The clip line is fixed ("Case solved. Well done!") and the
// score is text in this frame, so a spoken number can never
// disagree with the displayed total. Auto sound honours the
// sound/read-aloud prefs and gesture gate inside PairClip.
//
// Degradation (U9 matrix, via resolveSummaryCelebrationMode):
// reduced-motion / Save-Data / low memory → the painted pair
// stands with the score in frame: no motion, no audio, and no
// celebration yield (nothing is playing, so the narration is free).
import {
  readConnectionSignals,
  resolveSummaryCelebrationMode,
} from "@/game/loop";
import { PairClip } from "@/components/ui/pair-clip";
import { pairClipInstanceId } from "@/components/ui/pair-clip-line";
import { PAIR_HOST_DEPS } from "@/hooks/pair-host-deps";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import {
  EDITION_LABELS,
} from "@/game/session-constants";
import {
  type SessionSummary,
} from "@/game/session";
import "@/assets/detective.css";



export function SummaryDetectiveCelebration(props: {
  totalScore: number;
  byEdition: SessionSummary["byEdition"];
}): JSX.Element {
  const { totalScore, byEdition } = props;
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
  // The celebration "plays" (and the narration yields) while the
  // finished dialogue clip plays; static mode never plays.
  const [playing, setPlaying] = useState(false);
  // Unique per mount: the session auto-line dedup must not
  // silence a later summary's finished clip.
  const [mountId] = useState(pairClipInstanceId);

  /* The storyteller yield handshake — the celebration-overlay pattern
   * verbatim: announce on play, release on settle/unmount. The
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
      data-testid="summary-detective-celebration"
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
      {/* The score in the celebration frame: the same total and the
          same per-edition split the card renders below — presented
          here so the celebration itself carries the result. */}
      <div className="min-w-32 text-center">
        <p
          className="font-display text-4xl tabular-nums"
          data-testid="celebration-total"
        >
          {totalScore}
        </p>
        <p className="mt-0.5 text-xs text-white/60">total score</p>
        {byEdition.length > 0 ? (
          <dl className="mt-2 space-y-1 text-left text-xs">
            {byEdition.map((b) => (
              <div key={b.edition} className="flex justify-between gap-3">
                <dt className="text-white/60">
                  {EDITION_LABELS[b.edition]}{" "}
                  <span className="text-white/40">
                    · {b.places} {b.places === 1 ? "place" : "places"}
                  </span>
                </dt>
                <dd className="tabular-nums">
                  {b.score.toLocaleString("en-US")}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </div>
  );
}

export default SummaryDetectiveCelebration;
