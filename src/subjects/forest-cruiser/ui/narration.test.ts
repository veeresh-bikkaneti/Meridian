import { it } from "node:test";
import assert from "node:assert/strict";
import { activeWordIndex, parseNarrationManifest, pickUsVoice, sentenceChunks } from "./narration.ts";
it("manifest rejects accent mismatch and bad timings", () => {
  const good = { slug: "a", duration: 3, audio: "a.opus", accent: "us", blocks: [{ text: "Hi there", words: [{ text: "Hi", start: 0, end: 1 }, { text: "there", start: 1, end: 2 }] }] };
  assert.ok(parseNarrationManifest(good, "a"));
  assert.equal(parseNarrationManifest({ ...good, accent: "uk" }, "a"), null);
  assert.equal(parseNarrationManifest({ ...good, blocks: [{ text: "x", words: [{ text: "x", start: 2, end: 1 }] }] }, "a"), null);
});
it("word lookup clears in gaps", () => {
  const words = [{ text: "a", start: 0, end: 1 }, { text: "b", start: 2, end: 3 }];
  assert.equal(activeWordIndex(words, 0.5), 0);
  assert.equal(activeWordIndex(words, 1.5), -1);
  assert.equal(activeWordIndex(words, 2.5), 1);
});
it("voice pick prefers local natural US voices only", () => {
  const v = pickUsVoice([
    { name: "Remote Natural", lang: "en-US", localService: false },
    { name: "Local Neural", lang: "en_US", localService: true },
    { name: "Local Natural", lang: "en-US", localService: true },
    { name: "British Natural", lang: "en-GB", localService: true },
  ]);
  assert.equal(v?.name, "Local Natural");
  assert.equal(pickUsVoice([{ name: "Remote", lang: "en-US", localService: false }]), null);
});
it("sentence chunks respect the cap", () => {
  const chunks = sentenceChunks("One short sentence. ".repeat(40), 100);
  assert.ok(chunks.every((c) => c.length <= 100));
  assert.ok(chunks.length > 1);
});
