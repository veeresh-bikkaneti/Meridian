/** Pure PairHost decisions (FW-09.10), split out for unit tests.
 * Shared-UI presentation only: the voice/sound/read-aloud
 * services are injected by the mounting screen through PairHostDeps, so this module (and pair-host.tsx)
 * import no game-domain code. */
export type PairSurface = "flags" | "expedition" | "review-misses";
export type PairMoment = "open" | "question" | "correct" | "wrong" | "finished" | "unsolved";
/** One-voice claim handle: release() gives the channel back. */
export interface PairVoiceClaim { release(): void }
/** Game-domain services a mounting screen wires into PairHost. */
export interface PairHostDeps {
  claimVoice: (
    owner: string,
    stop: () => void,
    opts: { userInitiated: boolean },
  ) => PairVoiceClaim | null;
  isSoundEnabled: () => boolean;
  /** Global sound toggle changes, synchronously (sfx channel). */
  onSoundChanged: (listener: (on: boolean) => void) => () => void;
  /** Read-aloud pref allows auto-speech right now (effect-time). */
  prefAllowsAuto: () => boolean;
}

/** Articulated motion names for the painted rig
 * (DetectivePair pair-motion-* classes). Live type; the old
 * moment->motion mapping was test-only and is deleted. */
export type PairMotion = "walk" | "talk" | "jump" | "high-five" | "cheer" | "handshake";

/** Mount greeting: every host opens with moment=open ("Hey kids"
 * walk-in), then hands over to the surface's real moment. */
export function pairDisplayMoment(greeted: boolean, moment: PairMoment): PairMoment {
  return greeted ? moment : "open";
}

/** Greet beat cap: the greet clip runs 7s, so the beat advances
 * on clip end (PairClip onEnded) and this cap is only the
 * fallback when no end fires (stopped/error). Painted mode has
 * no clip to cut, so the caption beat stays short. The question
 * UI is already visible and interactive during the greet; only
 * the question clip waits, so the greet line is never cut
 * mid-sentence and kids never wait to answer. */
export function pairGreetCapMs(clipShown: boolean): number {
  return clipShown ? 8000 : 2600;
}

/** Dedup: same surface+moment+words auto-speaks once per session
 * (ending lines x2 cure). Tap replay bypasses via userInitiated. */
const autoSpoken = new Set<string>();
export function pairClaimAutoLine(key: string): boolean {
  if (autoSpoken.has(key)) return false;
  autoSpoken.add(key);
  return true;
}
export function pairResetAutoLinesForTest(): void { autoSpoken.clear(); }
