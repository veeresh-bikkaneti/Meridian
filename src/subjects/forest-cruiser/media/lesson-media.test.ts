import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { FOREST_LESSON_MEDIA } from "./lesson-media.ts";

describe("forest lesson media", () => {
  it("meet-the-forest captions match transcript, film still pending", () => {
    const media = FOREST_LESSON_MEDIA["forest:meet-the-forest"]!;
    assert.equal(media.status, "pending");
    const vtt = readFileSync("public" + media.captionsSrc, "utf8");
    const spoken = vtt.split("\n").filter((l) => l.startsWith("NARRATOR: "))
      .map((l) => l.replace(/^NARRATOR: /, "")).join(" ");
    assert.equal(spoken, media.transcript.join(" "));
    const timing = JSON.parse(readFileSync("public" + media.narrationTimingSrc, "utf8"));
    assert.equal(timing.blocks.length, media.transcript.length);
    assert.ok(statSync("public" + media.narrationSrc).size > 0);
    assert.ok(statSync("public" + media.keyframeSrc).size > 0);
  });
});
