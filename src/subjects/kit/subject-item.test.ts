/**
 * SubjectItem schema pins — negative-first sabotage controls for the
 * Envirothon schema freeze: taughtConcepts are concept-id slugs (the
 * same ConceptIdSchema the lesson covers[] uses), and the record is
 * .strict() so an extra field (a child's name — COPPA) is rejected,
 * never silently stripped.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SubjectItemSchema } from "./subject-item.ts";

const RECORD = {
  id: "soil-lab:texture:feel",
  group: "7-10",
  released: false,
  objective: "Tell sand from clay by feel",
  standard: "UNVERIFIED",
  why: "Soil texture decides how water moves through a field.",
  buildsOn: [],
  useElsewhere: [],
  answer: {
    prompt: "Which soil feels gritty?",
    choices: ["Sand", "Silt", "Clay"],
    correct: "Sand",
    derivation: "Sand grains are the largest, so they feel gritty.",
  },
  topicId: "soil:texture-triangle",
  tier: "beginner",
  lessonId: "soil:texture-triangle:lesson",
  taughtConcepts: ["sand-feel"],
  source: {
    agency: "USDA NRCS",
    title: "Soil texture by feel",
    url: "https://www.nrcs.usda.gov/",
  },
  educatorVerdict: "UNVERIFIED",
  provenance: "UNVERIFIED",
  media: [],
  leadPolicy: "answer-not-in-lead",
};

describe("subject item schema (Envirothon freeze)", () => {
  it("passes a dark Envirothon record", () => {
    assert.equal(SubjectItemSchema.safeParse(RECORD).success, true);
  });

  it("SABOTAGE: taughtConcepts must be concept-id slugs", () => {
    for (const taughtConcepts of [["Sand Feel"], ["SAND"], ["sand_feel"], ["sand--feel"], [""]]) {
      assert.equal(
        SubjectItemSchema.safeParse({ ...RECORD, taughtConcepts }).success,
        false,
        JSON.stringify(taughtConcepts),
      );
    }
    assert.equal(
      SubjectItemSchema.safeParse({ ...RECORD, taughtConcepts: ["sand-feel", "clay-ribbon"] })
        .success,
      true,
    );
  });

  it("SABOTAGE: unknown fields are rejected, never stripped (COPPA)", () => {
    assert.equal(SubjectItemSchema.safeParse({ ...RECORD, childName: "Ada" }).success, false);
    assert.equal(
      SubjectItemSchema.safeParse({
        ...RECORD,
        answer: { ...RECORD.answer, childName: "Ada" },
      }).success,
      false,
    );
    assert.equal(
      SubjectItemSchema.safeParse({
        ...RECORD,
        media: [{ id: "clip-1", kind: "clip", revealsAnswer: false, childName: "Ada" }],
      }).success,
      false,
    );
    assert.equal(
      SubjectItemSchema.safeParse({
        ...RECORD,
        source: { ...RECORD.source, childName: "Ada" },
      }).success,
      false,
    );
  });
});
