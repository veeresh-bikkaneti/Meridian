/**
 * SubjectDetectiveHost — Holmes & Watson inside every subject case.
 *
 * Mounted ONCE by the shared SubjectCase (one element, beside the
 * case flow), so math, physics, chemistry, general knowledge and
 * social studies all get the pair from the same mount. The host owns
 * everything else:
 *
 * - Self-gating: it renders nothing until the shared flags load
 *   resolves and isEnabled("detectivePair") reads on. Flag off —
 *   including while the load is still in flight — the case is
 *   exactly the text-only case: no pair DOM, no clip requests.
 * - Props are the answer-blind whitelist ONLY
 *   (subject-host-props.ts): solved / wrongPick / finished booleans
 *   derived from the case's own flow state. No item, answer, choice
 *   or band ever reaches this component.
 * - Option D collapsible (owner pick 2026-12-21): collapsed by
 *   default to one slim strip (mini painted figures + name + the
 *   moment's exact caption + Show, a >=44px toggle with
 *   aria-expanded), because the full pair pushed the question and
 *   choices below the fold on phones. A result beat (correct /
 *   wrong / finished) auto-expands to the shared dialogue clip
 *   (pair-clip.tsx) with its caption beside it; advancing to the
 *   next unsolved item collapses again. The open greet clip plays
 *   when the player expands the strip (tap = gesture context).
 *   There is no separate question beat in a subject case: the
 *   greet caption holds until the first result.
 * - Voice: the clip dialogue replaces the recorded manifest
 *   lines on this surface. One voice via claimVoice() inside
 *   PairClip; auto sound only with sound/read-aloud prefs on
 *   after a user gesture, else muted + caption + tap-to-hear.
 *   Reduced motion / no VP9-alpha / Save-Data: painted pair +
 *   caption, clip never loaded. No halo/backdrop ever (owner
 *   2026-12-20/21): figures only, transparent.
 */
import { useEffect, useRef, useState } from "react";
import { HolmesRig, WatsonRig } from "@/components/ui/DetectivePair";
import { PairClip } from "@/components/ui/pair-clip";
import {
  PAIR_CLIPS, pairClipInstanceId, pairClipMomentFor,
} from "@/components/ui/pair-clip-line";
import type { PairMoment } from "@/components/ui/pair-host-line";
import { PAIR_HOST_DEPS } from "@/hooks/pair-host-deps";
import { isEnabled, loadFlags } from "@/lib/flags";
import {
  subjectSignalsFor,
  type SubjectCaseSignal,
  type SubjectDetectiveHostProps,
} from "./subject-host-props";
import "@/assets/detective.css";
import "./subject-pair.css";

const SIGNAL_MOMENT: Record<SubjectCaseSignal, PairMoment> = {
  open: "open",
  correct: "correct",
  wrong: "wrong",
  finished: "finished",
};

export default function SubjectDetectiveHost(
  props: SubjectDetectiveHostProps,
) {
  const [pairOn, setPairOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lastSignal, setLastSignal] = useState<SubjectCaseSignal>("open");
  const [beat, setBeat] = useState(0);
  // Per-case instance token folded into the playKey: stable
  // across strip collapse/re-expand (this host stays mounted,
  // so no replay), new on a fresh case mount, so a later case
  // with the same signal/beat is not suppressed all session.
  const [instanceId] = useState(pairClipInstanceId);
  // Option D: collapsed by default; result beats expand.
  const [expanded, setExpanded] = useState(false);
  const prevRef = useRef<SubjectDetectiveHostProps | null>(null);
  const finishedFiredRef = useRef(false);

  // Self-gate: the pair appears when the flag resolves on.
  useEffect(() => {
    let active = true;
    loadFlags().then(() => {
      if (active) setPairOn(isEnabled("detectivePair"));
    });
    return () => {
      active = false;
    };
  }, []);

  // Signals: one edge pass per prop change. "finished" fires at
  // most once per mount. Each signal is a new clip beat, so a
  // repeated wrong pick replays the cheer-up clip once more.
  useEffect(() => {
    if (!pairOn) return;
    const prev = prevRef.current ?? { solved: false, wrongPick: false, finished: false };
    prevRef.current = props;
    for (const signal of subjectSignalsFor(prev, props)) {
      if (signal === "finished") {
        if (finishedFiredRef.current) continue;
        finishedFiredRef.current = true;
      }
      setLastSignal(signal);
      setBeat((b) => b + 1);
    }
  }, [pairOn, props]);

  // Result beats expand so the clip is seen; advancing to the
  // next unsolved item collapses the strip again. A manual
  // toggle between signal changes is kept.
  useEffect(() => {
    setExpanded(props.solved || props.finished || props.wrongPick);
  }, [props.solved, props.finished, props.wrongPick]);

  if (!pairOn) return null;

  const moment = SIGNAL_MOMENT[lastSignal];
  const caption = PAIR_CLIPS[pairClipMomentFor(moment)].caption;
  return (
    <div
      data-testid="subject-detective-pair"
      data-signal={lastSignal}
      data-speaking={playing ? "pair" : ""}
      data-expanded={expanded}
      className="subject-pair"
    >
      <button
        type="button"
        data-testid="subject-pair-toggle"
        aria-expanded={expanded}
        aria-controls="subject-pair-expanded"
        onClick={() => setExpanded((v) => !v)}
        className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-1 text-left text-fg"
      >
        {!expanded ? (
          <span className="subject-pair-mini" aria-hidden="true">
            <span className="detective-host-figure" data-detective="holmes">
              <HolmesRig pose="search" facing="right" />
            </span>
            <span className="detective-host-figure" data-detective="watson">
              <WatsonRig pose="read" facing="left" />
            </span>
          </span>
        ) : null}
        <span className="font-bold">Holmes &amp; Watson</span>
        {!expanded ? (
          <span data-testid="pair-clip-caption">{caption}</span>
        ) : null}
        <span className="ml-auto font-bold" aria-hidden="true">
          {expanded ? "Hide ⌃" : "Show ⌄"}
        </span>
      </button>
      {expanded ? (
        <div
          id="subject-pair-expanded"
          className="subject-pair-expanded flex items-end justify-center gap-4 pt-2"
        >
          <PairClip
            deps={PAIR_HOST_DEPS}
            moment={moment}
            playKey={`subject:${instanceId}:${lastSignal}:${beat}`}
            onPlayingChange={setPlaying}
          />
        </div>
      ) : null}
    </div>
  );
}
