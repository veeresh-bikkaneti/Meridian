/** Pure PairHost decisions (FW-09.10), split out for unit tests. */
import {
  PAIR_SCRIPTS,
  type PairMoment,
  type PairSurface,
} from "../../game/loop/detective/pair-scripts.ts";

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
  surface: PairSurface,
  moment: PairMoment,
  questionText?: string,
): string {
  const line = PAIR_SCRIPTS[surface][moment].text;
  return moment === "question" && questionText ? `${line} ${questionText}` : line;
}

/** Device-voice character per speaker (generated TTS, not clips). */
export function pairVoiceParams(who: "holmes" | "watson"): { pitch: number; rate: number } {
  return who === "holmes" ? { pitch: 0.8, rate: 0.95 } : { pitch: 1.15, rate: 1.0 };
}


/** Greeting always speaks; other moments obey the surface's
 * autoSpeak (expedition question + summary are tap-to-hear). */
export function pairShouldAutoSpeak(autoSpeak: boolean, moment: PairMoment): boolean {
  return autoSpeak || moment === "open";
}

/** Watchdog for device speech: some headless/voiceless engines
 * never fire utterance end, which would hold the one-voice claim
 * forever and block every later line. Release after a generous
 * estimate of the spoken duration. */
export function pairSpeechWatchdogMs(text: string): number {
  return Math.min(20000, Math.max(4000, text.length * 110));
}
