/**
 * Dark-land leak guard (rock P1, PR #916): a subject whose
 * "Coming soon" card is already visible on prod (planned but
 * unreleased — Mental Math) must not gain new card art/film in a
 * dark-land PR; that art lands in the flip PR only. Negative
 * test: wiring mental-math media here must turn this red.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const media = readFileSync(join(here, "../../assets/why-learn/subject-card-media.ts"), "utf8");
const mediaRecord = media.slice(media.indexOf("SUBJECT_CARD_MEDIA"), media.indexOf("SUBJECT_CARD_STILLS"));

describe("dark-land leak guard", () => {
  it("mental-math has no card film while its Coming-soon card is live", () => {
    assert.ok(!mediaRecord.includes('"mental-math"'), "no mental-math film entry before flip");
    assert.ok(!media.includes("mental-math-film"), "mental-math film not imported before flip");
  });
  it("mental-math still is the math placeholder still until flip", () => {
    assert.ok(media.includes('"mental-math": mathStillUrl'), "placeholder still kept");
    assert.ok(!media.includes("mental-math-still"), "own still deferred to flip");
  });
});
