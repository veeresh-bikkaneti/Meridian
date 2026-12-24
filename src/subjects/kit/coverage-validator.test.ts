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
import { LessonFilmSchema, LessonSchema } from "./lesson-schema.ts";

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
const VERIFIED_LESSON = { ...LESSON, educatorVerdict: "VERIFIED" };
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

  it("SABOTAGE: released-but-UNVERIFIED fails; VERIFIED puzzle + lesson may release", () => {
    assert.match(
      coverageProblems([record({ released: true })], [LESSON]).join("\n"),
      /educator gate/,
    );
    assert.deepEqual(
      coverageProblems(
        [record({ released: true, educatorVerdict: "VERIFIED" })],
        [VERIFIED_LESSON],
      ),
      [],
    );
  });

  it("SABOTAGE: missing released is live — UNVERIFIED and REJECTED both fail", () => {
    // Absent released is dealt to a child (subject-item.ts), so the
    // gate is released !== false, never released === true.
    for (const educatorVerdict of ["UNVERIFIED", "REJECTED"]) {
      assert.match(
        coverageProblems(
          [record({ released: undefined, educatorVerdict })],
          [VERIFIED_LESSON],
        ).join("\n"),
        /live puzzle \(released !== false\)/,
        educatorVerdict,
      );
    }
    // Explicitly dark stays dark, whatever the verdict.
    assert.deepEqual(
      coverageProblems([record({ released: false, educatorVerdict: "REJECTED" })], [LESSON]),
      [],
    );
    // Missing released + VERIFIED puzzle + VERIFIED lesson is live-clean.
    assert.deepEqual(
      coverageProblems(
        [record({ released: undefined, educatorVerdict: "VERIFIED" })],
        [VERIFIED_LESSON],
      ),
      [],
    );
  });

  it("SABOTAGE: live puzzle on an UNVERIFIED or REJECTED lesson fails", () => {
    for (const educatorVerdict of ["UNVERIFIED", "REJECTED"]) {
      const lesson = { ...LESSON, educatorVerdict };
      assert.match(
        coverageProblems(
          [record({ released: true, educatorVerdict: "VERIFIED" })],
          [lesson],
        ).join("\n"),
        /lesson educator gate/,
        educatorVerdict,
      );
      // Missing released is live here too.
      assert.match(
        coverageProblems(
          [record({ released: undefined, educatorVerdict: "VERIFIED" })],
          [lesson],
        ).join("\n"),
        /lesson educator gate/,
        educatorVerdict,
      );
    }
    // Dark puzzle on an unverified lesson is the normal pre-flip state.
    assert.deepEqual(coverageProblems([record()], [LESSON]), []);
  });

  it("SABOTAGE: unknown fields are rejected, never stripped (COPPA)", () => {
    const withChild = { ...record(), childName: "Ada" } as CoverageRecord;
    assert.match(coverageProblems([withChild], [LESSON]).join("\n"), /unknown field "childName"/);
    const nestedPlate = record({
      plate: { alt: "a soil pit wall", bytes: 40_000, childName: "Ada" } as never,
    });
    assert.match(
      coverageProblems([nestedPlate], [LESSON]).join("\n"),
      /unknown field "plate\.childName"/,
    );
    const nestedAnswer = record({
      answer: { choices: ["Sand"], correct: "Sand", childName: "Ada" } as never,
    });
    assert.match(
      coverageProblems([nestedAnswer], [LESSON]).join("\n"),
      /unknown field "answer\.childName"/,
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
    // Vocabulary is taught before it is tested: 1-3 terms, never zero.
    assert.equal(LessonSchema.safeParse({ ...LESSON, vocabulary: [] }).success, false);
  });

  it("SABOTAGE: film captions/transcript are same-origin relative paths only", () => {
    const film = {
      durationSec: 80,
      chapters: ["wonder", "discover", "try-it"],
      captionsVtt: "/media/soil/texture/captions.vtt",
      transcript: "media/soil/texture/transcript.txt",
      narratedBytes: 900_000,
      cardLoopBytes: 120_000,
    };
    assert.equal(LessonFilmSchema.safeParse(film).success, true);
    const evil = [
      "https://evil.example/captions.vtt",
      "http://evil.example/captions.vtt",
      "//evil.example/captions.vtt",
      "javascript:alert(1)",
      "data:text/vtt;base64,AAAA",
      "\\\\evil.example\\captions.vtt",
      "../secret.vtt",
      "media/../../secret.vtt",
      "/media/soil/a b.vtt",
      "",
    ];
    for (const field of ["captionsVtt", "transcript"] as const) {
      for (const path of evil) {
        assert.equal(
          LessonFilmSchema.safeParse({ ...film, [field]: path }).success,
          false,
          `${field}: ${JSON.stringify(path)}`,
        );
      }
    }
    // And through the lesson record itself.
    assert.equal(
      LessonSchema.safeParse({
        ...LESSON,
        film: { ...film, captionsVtt: "https://evil.example/x.vtt" },
      }).success,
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
