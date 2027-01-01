import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { FOREST_LESSON_MEDIA, FOREST_PILOT_PREVIEW_LABEL } from "./lesson-media.ts";
import { FOREST_LESSONS } from "../lessons.ts";

type Block = { text: string; start: number; end: number;
  words: readonly (readonly [number, number])[] };

/** Measured timings only: every spoken word gets a real span, and the
 * boundaries must not be character-length interpolation of the block. */
function assertMeasuredTimings(block: Block, label: string) {
  const texts = block.text.split(/\s+/);
  assert.equal(block.words.length, texts.length, label);
  let last = block.start;
  for (const [start, end] of block.words) {
    assert.ok(end - start >= 0.05, `${label}: zero/tiny span [${start},${end}]`);
    assert.ok(start >= last, `${label}: non-monotonic span [${start},${end}]`);
    last = start;
  }
  const totalChars = texts.reduce((n, t) => n + t.length, 0);
  let cursor = block.start;
  let interpolated = true;
  block.words.forEach(([start, end], i) => {
    const dur = (block.end - block.start) * texts[i]!.length / totalChars;
    if (Math.abs(start - cursor) > 0.02 || Math.abs(end - (cursor + dur)) > 0.02) {
      interpolated = false;
    }
    cursor += dur;
  });
  assert.ok(!interpolated, `${label}: character-length interpolated timings`);
}

describe("forest lesson media", () => {
  it("word timings are measured: no zero-width or interpolated spans", () => {
    for (const media of Object.values(FOREST_LESSON_MEDIA)) {
      for (const block of media.transcript) assertMeasuredTimings(block, block.text);
    }
    // Sabotage controls: the guard must bite on fabricated timings.
    assert.throws(() => assertMeasuredTimings(
      { text: "Ranger Fern smiles", start: 0, end: 1,
        words: [[0, 0], [0, 0.4], [0.4, 1]] }, "zero-width"));
    assert.throws(() => assertMeasuredTimings(
      { text: "aa bbbb", start: 0, end: 3,
        words: [[0, 1], [1, 3]] }, "char-proportional"));
  });
  it("every topic narration captions match transcript, film still pending", () => {
    assert.equal(Object.keys(FOREST_LESSON_MEDIA).length, FOREST_LESSONS.length);
    for (const lesson of FOREST_LESSONS) {
      const media = FOREST_LESSON_MEDIA[lesson.topicId]!;
      assert.ok(media, lesson.topicId);
      assert.equal(media.status, "pending", lesson.topicId);
      const vtt = readFileSync("public" + media.captionsSrc, "utf8");
      const spoken = vtt.split("\n").filter((l) => l.trim() && !l.includes("-->") && l.trim() !== "WEBVTT")
        .map((l) => l.replace(/^NARRATOR: /, "")).join(" ");
      assert.equal(spoken, media.transcript.map((b) => b.text).join(" "), lesson.topicId);
      const timing = JSON.parse(readFileSync("public" + media.narrationTimingSrc, "utf8"));
      assert.equal(timing.blocks.length, media.transcript.length, lesson.topicId);
      assert.deepEqual(
        timing.blocks.map((b: { text: string; start: number; end: number; words: { start: number; end: number }[] }) =>
          ({ text: b.text, start: b.start, end: b.end, words: b.words.map((w) => [w.start, w.end]) })),
        media.transcript,
        lesson.topicId,
      );
      for (const block of media.transcript) {
        assert.equal(block.words.length, block.text.split(/\s+/).length, lesson.topicId);
        let last = block.start;
        for (const [start, end] of block.words) {
          assert.ok(start >= last && end > start, `${lesson.topicId} zero-width or interpolated word span ${start}-${end}`);
          last = start;
        }
      }
      assert.ok(statSync("public" + media.narrationSrc).size > 0, lesson.topicId);
      if (media.keyframeSrc) {
        assert.ok(statSync("public" + media.keyframeSrc).size > 0, lesson.topicId);
      }
    }
  });
});

describe("forest ADHD lesson UX", () => {
  it("next action, progress, numbered quick take capped at five", () => {
    const ui = readFileSync("src/subjects/forest-cruiser/ui/ForestBeta.tsx", "utf8");
    assert.match(ui, /Next action:/); assert.match(ui, /Progress:/);
    assert.match(ui, /forestQuickTake\(lesson\.id\)\.slice\(0, 5\)/);
    assert.match(ui, /lesson\.vocabulary\.slice\(0, 5\)/);
  });
});

describe("forest pilot preview label", () => {
  it("unfinished pilot is labelled honestly for kids, no production notes", () => {
    assert.equal(FOREST_LESSON_MEDIA["forest:tree-height"]!.pilotIncomplete, true);
    // Any playable film whose status is still pending is a preview
    // and must carry the honest label (meet-the-forest included).
    for (const [topicId, media] of Object.entries(FOREST_LESSON_MEDIA)) {
      if (media.filmSrc && media.status === "pending") {
        assert.equal(media.pilotIncomplete, true, topicId);
      }
    }
    assert.match(FOREST_PILOT_PREVIEW_LABEL, /not the finished film yet/);
    assert.doesNotMatch(FOREST_PILOT_PREVIEW_LABEL, /INCOMPLETE|gsap|three|Wan|REJECTED/i);
    const ui = readFileSync("src/subjects/forest-cruiser/ui/ForestBeta.tsx", "utf8");
    assert.match(ui, /pilotIncomplete[\s\S]*FOREST_PILOT_PREVIEW_LABEL/);
  });
});
