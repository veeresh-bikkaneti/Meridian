import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { COURSEWORK, certificateLines, courseworkFor, videoEmbedUrl } from "./coursework.ts";

describe("coursework extras (slice B)", () => {
  it("every dark station has a certificate; released subjects get none", () => {
    for (const id of ["mental-math","soil-lab","water-watershed","forest-cruiser","wildlife","field-maps","current-issue","field-plan"])
      assert.ok(COURSEWORK[id]?.certificate, id);
    assert.deepEqual(courseworkFor("math"), {});
    assert.deepEqual(courseworkFor("physics"), {});
  });
  it("read-more citations are official https; videos educator-flagged", () => {
    for (const [id, extras] of Object.entries(COURSEWORK)) {
      if (!extras.readMore) continue;
      assert.ok(extras.readMore.url.startsWith("https://"), id);
      if (extras.readMore.video) assert.equal(extras.readMore.video.educatorVerify, true, id);
    }
  });
  it("certificate name is trimmed, capped, fallback when blank", () => {
    assert.equal(certificateLines("  Ada  ", "Wildlife")[1], "Ada");
    assert.equal(certificateLines("", "Wildlife")[1], "A Meridian explorer");
    assert.equal(certificateLines("x".repeat(60), "Wildlife")[1].length, 40);
  });
  it("video embed is nocookie with captions on", () => {
    const url = videoEmbedUrl("GGOlI4c7ZJ0");
    assert.ok(url.startsWith("https://www.youtube-nocookie.com/embed/"));
    assert.ok(url.includes("cc_load_policy=1"));
  });
  it("field plan is labelled an oral practice substitute", () => {
    assert.ok(COURSEWORK["field-plan"].certificate.stationLabel.includes("substitute"));
  });
});
