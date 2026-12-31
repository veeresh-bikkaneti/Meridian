import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { PILOT_SEGMENT, PILOT_SEGMENT_LINES, TEXTURE_SEGMENT, TEXTURE_SEGMENT_LINES, FORMATION_HORIZONS_OWNER, FORMATION_HORIZONS_OWNER_LINES, STRUCTURE_COLOR_DRAINAGE_OWNER, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, PH_NUTRIENTS_FERTILITY_OWNER, PH_NUTRIENTS_FERTILITY_OWNER_LINES, soilFilmPreview, soilPreviewQualityNotes, EROSION_SCENE2, EROSION_SCENE2_LINES, LAND_SCENE2, LAND_SCENE2_LINES, SURVEY_SCENE2, SURVEY_SCENE2_LINES } from "./pilot-transcript.ts";

describe("soil pilot segment captions", () => {
  it("WebVTT matches transcript word for word", () => {
    const vtt = readFileSync("public" + PILOT_SEGMENT.captionsSrc, "utf8");
    const spoken = vtt.split("\n").filter((l) => /^(CHILD|EXPERT|NARRATOR):/.test(l))
      .map((l) => l.replace(/^(CHILD|EXPERT|NARRATOR): /, "")).join(" ");
    assert.equal(spoken, PILOT_SEGMENT_LINES.map((l) => l.text).join(" "));
  });
  it("segment assets within size budgets, still not a ready film", () => {
    assert.ok(statSync("public" + PILOT_SEGMENT.filmSrc).size <= 6_000_000);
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
  it("owner films: original clips sequential, VTT matches, delivered=source resolution", () => {
    // tkhd width/height are 16.16 fixed point at the box tail.
    const dims = (path: string) => {
      const buf = readFileSync(path); const at = buf.indexOf("tkhd");
      assert.ok(at > 0, path);
      const size = buf.readUInt32BE(at - 4);
      return [buf.readUInt32BE(at - 4 + size - 8) / 65536, buf.readUInt32BE(at - 4 + size - 4) / 65536];
    };
    for (const [seg, lines] of [[FORMATION_HORIZONS_OWNER, FORMATION_HORIZONS_OWNER_LINES],[STRUCTURE_COLOR_DRAINAGE_OWNER, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES],[PH_NUTRIENTS_FERTILITY_OWNER, PH_NUTRIENTS_FERTILITY_OWNER_LINES]] as const) {
      assert.equal(seg.clipSrcs.length, lines.length);
      seg.clipSrcs.forEach((clip, i) => {
        assert.deepEqual(dims("public" + clip), [seg.sourceWidth, seg.sourceHeight], clip);
        assert.ok(statSync("public" + clip).size <= 6_000_000, clip);
        const vtt = readFileSync("public" + seg.clipCaptionsSrcs[i], "utf8");
        assert.ok(vtt.includes(`${lines[i]!.speaker}: ${lines[i]!.text}`), clip);
      });
      assert.equal(seg.status, "segment");
    }
    // One version per film: superseded duplicates must stay gone.
    for (const gone of ["formation-horizons-owner.mp4","formation-horizons-flow-cut1.mp4","structure-color-drainage-owner.mp4","structure-color-drainage-flow-cut1.mp4","ph-nutrients-fertility-owner.mp4","ph-nutrients-fertility-flow-cut1.mp4","texture-feel-flow-preview-cut1.mp4"])
      assert.ok(!existsSync("public/media/soil/" + gone), gone);
    // Scene-2 supplied sources are 640x360, flagged not upscaled.
    for (const slug of ["erosion-conservation","land-capability-use","survey-maps-site"])
      assert.deepEqual(dims(`public/media/soil/${slug}-scene02.mp4`), [640, 360], slug);
    assert.deepEqual(dims("public" + TEXTURE_SEGMENT.filmSrc), [854, 480]);
  });
  it("every preview's chapters/pauses land inside its own film, on its own topic", () => {
    // Council+blackbox 2026-12-31: formation's pause sat at 85s
    // on an 80s cut; structure/pH reused the texture pinch pause.
    for (const topicId of ["soil:formation-horizons", "soil:texture-feel",
      "soil:structure-color-drainage", "soil:ph-nutrients-fertility",
      "soil:erosion-conservation", "soil:land-capability-use", "soil:survey-maps-site"]) {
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
  it("preview notes name below-HD size and missing scenes, plainly", () => {
    const notes = (id: string) => soilPreviewQualityNotes(soilFilmPreview(id)!).join(" ");
    assert.match(notes("soil:erosion-conservation"), /640×360/);
    assert.match(notes("soil:erosion-conservation"), /Only Scene 2 is here/);
    assert.match(notes("soil:land-capability-use"), /640×360/);
    assert.match(notes("soil:survey-maps-site"), /640×360/);
    assert.match(notes("soil:texture-feel"), /854×480/);
    assert.match(notes("soil:ph-nutrients-fertility"), /Scene 8 is missing/);
    assert.equal(notes("soil:formation-horizons"), "");
    assert.equal(notes("soil:structure-color-drainage"), "");
  });
  it("scene-2 preview VTT matches its transcript word for word", () => {
    for (const [seg, lines] of [[EROSION_SCENE2, EROSION_SCENE2_LINES],
      [LAND_SCENE2, LAND_SCENE2_LINES], [SURVEY_SCENE2, SURVEY_SCENE2_LINES]] as const) {
      const vtt = readFileSync("public" + seg.captionsSrc, "utf8");
      for (const line of lines)
        assert.ok(vtt.includes(`${line.speaker}: ${line.text}`), seg.captionsSrc);
    }
  });
});
