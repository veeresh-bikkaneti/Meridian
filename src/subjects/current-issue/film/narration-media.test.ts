/**
 * Recorded narration guard: every topic keeps one approved
 * narration file with captions and measured block timings
 * whose text is exactly the lesson narration. Word timings
 * are not asserted here — they must be measured, never
 * interpolated, and land with the shared player after #975.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CURRENT_ISSUE_TOPICS } from "../curriculum/topics.ts";

const mediaDir = join(dirname(fileURLToPath(import.meta.url)), "media");

it("current-issue: 7 topics, recorded narration + captions + measured blocks", () => {
  assert.equal(CURRENT_ISSUE_TOPICS.length, 7);
  for (const topic of CURRENT_ISSUE_TOPICS) {
    for (const ext of ["mp3", "mp4", "vtt", "timings.json"]) {
      assert.ok(existsSync(join(mediaDir, `${topic.slug}.${ext}`)), `${topic.slug}.${ext} missing`);
    }
    const timings = JSON.parse(readFileSync(join(mediaDir, `${topic.slug}.timings.json`), "utf8"));
    assert.equal(timings.slug, topic.slug);
    assert.equal(timings.timingMethod, "block-measured");
    assert.deepEqual(timings.blocks.map((b: { text: string }) => b.text), topic.narration);
    let previousEnd = 0;
    for (const block of timings.blocks) {
      assert.ok(block.start >= previousEnd, `${topic.slug} blocks out of order`);
      assert.ok(block.end > block.start, `${topic.slug} empty block`);
      previousEnd = block.end;
    }
    assert.ok(previousEnd <= timings.duration + 0.01, `${topic.slug} blocks overrun duration`);
  }
});
