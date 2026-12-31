import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { PILOT_SEGMENT, PILOT_SEGMENT_LINES, TEXTURE_SEGMENT, TEXTURE_SEGMENT_LINES, FORMATION_HORIZONS_OWNER, FORMATION_HORIZONS_OWNER_LINES, STRUCTURE_COLOR_DRAINAGE_OWNER, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, PH_NUTRIENTS_FERTILITY_OWNER, PH_NUTRIENTS_FERTILITY_OWNER_LINES, soilFilmPreview } from "./pilot-transcript.ts";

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
  it("owner films: VTT matches screenplay, 720p under 16MB asset ceiling", () => {
    for (const [seg, lines] of [[FORMATION_HORIZONS_OWNER, FORMATION_HORIZONS_OWNER_LINES],[STRUCTURE_COLOR_DRAINAGE_OWNER, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES],[PH_NUTRIENTS_FERTILITY_OWNER, PH_NUTRIENTS_FERTILITY_OWNER_LINES]] as const) {
      const vtt = readFileSync("public" + seg.captionsSrc, "utf8");
      const spoken = vtt.split("\n").filter((l) => /^(CHILD|EXPERT):/.test(l)).map((l) => l.replace(/^(CHILD|EXPERT): /, "")).join(" ");
      assert.equal(spoken, lines.map((l) => l.text).join(" "));
      // 32-36MB stream-copy concat broke build:pages prerender (asset ceiling):
      // every public film must stay well under 25MiB or / prerenders 500.
      assert.ok(statSync("public" + seg.filmSrc).size <= 16_000_000, seg.filmSrc);
      assert.equal(seg.status, "segment");
    }
  });
  it("every preview's chapters/pauses land inside its own film, on its own topic", () => {
    // Council+blackbox 2026-12-31: formation's pause sat at 85s
    // on an 80s cut; structure/pH reused the texture pinch pause.
    for (const topicId of ["soil:formation-horizons", "soil:texture-feel",
      "soil:structure-color-drainage", "soil:ph-nutrients-fertility"]) {
      const preview = soilFilmPreview(topicId);
      assert.ok(preview, topicId);
      for (const chapter of preview.chapters)
        assert.ok(chapter.startSeconds < preview.segment.seconds,
          `${topicId} chapter ${chapter.label} at ${chapter.startSeconds}s of ${preview.segment.seconds}s`);
      for (const pause of preview.pauses) {
        assert.ok(pause.atSeconds < preview.segment.seconds,
          `${topicId} pause at ${pause.atSeconds}s of ${preview.segment.seconds}s`);
        if (topicId !== "soil:texture-feel")
          assert.ok(!/pinch|ribbon/i.test(pause.label), `${topicId} pause borrows texture: ${pause.label}`);
      }
    }
  });
  it("owner transcripts never invert the speakers on a confirm line", () => {
    // "Exactly." confirms the child's question — it is the
    // expert's line, in transcript and VTT alike.
    for (const lines of [FORMATION_HORIZONS_OWNER_LINES, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, PH_NUTRIENTS_FERTILITY_OWNER_LINES])
      for (const line of lines)
        if (line.text.startsWith("Exactly")) assert.equal(line.speaker, "EXPERT", line.text);
  });
});
