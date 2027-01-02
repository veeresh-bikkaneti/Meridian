import { it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { coverageProblems } from "../kit/coverage-validator.ts";
import { FOREST_CRUISER_RECORDS, FOREST_PLATES } from "./items.ts";
import { FOREST_LESSONS, FOREST_TOPIC_ORDER } from "./lessons.ts";
import { FOREST_LESSON_PROSE } from "./lesson-prose.ts";
import { validateForestCruiserRecords } from "./validate.ts";
import {
  completeLesson, emptyProgress, recordAnswer, recordTierScore, tierUnlocked,
} from "../../game/envirothon/progression.ts";

const withPlates = FOREST_CRUISER_RECORDS.map((r) => ({
  ...r, plate: { alt: FOREST_PLATES[r.id]?.alt, bytes: FOREST_PLATES[r.id]?.bytes },
}));

it("70 records, 7 topics x 10, tiers 3/3/2/2, all dark", () => {
  assert.equal(FOREST_CRUISER_RECORDS.length, 70);
  assert.equal(FOREST_LESSONS.length, 7);
  for (const topic of FOREST_TOPIC_ORDER) {
    const inTopic = FOREST_CRUISER_RECORDS.filter((r) => r.topicId === topic);
    assert.equal(inTopic.length, 10, topic);
    for (const [tier, n] of [["beginner", 3], ["explorer", 3], ["field-ready", 2], ["master", 2]] as const) {
      assert.equal(inTopic.filter((r) => r.tier === tier).length, n, `${topic} ${tier}`);
    }
  }
  assert.ok(FOREST_CRUISER_RECORDS.every((r) => r.released === false));
});

it("coverage validator passes with plates; sabotage bites", () => {
  assert.deepEqual(coverageProblems(withPlates, FOREST_LESSONS), []);
  const bad = structuredClone(withPlates);
  bad[0]!.taughtConcepts = ["never-taught"];
  assert.ok(coverageProblems(bad, FOREST_LESSONS).some((p) => p.includes("untaught concept")));
  const orphan = structuredClone(withPlates);
  orphan[0]!.lessonId = "no-such-lesson";
  assert.ok(coverageProblems(orphan, FOREST_LESSONS).some((p) => p.includes("orphan")));
});

it("station validator passes all 70 (numeric recomputed + conceptual strict)", () => {
  validateForestCruiserRecords(FOREST_CRUISER_RECORDS);
});

it("content hashes match canonical records", () => {
  const canon = (o: unknown): unknown => Array.isArray(o) ? o.map(canon)
    : o && typeof o === "object"
      ? Object.fromEntries(Object.keys(o).sort().filter((k) => k !== "contentHash")
          .map((k) => [k, canon((o as Record<string, unknown>)[k])]))
      : o;
  for (const r of FOREST_CRUISER_RECORDS) {
    assert.equal(r.contentHash, createHash("sha256").update(JSON.stringify(canon(r))).digest("hex"), r.id);
  }
});

it("learner-facing text carries no audit leakage", () => {
  const text = JSON.stringify([FOREST_CRUISER_RECORDS.map((r) => [r.why, r.objective, r.answer]),
    FOREST_LESSON_PROSE]);
  for (const banned of ["[High", "[Moderate", "[Low", "[Inferred]", "[Tested]", "https://", "VERIFIED", "educatorVerdict"]) {
    assert.ok(!text.includes(banned), `leakage: ${banned}`);
  }
});

it("plates exist on disk inside the byte budget", () => {
  for (const r of FOREST_CRUISER_RECORDS) {
    const plate = FOREST_PLATES[r.id];
    assert.ok(plate, r.id);
    const bytes = readFileSync(new URL(`./film/plates/${plate.file}`, import.meta.url)).length;
    assert.equal(bytes, plate.bytes, r.id);
    assert.ok(bytes >= 10_000 && bytes <= 80_000, r.id);
    assert.ok(plate.alt.length >= 8, r.id);
  }
});

it("progression: lesson unlocks beginner, 80% or streak unlocks next, never re-locks", () => {
  let p = emptyProgress();
  assert.equal(tierUnlocked(p, "beginner"), false);
  p = completeLesson(p, 0);
  assert.equal(tierUnlocked(p, "beginner"), true);
  assert.equal(tierUnlocked(p, "explorer"), false);
  p = recordTierScore(p, "beginner", 0.8);
  assert.equal(tierUnlocked(p, "explorer"), true);
  let s = completeLesson(emptyProgress(), 0);
  for (let i = 0; i < 3; i++) s = recordAnswer(s, "beginner", true);
  assert.equal(tierUnlocked(s, "explorer"), true);
  s = recordAnswer(s, "explorer", false);
  assert.equal(tierUnlocked(s, "explorer"), true);
});

it("plate alts are distinct and never leak the correct answer", () => {
  const alts = FOREST_CRUISER_RECORDS.map((r) => FOREST_PLATES[r.id]!.alt);
  assert.ok(new Set(alts).size >= 8, "topic-distinct alts");
  for (const r of FOREST_CRUISER_RECORDS) {
    assert.ok(!FOREST_PLATES[r.id]!.alt.toLowerCase().includes(r.answer.correct.toLowerCase()), r.id);
  }
});

it("repeat-offender guards: speech only via platform, flows drawn not emoji", () => {
  const beta = readFileSync(new URL("./ui/ForestBeta.tsx", import.meta.url), "utf8");
  assert.ok(!beta.includes("speechSynthesis"), "raw speechSynthesis must stay in src/platform/audio");
  assert.ok(beta.includes("platform/audio/lesson-speech"), "narration routes through the platform port");
  const flow = readFileSync(new URL("./ui/FlowScene.tsx", import.meta.url), "utf8");
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(flow), "flow scenes are drawn, not emoji");
  for (const topic of FOREST_TOPIC_ORDER) assert.ok(flow.includes(topic), topic);
});

it("workflow flows: step track synced to narration, accessible, no bundled animation library", () => {
  const flow = readFileSync(new URL("./ui/FlowScene.tsx", import.meta.url), "utf8");
  assert.ok(flow.includes("WorkflowSteps"), "workflow step track exists");
  assert.ok(flow.includes('aria-current={i === shown ? "step"'), "active step announced");
  assert.ok(flow.includes("forest-wf-link"), "steps joined by connectors");
  assert.ok(flow.includes("s.caption"), "caption is the text equivalent per step");
  const beta = readFileSync(new URL("./ui/ForestBeta.tsx", import.meta.url), "utf8");
  assert.ok(beta.includes("<WorkflowSteps"), "lesson walk renders the workflow track");
  assert.ok(beta.includes("totalSentences"), "workflow step follows narration progress");
  const css = readFileSync(new URL("./ui/forest.css", import.meta.url), "utf8");
  assert.ok(css.includes("prefers-reduced-motion"), "reduced-motion static track");
  assert.ok(css.includes("min-height:44px"), "step targets at least 44px");
  for (const lib of ["remotion", "gsap", "framer", "lottie"]) {
    assert.ok(!flow.toLowerCase().includes(lib) && !beta.toLowerCase().includes(lib), `no ${lib} bundled`);
  }
});
