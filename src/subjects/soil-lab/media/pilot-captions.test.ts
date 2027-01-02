import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { TEXTURE_SEGMENT, TEXTURE_SEGMENT_LINES, FORMATION_HORIZONS_OWNER, FORMATION_HORIZONS_OWNER_LINES, STRUCTURE_COLOR_DRAINAGE_OWNER, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, PH_NUTRIENTS_FERTILITY_OWNER, PH_NUTRIENTS_FERTILITY_OWNER_LINES, soilFilmPreview, soilPreviewArticle, soilPreviewQualityNotes, EROSION_COMPLETE, EROSION_COMPLETE_LINES, LAND_COMPLETE, LAND_COMPLETE_LINES, SURVEY_COMPLETE, SURVEY_COMPLETE_LINES } from "./pilot-transcript.ts";

// Owner call 2026-12-31: raise the cap + split long films into
// chapters. Every film plays as per-scene clips at source
// resolution, <=6MB per lazy clip — never one squeezed file.
const FILMS = [
  [FORMATION_HORIZONS_OWNER, FORMATION_HORIZONS_OWNER_LINES],
  [TEXTURE_SEGMENT, TEXTURE_SEGMENT_LINES],
  [STRUCTURE_COLOR_DRAINAGE_OWNER, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES],
  [PH_NUTRIENTS_FERTILITY_OWNER, PH_NUTRIENTS_FERTILITY_OWNER_LINES],
  [EROSION_COMPLETE, EROSION_COMPLETE_LINES],
  [LAND_COMPLETE, LAND_COMPLETE_LINES],
  [SURVEY_COMPLETE, SURVEY_COMPLETE_LINES],
] as const;

describe("soil pilot segment captions", () => {
  it("all seven films: chapter clips sequential, VTT matches, delivered=source resolution, cap per clip", () => {
    // tkhd width/height are 16.16 fixed point at the box tail.
    const dims = (path: string) => {
      const buf = readFileSync(path); const at = buf.indexOf("tkhd");
      assert.ok(at > 0, path);
      const size = buf.readUInt32BE(at - 4);
      return [buf.readUInt32BE(at - 4 + size - 8) / 65536, buf.readUInt32BE(at - 4 + size - 4) / 65536];
    };
    for (const [seg, lines] of FILMS) {
      assert.equal(seg.status, "segment");
      assert.ok(seg.clipSrcs.length >= 1, seg.topicId);
      const allVtt = seg.clipCaptionsSrcs.map((c) => readFileSync("public" + c, "utf8")).join("\n");
      for (const line of lines)
        assert.ok(allVtt.includes(`${line.speaker}: ${line.text}`), `${seg.topicId}: ${line.text}`);
      seg.clipSrcs.forEach((clip, i) => {
        assert.deepEqual(dims("public" + clip), [...seg.clipSourceSizes[i]!], `${clip} delivered must equal recorded source resolution`);
        assert.ok(statSync("public" + clip).size <= 6_000_000, clip);
      });
      if (seg.cardLoopSrc)
        assert.ok(statSync("public" + seg.cardLoopSrc).size <= 160_000, seg.cardLoopSrc);
    }
    // One version per film: superseded squeezed duplicates stay gone.
    for (const gone of ["formation-horizons-owner.mp4","formation-horizons-flow-cut1.mp4","structure-color-drainage-owner.mp4","structure-color-drainage-flow-cut1.mp4","ph-nutrients-fertility-owner.mp4","ph-nutrients-fertility-flow-cut1.mp4","texture-feel-flow-preview-cut1.mp4","texture-feel-flow-complete-cut1.mp4","texture-feel-flow-complete-cut1.vtt","texture-feel-flow-complete-cut2.mp4","texture-feel-flow-complete-cut2.vtt","texture-feel-insert-cut2.mp4","formation-horizons.vtt","formation-horizons-pilot-cut5.vtt","formation-horizons.opus","formation-horizons.narration.json","erosion-conservation-flow-complete-cut1.mp4","erosion-conservation-flow-complete-cut1.vtt","land-capability-use-flow-complete-cut1.mp4","land-capability-use-flow-complete-cut1.vtt","survey-maps-site-flow-complete-cut1.mp4","survey-maps-site-flow-complete-cut1.vtt"])
      assert.ok(!existsSync("public/media/soil/" + gone), gone);
  });
  it("formation preview is the owner cut, never the legacy 89-second pilot", () => {
    const preview = soilFilmPreview("soil:formation-horizons");
    assert.equal(preview?.segment, FORMATION_HORIZONS_OWNER);
    assert.equal(preview?.segment.seconds, 80);
    assert.equal(preview?.lines, FORMATION_HORIZONS_OWNER_LINES);
  });
  it("declared seconds equal the rounded clip-duration sum, article matches speech", () => {
    for (const [seg] of FILMS)
      assert.equal(seg.seconds, Math.round(seg.clipDurations.reduce((a, b) => a + b, 0)),
        `${seg.topicId} declared ${seg.seconds}s vs clips ${seg.clipDurations.join("+")}`);
    // Negative grammar cases: never "a 81-second", never "an 78-second".
    for (const n of [8, 11, 18, 80, 81, 87, 88, 89]) assert.equal(soilPreviewArticle(n), "an", `${n}`);
    for (const n of [7, 12, 78, 90, 110, 138, 180]) assert.equal(soilPreviewArticle(n), "a", `${n}`);
  });
  it("every preview's chapters/pauses land inside its own film, on its own topic", () => {
    for (const topicId of ["soil:formation-horizons", "soil:texture-feel",
      "soil:structure-color-drainage", "soil:ph-nutrients-fertility",
      "soil:erosion-conservation", "soil:land-capability-use", "soil:survey-maps-site"]) {
      const preview = soilFilmPreview(topicId);
      assert.ok(preview, topicId);
      for (const chapter of preview.chapters)
        assert.ok(chapter.startSeconds < preview.segment.seconds,
          `${topicId} chapter ${chapter.label} at ${chapter.startSeconds}s of ${preview.segment.seconds}s`);
      assert.ok(preview.pauses.length >= 1, `${topicId} pauses populated`);
      for (const pause of preview.pauses) {
        assert.ok(pause.atSeconds < preview.segment.seconds,
          `${topicId} pause at ${pause.atSeconds}s of ${preview.segment.seconds}s`);
        if (topicId !== "soil:texture-feel")
          assert.ok(!/pinch|ribbon/i.test(pause.label), `${topicId} pause borrows texture: ${pause.label}`);
      }
    }
  });
  it("owner transcripts never invert the speakers on a confirm line", () => {
    for (const lines of [FORMATION_HORIZONS_OWNER_LINES, STRUCTURE_COLOR_DRAINAGE_OWNER_LINES, PH_NUTRIENTS_FERTILITY_OWNER_LINES])
      for (const line of lines)
        if (line.text.startsWith("Exactly")) assert.equal(line.speaker, "EXPERT", line.text);
  });
  it("preview notes name below-HD scenes plainly, HD films stay silent", () => {
    const notes = (id: string) => soilPreviewQualityNotes(soilFilmPreview(id)!).join(" ");
    for (const id of ["soil:erosion-conservation", "soil:land-capability-use", "soil:survey-maps-site"])
      assert.match(notes(id), /Scene 2 is 640×360/, id);
    assert.match(notes("soil:ph-nutrients-fertility"), /Scene 8 is 640×360/);
    assert.equal(notes("soil:texture-feel"), "");
    assert.equal(notes("soil:formation-horizons"), "");
    assert.equal(notes("soil:structure-color-drainage"), "");
  });
});
