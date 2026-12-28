import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { PILOT_SEGMENT, PILOT_SEGMENT_LINES, TEXTURE_SEGMENT, TEXTURE_SEGMENT_LINES } from "./pilot-transcript.ts";

describe("soil pilot segment captions", () => {
  it("WebVTT matches transcript word for word", () => {
    const vtt = readFileSync("public" + PILOT_SEGMENT.captionsSrc, "utf8");
    const spoken = vtt.split("\n").filter((l) => /^(CHILD|EXPERT|NARRATOR):/.test(l))
      .map((l) => l.replace(/^(CHILD|EXPERT|NARRATOR): /, "")).join(" ");
    assert.equal(spoken, PILOT_SEGMENT_LINES.map((l) => l.text).join(" "));
  });
  it("segment assets within size budgets, still not a ready film", () => {
    assert.ok(statSync("public" + PILOT_SEGMENT.filmSrc).size <= 3_000_000);
    assert.ok(statSync("public" + PILOT_SEGMENT.cardLoopSrc).size <= 160_000);
    assert.equal(PILOT_SEGMENT.status, "segment");
  });
  it("texture insert WebVTT matches transcript, assets in budget", () => {
    const vtt = readFileSync("public" + TEXTURE_SEGMENT.captionsSrc, "utf8");
    const spoken = vtt.split("\n").filter((l) => /^(CHILD|EXPERT|NARRATOR):/.test(l))
      .map((l) => l.replace(/^(CHILD|EXPERT|NARRATOR): /, "")).join(" ");
    assert.equal(spoken, TEXTURE_SEGMENT_LINES.map((l) => l.text).join(" "));
    assert.ok(statSync("public" + TEXTURE_SEGMENT.filmSrc).size <= 3_000_000);
    assert.ok(statSync("public" + TEXTURE_SEGMENT.cardLoopSrc).size <= 160_000);
    assert.equal(TEXTURE_SEGMENT.status, "segment");
  });
});
