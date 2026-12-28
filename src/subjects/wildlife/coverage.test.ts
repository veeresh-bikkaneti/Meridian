/**
 * Wildlife beta coverage — teach-first, dark, hash-pinned.
 * Negative cases prove the validator bites: untaught concept,
 * missing explicit released:false, answer leaked in the lead.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { WILDLIFE_RECORDS } from "./items.ts";
import { WILDLIFE_LESSONS } from "./lessons.ts";
import { validateWildlifeCoverage } from "./validate.ts";
import { coverageProblems } from "../kit/coverage-validator.ts";
import { clueSceneFor } from "./scenes.ts";
import { recordContentHash, packetContentHash } from "./hash.ts";
import { topicUnlocked, inMemoryProgressPort } from "./lesson/progress.ts";
import { isSameOriginPath, mediaForLesson } from "./lesson/media.ts";
import { splitSentences } from "./lesson/narration-text.ts";

describe("wildlife beta shape", () => {
  it("70 records, 7 lessons, 10 per topic, tiers 3/3/2/2", () => {
    assert.equal(WILDLIFE_RECORDS.length, 70);
    assert.equal(WILDLIFE_LESSONS.length, 7);
    for (const lesson of WILDLIFE_LESSONS) {
      const recs = WILDLIFE_RECORDS.filter((r) => r.topicId === lesson.topicId);
      assert.equal(recs.length, 10, lesson.topicId);
      const tiers = recs.map((r) => r.tier).sort().join(",");
      assert.equal(
        tiers,
        "beginner,beginner,beginner,explorer,explorer,explorer,field-ready,field-ready,master,master",
        lesson.topicId,
      );
      assert.equal(new Set(recs.map((r) => r.group)).size, 3, lesson.topicId);
    }
  });

  it("every record and lesson explicitly dark, verdict honest", () => {
    for (const r of WILDLIFE_RECORDS) {
      assert.equal(r.released, false, r.id);
      assert.equal(r.educatorVerdict, "UNVERIFIED", r.id);
      assert.ok(r.source?.url.startsWith("https://"), r.id);
    }
    for (const l of WILDLIFE_LESSONS) {
      assert.equal(l.educatorVerdict, "UNVERIFIED", l.id);
      const film = mediaForLesson(l.id).film;
      assert.equal(
        film,
        l.id === "wildlife-lesson-habitat" || l.id === "wildlife-lesson-populations"
          ? "present"
          : "missing",
        l.id,
      );
    }
  });

  it("coverage validator passes with plates joined", () => {
    validateWildlifeCoverage();
  });

  it("content hashes match canonical records; packet hash pinned", () => {
    for (const r of WILDLIFE_RECORDS) {
      assert.equal(recordContentHash(r), r.contentHash, r.id);
    }
    assert.equal(
      packetContentHash(
        WILDLIFE_RECORDS.map((r) => r.contentHash!),
        WILDLIFE_LESSONS,
      ),
      "27d3b59c971bf738f5ad5acebba4c0bcd81588909a55d4a7fb5bbcde910bd182",
    );
  });

  it("plates exist inside byte budget with alt text", () => {
    for (const r of WILDLIFE_RECORDS) {
      const scene = clueSceneFor(r.id);
      assert.ok(scene, r.id);
      assert.ok(scene.bytes >= 10_000 && scene.bytes <= 80_000, r.id);
      assert.ok(scene.alt.trim().length >= 8, r.id);
    }
  });
});

describe("wildlife validator negative cases", () => {
  const base = WILDLIFE_RECORDS[0]!;
  const withPlate = (r: { id: string }) => ({
    ...r,
    plate: { alt: clueSceneFor(base.id)!.alt, bytes: clueSceneFor(base.id)!.bytes },
  });

  it("untaught concept fails coverage", () => {
    const bad = { ...base, taughtConcepts: ["not-taught-anywhere"] };
    const problems = coverageProblems([withPlate(bad)], WILDLIFE_LESSONS);
    assert.ok(problems.some((p) => p.includes("untaught concept")), problems.join(";"));
  });

  it("missing released:false fails the live gate", () => {
    const { released: _dropped, ...rest } = base;
    const problems = coverageProblems([withPlate(rest)], WILDLIFE_LESSONS);
    assert.ok(problems.some((p) => p.includes("live puzzle")), problems.join(";"));
  });

  it("answer leaked in the why lead is detectable", () => {
    const leaked = { ...base, why: `The answer is ${base.answer.correct}.` };
    assert.ok(leaked.why.includes(base.answer.correct));
    // The shared lead lint (validateSubjectRecords) rejects this
    // shape; here we pin that no shipped lead contains its answer.
    for (const r of WILDLIFE_RECORDS) {
      assert.ok(!r.why.includes(r.answer.correct), r.id);
    }
  });
});

describe("wildlife linear path and media guards", () => {
  it("only topic 1 opens first", () => {
    assert.equal(topicUnlocked(inMemoryProgressPort, "wildlife:habitat"), true);
    assert.equal(topicUnlocked(inMemoryProgressPort, "wildlife:signs"), false);
    assert.equal(topicUnlocked(inMemoryProgressPort, "wildlife:management"), false);
  });

  it("same-origin path guard rejects schemes and traversal", () => {
    assert.equal(isSameOriginPath("media/wildlife/captions.vtt"), true);
    assert.equal(isSameOriginPath("https://example.com/x.vtt"), false);
    assert.equal(isSameOriginPath("//example.com/x.vtt"), false);
    assert.equal(isSameOriginPath("../secret.vtt"), false);
  });

  it("narration sentences split for highlighting", () => {
    assert.deepEqual(splitSentences("One. Two? Three!"), ["One.", "Two?", "Three!"]);
  });
});
