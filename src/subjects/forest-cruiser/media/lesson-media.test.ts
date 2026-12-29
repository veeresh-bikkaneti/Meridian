import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { FOREST_LESSON_MEDIA } from "./lesson-media.ts";
import { FOREST_LESSONS } from "../lessons.ts";

describe("forest lesson media", () => {
  it("every topic narration captions match transcript, film still pending", () => {
    assert.equal(Object.keys(FOREST_LESSON_MEDIA).length, FOREST_LESSONS.length);
    for (const lesson of FOREST_LESSONS) {
      const media = FOREST_LESSON_MEDIA[lesson.topicId]!;
      assert.ok(media, lesson.topicId);
      assert.equal(media.status, "pending", lesson.topicId);
      const vtt = readFileSync("public" + media.captionsSrc, "utf8");
      const spoken = vtt.split("\n").filter((l) => l.startsWith("NARRATOR: "))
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
