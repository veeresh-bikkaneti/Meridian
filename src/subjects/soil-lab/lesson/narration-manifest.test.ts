/** Recorded Soil lesson narration: one af_heart audio file per
 * topic, captions and measured sentence/word timings that match
 * the lesson paragraphs word for word. Regenerate with
 * scripts/record-lesson-narration.py; never hand-edit timings. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { SOIL_LESSONS } from "../curriculum/topics.ts";
import {
  validNarrationManifest, type NarrationManifest,
} from "../../../platform/audio/lesson-narration.ts";

const paragraphsOf = (topicId: string): string[] => {
  const lesson = SOIL_LESSONS.find((l) => l.topicId === topicId)!;
  return [lesson.story, lesson.demo, ...lesson.teach, lesson.workedExample];
};

describe("soil lesson narration manifests", () => {
  it("every topic has one recorded narration matching its lesson", () => {
    const audioHashes = new Set<string>();
    for (const lesson of SOIL_LESSONS) {
      const slug = lesson.topicId.replace("soil:", "");
      const manifest = JSON.parse(
        readFileSync(`public/media/soil/${slug}-lesson.narration.json`, "utf8"),
      ) as NarrationManifest;
      assert.ok(validNarrationManifest(manifest), `${slug} manifest validates`);
      assert.equal(manifest.voice, "af_heart", slug);
      assert.equal(manifest.audio, `media/soil/${slug}-lesson.opus`, slug);
      assert.equal(manifest.captions, `media/soil/${slug}-lesson.vtt`, slug);
      const paragraphs = paragraphsOf(lesson.topicId);
      assert.equal(
        manifest.contentHash,
        createHash("sha256").update(paragraphs.join("\n\n")).digest("hex"),
        `${slug} narration matches the current lesson text`,
      );
      assert.deepEqual(manifest.blocks.map((b) => b.text), paragraphs, slug);

      let previousEnd = 0;
      for (const block of manifest.blocks) {
        assert.equal(
          block.words.map((w) => w.text).join(" "), block.text,
          `${slug} words match the paragraph`,
        );
        assert.equal(
          (block.sentences ?? []).map((s) => s.text).join(" "), block.text,
          `${slug} sentences match the paragraph`,
        );
        for (const word of block.words) {
          assert.ok(word.start >= previousEnd && word.end > word.start,
            `${slug} word timings ordered at ${word.text}`);
          assert.ok(word.end <= (manifest.duration ?? 0), `${slug} word inside audio`);
          previousEnd = word.end;
        }
        for (const sentence of block.sentences ?? []) {
          const inside = block.words.filter(
            (w) => w.start >= sentence.start && w.end <= sentence.end);
          assert.equal(inside.map((w) => w.text).join(" "), sentence.text,
            `${slug} sentence timing covers its words`);
        }
      }

      const vtt = readFileSync(`public/${manifest.captions}`, "utf8");
      const captioned = vtt.split("\n").filter((l) => l.startsWith("NARRATOR: "))
        .map((l) => l.replace("NARRATOR: ", "")).join(" ");
      assert.equal(captioned, paragraphs.join(" "), `${slug} captions match`);

      const audio = readFileSync(`public/${manifest.audio}`);
      assert.ok(statSync(`public/${manifest.audio}`).size <= 700_000,
        `${slug} audio within budget`);
      const hash = createHash("sha256").update(audio).digest("hex");
      assert.ok(!audioHashes.has(hash), `${slug} audio is not a duplicate`);
      audioHashes.add(hash);
    }
    assert.equal(audioHashes.size, SOIL_LESSONS.length);
  });
});

describe("soil ADHD lesson UX", () => {
  it("next action, progress, numbered short take, Play before story", () => {
    const ui = readFileSync("src/subjects/soil-lab/lesson/SoilLessonPanel.tsx", "utf8");
    assert.match(ui, /Next action:/); assert.match(ui, /Progress:/);
    assert.match(ui, /lesson\.shortTake\.map/);
    assert.match(ui, /lesson\.covers\.map/);
    assert.match(ui, /lesson\.moreWords\]\.slice\(0, 5\)/);
    assert.match(ui, /Read from paragraph/); assert.match(ui, /minHeight: 44/);
    // Narration Play + story near the top: Play renders before
    // the story, diagrams are collapsed after it, and there is
    // no honor-click practice button.
    assert.match(ui, /useState\(false\);\n  const narration/, "Read more starts collapsed");
    assert.ok(ui.indexOf("Play narration") < ui.indexOf("the full story in short sections"));
    assert.ok(ui.indexOf("the full story in short sections") < ui.indexOf("Diagrams — tap to open"));
    assert.ok(!ui.includes("Practice done — start"), "no honor-click practice button");
    assert.match(ui, /evaluatePracticeAttempt/);
    assert.match(ui, /certificateLines/);
  });
});
