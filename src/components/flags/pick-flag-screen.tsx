/**
 * Pick the flag — the Phase-2 card surface (issue #680; owner
 * design #344 Q2/Q7/Q8).
 *
 * A no-map card game fed only by the Capitals & Flags pack's
 * verified flag keys: the prompt names a land, four flag cards
 * answer it. This surface is the owner's one carve-out from the
 * flag rule (a flag is never a hunt target in the map engines);
 * everywhere else a flag still renders only beside its land's name.
 * Flagless lands never deal — they have no registry entry. The
 * surface keeps its own tiny store and stays out of session score
 * and challenges (Q8): the only number on screen is the player's
 * place in the set.
 *
 * Screen-reader honesty: before a pick, each card is labelled only
 * "Flag option N" and the flag image is hidden from assistive tech,
 * so the answer is never read out early. After a pick the card
 * names its land, and the live region says what happened.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import { FlagImg } from "@/components/ui/flag-img";
const PairHost = lazy(() =>
  import("@/components/ui/pair-host").then((m) => ({ default: m.PairHost })),
);
import { Button } from "@/components/ui/button";
import { SetEndScreen } from "@/components/ui/set-end-screen";
import { MAP_GAMES_HASH } from "@/components/ui/section-back-link";
import { flagEntry } from "@/lib/flag-registry";
import {
  flagCardEntries,
  freshPickFlagState,
  nextPickFlagState,
  parsePickFlagState,
  playAgainPickFlagState,
  type FlagCardEntry,
  type PickFlagState,
} from "@/game/flags/pick-flag";
import { getStorageItem, setStorageItem } from "@/platform/storage/browser-storage";
import { STORAGE_KEYS } from "@/platform/storage/keys";
import { flagsPairMoment, PAIR_SCRIPTS } from "@/game/loop/detective/pair-scripts";
import { claimVoice } from "@/game/audio/voice-channel";
import { isSoundEnabled } from "@/game/audio/sfx";
import { getReadAloudPref, shouldAutoPlayReadAloud } from "@/game/age-profile/read-aloud-pref";
import type { PairHostDeps } from "@/components/ui/pair-host-line";
const PAIR_HOST_DEPS: PairHostDeps = {
  scripts: PAIR_SCRIPTS,
  claimVoice,
  isSoundEnabled,
  prefAllowsAuto: () => shouldAutoPlayReadAloud(getReadAloudPref(), true, isSoundEnabled()),
};
import { isEnabled, loadFlags } from "@/lib/flags";

export function PickFlagScreen({
  entries: givenEntries,
  persist = true,
}: {
  /** Fixture seam for the story; the route deals the real registry. */
  entries?: FlagCardEntry[];
  persist?: boolean;
}) {
  const entries = useMemo(() => givenEntries ?? flagCardEntries(), [givenEntries]);
  const byKey = useMemo(() => new Map(entries.map((e) => [e.flagKey, e])), [entries]);
  const [state, setState] = useState<PickFlagState>(() => {
    if (persist) {
      const stored = parsePickFlagState(getStorageItem(STORAGE_KEYS.pickFlagStore), entries);
      if (stored) return stored;
    }
    return freshPickFlagState(entries);
  });
  const nextRef = useRef<HTMLButtonElement>(null);
  // Hooks before every early return (FW-09.10 fix round 3): misses
  // used to be declared after the finished/target returns, so
  // finishing a set changed the hook count and crashed React.
  const [misses, setMisses] = useState(0);
  // Dark payload gate: mount PairHost only when detectivePair is on,
  // so its lazy chunk is never fetched while the pair ships dark.
  const [pairOn, setPairOn] = useState(false);
  useEffect(() => {
    let active = true;
    loadFlags().then(() => { if (active) setPairOn(isEnabled("detectivePair")); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (persist) setStorageItem(STORAGE_KEYS.pickFlagStore, state);
  }, [persist, state]);

  const round = state.round;
  const solved = round !== null && round.pickedKey === round.targetKey;

  useEffect(() => {
    if (solved) nextRef.current?.focus();
  }, [solved]);

  if (!round) {
    // The finished set (PT-2): the shared end screen with the
    // result and two choices, never a silent restart at flag 1.
    // A stored finished set resumes here too; Play again is the
    // only way into a new set.
    if (state.finished === 0) return null;
    return (
      <section aria-labelledby="pick-flag-title" data-testid="pick-flag">
        <p className="text-sm font-semibold tracking-wide text-muted uppercase">
          Capitals &amp; Flags · card game
        </p>
        <h1 id="pick-flag-title" className="mode-title mt-1 text-4xl text-fg">
          Pick the flag
        </h1>
        {pairOn ? <Suspense fallback={null}><PairHost deps={PAIR_HOST_DEPS} surface="flags" moment="finished" greet={false} speakKey={`flags-finished-${state.finished}`} /></Suspense> : null}
        <SetEndScreen
          title="You finished the set!"
          resultLine={`You found all ${entries.length} flags in this set.`}
          onPlayAgain={() => { setMisses(0); setState((s) => playAgainPickFlagState(entries, s)); }}
          backLabel="Back to Map Games"
          backHash={MAP_GAMES_HASH}
          testId="pick-flag-end"
        />
      </section>
    );
  }
  const target = byKey.get(round.targetKey);
  if (!target) return null;
  const picked = round.pickedKey ? byKey.get(round.pickedKey) : null;
  const story = solved ? flagEntry(round.targetKey)?.story : null;

  const pick = (flagKey: string) => {
    if (solved) return;
    if (flagKey !== round.targetKey) setMisses((m) => m + 1);
    setState((s) => (s.round ? { ...s, round: { ...s.round, pickedKey: flagKey } } : s));
  };

  const next = () => {
    setMisses(0);
    setState((s) => nextPickFlagState(entries, s));
  };

  return (
    <section aria-labelledby="pick-flag-title" data-testid="pick-flag">
      <p className="text-sm font-semibold tracking-wide text-muted uppercase">
        Capitals &amp; Flags · card game
      </p>
      <h1 id="pick-flag-title" className="mode-title mt-1 text-4xl text-fg">
        Pick the flag
      </h1>
      <p className="mt-2 text-base text-muted">
        Flag {state.finished + 1} of {entries.length} in this set. No map, no score — just you and
        the flags.
      </p>

      <h2 className="mt-8 text-2xl font-semibold text-fg">Which flag belongs to {target.land}?</h2>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {round.optionKeys.map((flagKey, i) => {
          const entry = byKey.get(flagKey);
          if (!entry) return null;
          const isPicked = round.pickedKey === flagKey;
          const isTarget = flagKey === round.targetKey;
          const revealed = solved || isPicked;
          return (
            <button
              key={flagKey}
              type="button"
              data-testid={`pick-flag-option-${i}`}
              aria-label={
                revealed
                  ? `${entry.land}${isTarget ? " — correct" : " — not this one"}`
                  : `Flag option ${i + 1}`
              }
              disabled={solved}
              onClick={() => pick(flagKey)}
              className={`flex min-h-[132px] flex-col items-center justify-center gap-3 rounded-3xl border-2 bg-surface px-4 py-5 transition-transform duration-150 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                solved && isTarget ? "border-accent" : isPicked ? "border-fg" : "border-line"
              }`}
            >
              <span aria-hidden="true" className="flex items-center">
                <FlagImg flagKey={flagKey} className="h-16 sm:h-20" />
              </span>
              <span className="min-h-[24px] text-base font-semibold text-fg">
                {revealed ? `${entry.land}${solved && isTarget ? " ✓" : isPicked ? " ✗" : ""}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-6 min-h-[56px]">
        {solved ? (
          <>
            <p className="text-lg font-semibold text-fg">
              Yes — that is the flag of {target.land}.
            </p>
            {story ? <p className="mt-1 text-base text-muted">{story}</p> : null}
          </>
        ) : picked ? (
          <p className="text-lg font-semibold text-fg">
            That flag belongs to {picked.land}. Try again — which one is {target.land}?
          </p>
        ) : null}
      </div>

      {pairOn ? (
      <Suspense fallback={null}>
        <PairHost
          deps={PAIR_HOST_DEPS}
          surface="flags"
          moment={flagsPairMoment(solved, misses, picked !== null)}
          questionText={`Which flag belongs to ${target.land}?`}
          speakKey={`flags-${state.finished}-${solved}-${misses}-${picked?.land ?? ""}`}
        />
      </Suspense>
      ) : null}
      {solved ? (
        <Button ref={nextRef} size="lg" data-testid="pick-flag-next" onClick={next}>
          Next flag
        </Button>
      ) : null}
    </section>
  );
}
