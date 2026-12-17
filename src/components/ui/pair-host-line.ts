/** Pure PairHost decisions (FW-09.10), split out for unit tests. */
import {
  PAIR_SCRIPTS,
  type PairMoment,
  type PairSurface,
} from "../../game/loop/detective/pair-scripts.ts";

/** Poses per moment: celebrate correct/finished, cheer up
 * wrong/unsolved; open/question reuse the cheer-up drawings with
 * distinct motion (walk-in / lean) — no separate non-ending art
 * exists yet, named honestly in the PR. */
export function pairMomentPoses(moment: PairMoment): {
  holmes: "celebrate-jump" | "high-five" | "ack";
  watson: "celebrate-jump" | "high-five" | "station-idle";
} {
  if (moment === "correct") return { holmes: "celebrate-jump", watson: "celebrate-jump" };
  if (moment === "finished") return { holmes: "high-five", watson: "high-five" };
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

