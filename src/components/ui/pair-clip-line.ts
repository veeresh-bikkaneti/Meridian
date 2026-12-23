/** Pure dialogue-clip decisions: moment -> clip + exact caption.
 * The five owner-accepted clips (2026-12-22) are shared by every
 * case surface; the caption is the clip's exact spoken line and
 * is always shown as visible DOM text beside the clip. Question
 * is answer-blind: the clip line only, never question/clue text. */
import type { PairMoment } from "./pair-host-line.ts";

export type PairClipMoment = "greet" | "question" | "celebrate" | "cheer-up" | "finished";
export interface PairClip { file: string; caption: string }

export const PAIR_CLIPS: Record<PairClipMoment, PairClip> = {
  greet: { file: "pair-clip-greet.webm", caption: "Hello! Let's solve the case together!" },
  question: { file: "pair-clip-question.webm", caption: "Hmm... what do you think?" },
  celebrate: { file: "pair-clip-celebrate.webm", caption: "Brilliant work!" },
  "cheer-up": { file: "pair-clip-cheer-up.webm", caption: "Good try. Let's look at the clues together." },
  finished: { file: "pair-clip-finished.webm", caption: "Case solved. Well done!" },
};

export function pairClipMomentFor(moment: PairMoment): PairClipMoment {
  if (moment === "open") return "greet";
  if (moment === "question") return "question";
  if (moment === "correct") return "celebrate";
  if (moment === "finished") return "finished";
  return "cheer-up"; // wrong / unsolved
}

/** Painted-pair fallback: reduced motion, no VP9-alpha playback
 * (Safari), or Save-Data never load the clip. */
export function pairClipEligible(input: {
  reducedMotion: boolean; vp9Alpha: boolean; saveData: boolean;
}): boolean {
  return !input.reducedMotion && input.vp9Alpha && !input.saveData;
}

/** VP9-alpha engine guard: Safari/WebKit can claim VP9 in
 * canPlayType yet drop the alpha channel (dark box), and every
 * iOS browser is WebKit underneath. Only engines known to
 * composite WebM alpha (Chromium, desktop Firefox) get the
 * clip; everything else takes the painted pair. */
export function pairClipEngineAllowsAlpha(userAgent: string): boolean {
  if (/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent)) return false;
  return /Chrome\/|Chromium\/|Edg\/|OPR\/|Firefox\//.test(userAgent);
}

/** Per-case instance token: hosts fold one into every playKey.
 * Stable for the host's whole mount (subject strip collapse +
 * re-expand keeps it, so the claim below still blocks replay),
 * new on every fresh mount, so a later case with the same beat
 * key plays instead of being suppressed for the page session.
 * A counter, not useId: useId repeats when a component remounts
 * at the same tree position, which is exactly the repeat case. */
let instanceSeq = 0;
export function pairClipInstanceId(): number {
  instanceSeq += 1;
  return instanceSeq;
}

/** Session auto-play claim: a beat key auto-plays at most once
 * per page session, even across unmount/remount (subject strip
 * collapse + re-expand must not replay a finished clip). The
 * key carries the host's instance token, so the claim scopes
 * to one case mount, never the whole session. Tap replay
 * bypasses via userInitiated. */
const autoPlayed = new Set<string>();
export function pairClipClaimAutoPlay(key: string): boolean {
  if (autoPlayed.has(key)) return false;
  autoPlayed.add(key);
  return true;
}
export function pairClipResetAutoPlayedForTest(): void { autoPlayed.clear(); }

/** Auto sound only with the sound pref on, the read-aloud auto
 * gate open, the pair unmuted, and a prior user gesture on the
 * page. Otherwise the clip plays muted with its caption and a
 * tap-to-hear control. */
export function pairClipAutoSound(input: {
  soundOn: boolean; prefAllowsAuto: boolean; muted: boolean;
  hasUserActivation: boolean; saveData: boolean;
}): boolean {
  return input.soundOn && input.prefAllowsAuto && !input.muted
    && input.hasUserActivation && !input.saveData;
}

/** Tap-to-hear is still gated by the pair session mute AND the
 * global sound toggle: a tap never overrides sound-off. */
export function pairClipTapSound(input: {
  muted: boolean; soundOn: boolean;
}): boolean {
  return !input.muted && input.soundOn;
}
