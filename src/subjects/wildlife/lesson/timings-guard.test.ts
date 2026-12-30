/**
 * Guard against distributed (fake) word timings.
 *
 * Measured speech does not spend the same time on every
 * letter: function words flash by, list items pause, final
 * words stretch. Word spans manufactured by distributing a
 * sentence span in proportion to character length do spend
 * a near-constant seconds-per-letter on every word.
 *
 * The spread metric is the coefficient of variation
 * (population stdev / mean) of seconds-per-letter within
 * one sentence, punctuation-only tokens (em dashes)
 * excluded. The distributed Migration spans this guard was
 * written for scored 0.001-0.027 per sentence; every
 * force-aligned sentence across the seven topics scores
 * above 0.33. The ceiling sits between the two, far
 * from both, so honest re-alignment cannot trip it and
 * proportional distribution cannot pass it.
 *
 * The manifest copy of the spans is pinned to these player
 * timings word for word by narration-player.test.ts, so
 * guarding this copy guards both.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  WILDLIFE_NARRATION_TIMINGS,
  type TimedWord,
} from "./narration-timings.ts";

/** Sentences at or below this spread are proportional, not measured. */
const DISTRIBUTED_SPREAD_CEILING = 0.1;
/** Fewer spoken words than this cannot be judged by spread. */
const MIN_JUDGED_WORDS = 4;
const EXPECTED_TOPICS = 7;

function letters(text: string): number {
  return text.replace(/[^A-Za-z]/g, "").length;
}

function sentencesOf(words: readonly TimedWord[]): TimedWord[][] {
  const sentences: TimedWord[][] = [];
  let current: TimedWord[] = [];
  for (const word of words) {
    current.push(word);
    if (/[.!?]$/.test(word.text)) {
      sentences.push(current);
      current = [];
    }
  }
  if (current.length > 0) sentences.push(current);
  return sentences;
}

/** Coefficient of variation of seconds-per-letter, or null if unjudgeable. */
function spread(sentence: readonly TimedWord[]): number | null {
  const rates = sentence
    .filter((word) => letters(word.text) > 0)
    .map((word) => (word.end - word.start) / letters(word.text));
  if (rates.length < MIN_JUDGED_WORDS) return null;
  const mean = rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
  if (mean <= 0) return null;
  const variance =
    rates.reduce((sum, rate) => sum + (rate - mean) ** 2, 0) / rates.length;
  return Math.sqrt(variance) / mean;
}

describe("narration timings are measured, not distributed", () => {
  it("no sentence spends a constant time per letter", () => {
    const topics = Object.entries(WILDLIFE_NARRATION_TIMINGS);
    assert.equal(topics.length, EXPECTED_TOPICS);
    const offenders: string[] = [];
    for (const [lessonId, paragraphs] of topics) {
      let judged = 0;
      for (const paragraph of paragraphs) {
        for (const sentence of sentencesOf(paragraph.words)) {
          const value = spread(sentence);
          if (value === null) continue;
          judged += 1;
          if (value <= DISTRIBUTED_SPREAD_CEILING) {
            offenders.push(
              `${lessonId} "${sentence.map((w) => w.text).join(" ")}" ` +
                `spread ${value.toFixed(3)} <= ${DISTRIBUTED_SPREAD_CEILING}`,
            );
          }
        }
      }
      assert.ok(judged > 0, `${lessonId}: no sentences judged`);
    }
    assert.deepEqual(
      offenders,
      [],
      `proportional (distributed) word spans:\n${offenders.join("\n")}`,
    );
  });
});
