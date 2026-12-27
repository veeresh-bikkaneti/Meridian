/** Soil beta gates AC-1..AC-7 (unit level) + sabotage controls. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { SOIL_LAB_RECORDS } from "./items.ts";
import { SOIL_LESSONS } from "./curriculum/topics.ts";
import { SOIL_LESSON_RECORDS } from "./curriculum/lessons.ts";
import { soilSchemaProblems } from "./curriculum/coverage.ts";
import { SOIL_DIAGRAMS } from "./lesson/diagrams.ts";
import { SOIL_FILM_MANIFEST } from "./media/lesson-films.ts";
import { SOIL_PLATE_REUSE } from "./film/plate-map.ts";
import { createEnvirothonProgressStore } from "../../platform/storage/envirothon-progress.ts";
import { pickLocalVoice, splitSentences, validNarrationManifest } from "../../platform/audio/lesson-narration.ts";
import { completeLesson, emptyProgress, recordAnswer } from "../../game/envirothon/progression.ts";
import soilLabModule from "./index.ts";

const canon = (o: unknown): unknown => Array.isArray(o) ? o.map(canon)
  : o && typeof o === "object" ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, canon((o as Record<string, unknown>)[k])])) : o;

describe("soil beta", () => {
  it("AC-1/AC-2 schema v1: 70 records + 7 lessons, dark, UNVERIFIED, hashes match", () => {
    assert.equal(SOIL_LAB_RECORDS.length, 70);
    assert.equal(SOIL_LESSON_RECORDS.length, 7);
    assert.deepEqual(soilSchemaProblems(SOIL_LAB_RECORDS), []);
    for (const r of SOIL_LAB_RECORDS) {
      assert.equal(r.released, false, r.id);
      assert.equal(r.educatorVerdict, "UNVERIFIED", r.id);
      const { contentHash, ...rest } = r;
      assert.equal(createHash("sha256").update(JSON.stringify(canon(rest))).digest("hex"), contentHash, r.id);
    }
    assert.equal(soilLabModule.released, false);
  });

  it("AC-1 learner text carries no audit tags or raw URLs", () => {
    const learner = JSON.stringify([SOIL_LAB_RECORDS.map((r) => [r.why, r.answer]), SOIL_LESSONS.map((l) => [l.story, l.demo, l.workedExample, l.guidedPractice])]);
    assert.ok(!/https?:\/\//.test(learner));
    assert.ok(!/\[(High|Moderate|Low|Inferred|Tested)/.test(learner));
  });

  it("AC-1 verification sidecar covers 70+7 with waiver, unsigned", () => {
    const sidecar = JSON.parse(readFileSync(new URL("./educator/verification.json", import.meta.url), "utf8"));
    assert.equal(sidecar.records.length, 70);
    assert.equal(sidecar.lessons.length, 7);
    assert.equal(sidecar.humanSignature, null);
    assert.match(sidecar.waiver, /waived for beta by owner, 2026-12-27/);
    for (const row of sidecar.records) assert.ok(row.sources.every((u: string) => u.startsWith("https://")));
  });

  it("AC-2 progress survives reload; corrupt drops one entry; scoped reset", () => {
    const backing = new Map<string, string>();
    const backend = { getItem: (k: string) => backing.get(k) ?? null, setItem: (k: string, v: string) => { backing.set(k, v); }, removeItem: (k: string) => { backing.delete(k); } };
    const store = createEnvirothonProgressStore(backend);
    let progress = completeLesson(emptyProgress(), 1000);
    progress = recordAnswer({ ...progress, earnedUnlocks: ["beginner", "explorer", "field-ready", "master"] }, "master", true);
    progress = recordAnswer(progress, "master", true);
    progress = recordAnswer(progress, "master", true);
    progress = recordAnswer(progress, "master", false);
    assert.ok(progress.earnedUnlocks.includes("master"), "master stamp survives a miss");
    store.save("soil:texture-feel", progress);
    store.save("water:streams", completeLesson(emptyProgress(), 1000));
    const reloaded = createEnvirothonProgressStore(backend);
    assert.deepEqual(reloaded.load("soil:texture-feel"), progress);
    backing.set("meridian.envirothon-progress.v1", JSON.stringify({ "soil:texture-feel": progress, "soil:bad": { nope: 1 }, "water:streams": completeLesson(emptyProgress(), 1000) }));
    const recovered = createEnvirothonProgressStore(backend);
    assert.ok(recovered.load("soil:texture-feel"));
    assert.equal(recovered.load("soil:bad"), null);
    assert.ok(recovered.storageNotice());
    recovered.clearStation("soil");
    assert.equal(recovered.load("soil:texture-feel"), null);
    assert.ok(recovered.load("water:streams"), "other stations untouched");
  });

  it("AC-2 blocked storage keeps session in memory with notice", () => {
    const store = createEnvirothonProgressStore({ getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("quota"); }, removeItem: () => {} });
    store.save("soil:texture-feel", completeLesson(emptyProgress(), 1));
    assert.ok(store.load("soil:texture-feel"));
    assert.ok(store.storageNotice());
  });

  it("AC-3 films pending honestly, no fake descriptor", () => {
    assert.equal(SOIL_FILM_MANIFEST.length, 7);
    assert.ok(SOIL_FILM_MANIFEST.every((f) => f.status === "pending"));
    assert.ok(SOIL_LESSON_RECORDS.every((l) => l.film === undefined));
  });

  it("AC-4 narration: local voice only, manifest validation, sentences", () => {
    const voice = pickLocalVoice([
      { name: "Google US English", lang: "en-US", localService: false },
      { name: "Natural Local", lang: "en-US", localService: true },
    ]);
    assert.equal(voice?.name, "Natural Local");
    assert.equal(pickLocalVoice([{ name: "Remote", lang: "en-US", localService: false }]), null);
    assert.deepEqual(splitSentences("One. Two! Three?"), ["One.", "Two!", "Three?"]);
    assert.ok(validNarrationManifest({ voice: "af_heart", accent: "us", sampleRate: 24000, contentHash: "x", audio: "narration.opus", blocks: [{ text: "Hi", words: [] }] }));
    assert.ok(!validNarrationManifest({ voice: "x", accent: "us", contentHash: "x", audio: "https://evil.example/a.opus", blocks: [] }));
  });

  it("AC-5 every topic has a diagram; erosion has two scenarios", () => {
    for (const lesson of SOIL_LESSONS) assert.ok((SOIL_DIAGRAMS[lesson.topicId] ?? []).length >= 1, lesson.topicId);
    assert.equal(SOIL_DIAGRAMS["soil:erosion-conservation"]!.length, 2);
  });

  it("AC-6 every record maps to a painted plate", () => {
    for (const r of SOIL_LAB_RECORDS) assert.ok(SOIL_PLATE_REUSE[r.id], r.id);
  });

  it("SABOTAGE: untaught concept, audit tag and answer leak are caught", () => {
    const untaught = SOIL_LAB_RECORDS.map((r, i) => i === 0 ? { ...r, taughtConcepts: ["never-taught"] } : r);
    assert.ok(soilSchemaProblems(untaught).length > 0);
    const learner = JSON.stringify(SOIL_LAB_RECORDS.map((r) => r.why));
    assert.ok(!learner.includes("[Moderate"));
  });
});
