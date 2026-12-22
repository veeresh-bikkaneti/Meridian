/** Pure PairHost decisions (FW-09.10), split out for unit tests.
 * Shared-UI presentation only: the script catalogue and the
 * voice/sound/read-aloud services are injected by the mounting
 * screen through PairHostDeps, so this module (and pair-host.tsx)
 * import no game-domain code. */
export type PairSurface = "flags" | "expedition" | "review-misses";
export type PairMoment = "open" | "question" | "correct" | "wrong" | "finished" | "unsolved";
export interface PairLine { who: "holmes" | "watson"; text: string; gesture: string }
export type PairScripts = Record<PairSurface, Record<PairMoment, PairLine>>;
/** One-voice claim handle: release() gives the channel back. */
export interface PairVoiceClaim { release(): void }
/** Game-domain services a mounting screen wires into PairHost. */
export interface PairHostDeps {
  scripts: PairScripts;
  claimVoice: (
    owner: string,
    stop: () => void,
    opts: { userInitiated: boolean },
  ) => PairVoiceClaim | null;
  isSoundEnabled: () => boolean;
  /** Read-aloud pref allows auto-speech right now (effect-time). */
  prefAllowsAuto: () => boolean;
}

/** Articulated motion per moment (detective.css pair-motion-*):
 * walk-in greeting, talking question, jump+clap celebrate,
 * high-five/handshake-pump finish, cheer-up nod+wave. */
export type PairMotion = "walk" | "talk" | "jump" | "high-five" | "cheer" | "handshake";
export function pairMomentMotion(moment: PairMoment): PairMotion {
  if (moment === "open") return "walk";
  if (moment === "question") return "talk";
  if (moment === "correct") return "jump";
  if (moment === "finished") return "handshake";
  return "cheer";
}

/** Mount greeting: every host opens with moment=open ("Hey kids"
 * walk-in), then hands over to the surface's real moment. */
export function pairDisplayMoment(greeted: boolean, moment: PairMoment): PairMoment {
  return greeted ? moment : "open";
}

/** Poses per moment: celebrate correct/finished, cheer up
 * wrong/unsolved; open walks in on the ack/station drawings with
 * the full walk cycle (legs/knees/arms), question talks. */
export function pairMomentPoses(moment: PairMoment): {
  holmes: "walk" | "celebrate-jump" | "high-five" | "ack" | "handshake";
  watson: "walk" | "celebrate-jump" | "clap" | "high-five" | "station-idle" | "handshake";
} {
  if (moment === "open") return { holmes: "walk", watson: "walk" };
  if (moment === "correct") return { holmes: "celebrate-jump", watson: "clap" };
  // Finished = handshake: both reach toward each other, palms meet
  // and pump (rig pose "handshake"); high-five stays the summary
  // celebration pose.
  if (moment === "finished") return { holmes: "handshake", watson: "handshake" };
  return { holmes: "ack", watson: "station-idle" };
}

/** The exact words spoken: catalogue line, plus shown question. */
export function pairSpokenText(
  scripts: PairScripts,
  surface: PairSurface,
  moment: PairMoment,
  questionText?: string,
): string {
  const line = scripts[surface][moment].text;
  return moment === "question" && questionText ? `${line} ${questionText}` : line;
}

/** Device-voice character per speaker (generated TTS, not clips). */
export function pairVoiceParams(who: "holmes" | "watson"): { pitch: number; rate: number } {
  return who === "holmes" ? { pitch: 0.8, rate: 0.95 } : { pitch: 1.15, rate: 1.0 };
}


/** Auto-speech gate (review cure): surface autoSpeak AND the kid's
 * read-aloud pref (sometimes/never = tap only, never auto), sound on,
 * not muted by tapping Holmes, not Save-Data/slow-2g, and under the
 * 1-2 beat cap per mount. Greeting no longer overrides the pref. */
export interface PairAutoGate {
  prefAllowsAuto: boolean;
  soundOn: boolean;
  muted: boolean;
  connectionAllowsAuto: boolean;
  autoBeatsUsed: number;
}
export const PAIR_AUTO_BEAT_CAP = 2;
export function pairShouldAutoSpeak(autoSpeak: boolean, moment: PairMoment, gate?: PairAutoGate): boolean {
  if (!autoSpeak) return false;
  if (!gate) return true;
  return gate.prefAllowsAuto && gate.soundOn && !gate.muted
    && gate.connectionAllowsAuto && gate.autoBeatsUsed < PAIR_AUTO_BEAT_CAP;
}

/** Save-Data / slow-2g: no auto-speech (caption + tap stay). Pure. */
export function pairConnectionAllowsAuto(
  connection?: { saveData?: boolean; effectiveType?: string } | null,
): boolean {
  try {
    if (!connection) return true;
    if (connection.saveData === true) return false;
    return connection.effectiveType !== "slow-2g" && connection.effectiveType !== "2g";
  } catch { return true; }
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

/** Watchdog for device speech: some headless/voiceless engines
 * never fire utterance end, which would hold the one-voice claim
 * forever and block every later line. Release after a generous
 * estimate of the spoken duration. */
export function pairSpeechWatchdogMs(text: string): number {
  return Math.min(20000, Math.max(4000, text.length * 110));
}

/** Continuous-motion budget per beat (WCAG 2.2.2, edge addendum
 * P1.1): greeting -> question chain and speaking remounts share
 * ONE 4.8s window; only a new beat (result moment / new speakKey)
 * or a user tap (Hear it, unmute) opens a fresh window. Mute
 * stills motion at once. */
export const PAIR_MOTION_BUDGET_MS = 4800;
export function pairMotionWindowResets(prev: PairMoment, next: PairMoment): boolean {
  if (prev === next) return false;
  // The chained path: greeting hands straight to the question.
  return !(prev === "open" && next === "question");
}
