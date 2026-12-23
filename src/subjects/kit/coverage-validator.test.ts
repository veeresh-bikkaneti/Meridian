/**
 * Coverage validator pins — negative-first, with sabotage controls:
 * each test breaks one rule on purpose and the validator must bite.
 * A validator that passes sabotaged data is worse than none.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { assertCoverage, coverageProblems, type CoverageRecord } from "./coverage-validator.ts";
import { LessonSchema } from "./lesson-schema.ts";

const SOURCE = {
  agency: "USDA NRCS",
  title: "Soil texture by feel",
  url: "https://www.nrcs.usda.gov/",
};
const LESSON = {
  id: "soil:texture-triangle:lesson",
  station: "soil",
  topicId: "soil:texture-triangle",
  title: "Reading the texture triangle",
  covers: ["sand-feel", "clay-ribbon"],
  vocabulary: [
    { conceptId: "clay-ribbon", term: "ribbon", plainMeaning: "the strip clay makes when squeezed" },
  ],
  guidedPractice: {
    workedExample: "Expert squeezes a ribbon and reads its length aloud.",
    tryWithHints: "Child squeezes; hint names the deciding feature.",
  },
  source: SOURCE,
  educatorVerdict: "UNVERIFIED",
};
function record(overrides: Partial<CoverageRecord> = {}): CoverageRecord {
  return {
    id: "soil-lab:texture:feel",
    released: false,
    topicId: "soil:texture-triangle",
    tier: "beginner",
    lessonId: LESSON.id,
    taughtConcepts: ["sand-feel"],
    source: SOURCE,
    educatorVerdict: "UNVERIFIED",
    answer: { choices: ["Sand", "Silt", "Clay"], correct: "Sand" },
    ...overrides,
  };
}

describe("coverage validator (teach-first gate)", () => {
  it("passes a taught, cited, dark record", () => {
    assert.deepEqual(coverageProblems([record()], [LESSON]), []);
    assertCoverage([record()], [LESSON]);
  });

  it("SABOTAGE: untaught concept fails", () => {
    const bad = record({ taughtConcepts: ["ph-scale"] });
    assert.match(coverageProblems([bad], [LESSON]).join("\n"), /untaught concept "ph-scale"/);
  });

  it("SABOTAGE: orphan lessonId (quiz before lesson) fails", () => {
    const bad = record({ lessonId: "soil:no-such-lesson" });
    assert.match(coverageProblems([bad], [LESSON]).join("\n"), /orphan/);
  });

  it("SABOTAGE: missing lessonId / topicId / tier fails", () => {
    for (const field of ["lessonId", "topicId", "tier", "taughtConcepts"] as const) {
      const bad = record({ [field]: undefined });
      assert.ok(coverageProblems([bad], [LESSON]).length > 0, field);
    }
  });

  it("SABOTAGE: duplicate id, topic mismatch, http citation fail", () => {
    assert.match(
      coverageProblems([record(), record()], [LESSON]).join("\n"),
      /duplicate id/,
    );
    assert.match(
      coverageProblems([record({ topicId: "soil:horizons" })], [LESSON]).join("\n"),
      /topicId/,
    );
    const http = record({ source: { ...SOURCE, url: "http://example.com/x" } });
    assert.ok(coverageProblems([http], [LESSON]).length > 0);
  });

  it("SABOTAGE: released-but-UNVERIFIED fails; VERIFIED may release", () => {
    assert.match(
      coverageProblems([record({ released: true })], [LESSON]).join("\n"),
      /educator gate/,
    );
    assert.deepEqual(
      coverageProblems([record({ released: true, educatorVerdict: "VERIFIED" })], [LESSON]),
      [],
    );
  });

  it("SABOTAGE: plate without alt / oversize plate fails", () => {
    assert.match(
      coverageProblems([record({ plate: { alt: "", bytes: 40_000 } })], [LESSON]).join("\n"),
      /alt/,
    );
    assert.match(
      coverageProblems([record({ plate: { alt: "a soil pit wall", bytes: 400_000 } })], [LESSON]).join("\n"),
      /plate bytes/,
    );
  });

  it("SABOTAGE: answer-position skew fails the balance check", () => {
    const skewed = Array.from({ length: 10 }, (_, i) =>
      record({ id: `soil-lab:texture:q${i}` }),
    );
    assert.match(coverageProblems(skewed, [LESSON]).join("\n"), /answer balance/);
  });

  it("lesson schema: no practice, vocab outside covers, PII field all fail", () => {
    const { guidedPractice: _drop, ...noPractice } = LESSON;
    assert.equal(LessonSchema.safeParse(noPractice).success, false);
    const badVocab = {
      ...LESSON,
      vocabulary: [{ conceptId: "ph-scale", term: "pH", plainMeaning: "acid or alkaline" }],
    };
    assert.equal(LessonSchema.safeParse(badVocab).success, false);
    // COPPA: strict schema rejects personal-data fields outright.
    assert.equal(
      LessonSchema.safeParse({ ...LESSON, childName: "Ada" }).success,
      false,
    );
  });

  it("arch/security: schema+validator do no I/O, network, storage or eager glob", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    for (const file of ["lesson-schema.ts", "coverage-validator.ts"]) {
      const src = readFileSync(join(here, file), "utf8");
      for (const banned of [
        "fetch(",
        "XMLHttpRequest",
        "localStorage",
        "sessionStorage",
        "import.meta.glob",
        "eval(",
        "node:fs",
        "process.env",
      ]) {
        assert.ok(!src.includes(banned), `${file} must not contain ${banned}`);
      }
      const imports = [...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
      for (const spec of imports) {
        assert.ok(spec === "zod" || spec.startsWith("./"), `${file} import ${spec}`);
      }
    }
  });
});
