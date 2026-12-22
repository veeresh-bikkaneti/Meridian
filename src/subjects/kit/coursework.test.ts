import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { COURSEWORK, certificateLines, courseworkFor, videoWatchUrl } from "./coursework.ts";
import { CURRENT_ISSUE_RECORDS } from "../current-issue/items.ts";
import { FIELD_PLAN_RECORDS } from "../field-plan/items.ts";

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
  it("video is an external watch link, never an embed (no CSP widening)", () => {
    assert.equal(videoWatchUrl("GGOlI4c7ZJ0"), "https://www.youtube.com/watch?v=GGOlI4c7ZJ0");
  });
  it("correct-choice position varies in current-issue and field-plan (no position leak)", () => {
    for (const records of [CURRENT_ISSUE_RECORDS, FIELD_PLAN_RECORDS]) {
      const positions = records.map((r) => r.answer.choices.indexOf(r.answer.correct));
      assert.ok(positions.every((pos) => pos >= 0));
      assert.ok(new Set(positions).size >= 3, `positions ${positions}`);
      for (const pos of new Set(positions))
        assert.ok(positions.filter((x) => x === pos).length <= Math.ceil(records.length / 2));
    }
  });
  it("field plan is labelled an oral practice substitute", () => {
    assert.ok(COURSEWORK["field-plan"].certificate.stationLabel.includes("substitute"));
  });
});
