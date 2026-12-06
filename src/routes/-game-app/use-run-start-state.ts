/**
 * Run-start state (TD-06.20b): the composer's region-loading state,
 * start-error state, run-start generation ref and the start-notice
 * lifecycle, moved verbatim out of src/routes/-game-app.tsx into a
 * named hook so the async start ordering can be tested alone. It
 * sits beside the composer in the shell layer, like
 * use-boot-effects.ts: the composer is its only consumer.
 *
 * Call order is load-bearing: the hook is called exactly where the
 * state used to sit — after `run` exists (the clear effect below
 * reads it) and before useShellSession, useRunController,
 * useChallengeSurface and useShellRouter, which all consume the
 * setters or the generation ref. It may not move across the
 * composer's `if (!ready)` early return.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import type { Run } from "@/game/run";
import type { RunStartError, RunStarting } from "@/components/use-run-controller";

export type RunStartState = {
  starting: RunStarting | null;
  setStarting: Dispatch<SetStateAction<RunStarting | null>>;
  startError: RunStartError | null;
  setStartError: Dispatch<SetStateAction<RunStartError | null>>;
  runStartGenRef: RefObject<number>;
  dismissStartError: () => void;
};

export function useRunStartState(run: Run | null): RunStartState {
  // Region-selection async boundary: the GeoNames chunk(s) for the chosen
  // region load here — whole-country runs fetch every subdivision chunk —
  // before any run exists. `starting` shows the loading
  // state; `startError` is fail-closed — the run is never started when the
  // chunk cannot be loaded, and the player stays on the menu. When the tab
  // is stale (a deploy replaced its hashed chunks), the notice becomes a
  // one-tap refresh prompt instead of a dead end.
  // `edition`/`regionId`/`regionName`/`choice` describe what the player asked
  // for, so the in-run notice (runStartNotice below) can name it.
  const [starting, setStarting] = useState<RunStarting | null>(null);
  const [startError, setStartError] = useState<RunStartError | null>(null);
  // Run-start generation (re-vote round 3, BLOCK-A): openRun is async —
  // the chunk load it awaits can outlive the start it belongs to. A
  // manual map-mode switch mid-load ends the game and lands the player
  // home, but the parked load used to resolve afterwards and commit
  // its run anyway: the discarded run resurrected, its record was
  // re-persisted (undoing the exit's deliberate removal), and Home
  // unmounted under the player's focus. This counter stamps each
  // start; the manual switch (and each new start) bumps it, and
  // openRun checks it after every await — a stale start bails
  // silently, in the commit path AND the startError catch (a stale
  // failure must not park an error on the Home the player chose
  // instead), and its finally must not clear a NEWER start's
  // loading state.
  const runStartGenRef = useRef(0);
  // "Keep playing": close the box and hand focus back to the game (the box had
  // it and is about to unmount). The result card's button is "Next place" in
  // the pinned bar and "Next place →" in the full card; neither has a ref or
  // test id, so find it by its label, as other code in this file does with
  // document.querySelector. requestAnimationFrame lets the
  // unmount finish first.
  const dismissStartError = useCallback(() => {
    setStartError(null);
    window.requestAnimationFrame(() => {
      const next = Array.from(document.querySelectorAll<HTMLButtonElement>("button")).find(
        (b) => (b.textContent ?? "").trim().startsWith("Next place"),
      );
      next?.focus({ preventScroll: true });
    });
  }, []);
  // The in-run start notice clears when the player moves on: the next place
  // is dealt (run.index) or the run changes phase.
  useEffect(() => {
    setStartError(null);
  }, [run?.index, run?.phase]);

  return {
    starting,
    setStarting,
    startError,
    setStartError,
    runStartGenRef,
    dismissStartError,
  };
}
