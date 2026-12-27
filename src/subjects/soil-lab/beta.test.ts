/** Soil beta gates AC-1..AC-7 (unit level) + sabotage controls. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { SOIL_LAB_RECORDS } from "./items.ts";
import { SOIL_LESSONS } from "./curriculum/topics.ts";
import { SOIL_LESSON_RECORDS } from "./curriculum/lessons.ts";
import { soilSchemaProblems, untaughtTermProblems, learnerTextProblems } from "./curriculum/coverage.ts";
import { SOIL_DIAGRAMS, diagramStepForSentence } from "./lesson/diagrams.ts";
import { SOIL_FILM_MANIFEST, SOIL_LESSON_FILMS } from "./media/lesson-films.ts";
import { SOIL_PLATE_REUSE } from "./film/plate-map.ts";
import { createEnvirothonProgressStore } from "../../platform/storage/envirothon-progress.ts";
import { createLessonNarration, pickLocalVoice, splitSentences, validNarrationManifest } from "../../platform/audio/lesson-narration.ts";
import { completeLesson, emptyProgress, recordAnswer } from "../../game/envirothon/progression.ts";
import soilLabModule from "./index.ts";
import { itemsForGroup, soilDealOrder } from "./items.ts";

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
    assert.ok(validNarrationManifest({ voice: "af_heart", accent: "us", sampleRate: 24000, contentHash: "a".repeat(64), audio: "narration.opus", blocks: [{ text: "Hi", words: [] }] }));
    assert.ok(!validNarrationManifest({ voice: "x", accent: "us", contentHash: "x", audio: "https://evil.example/a.opus", blocks: [] }));
  });

  it("AC-5 every topic has a diagram; erosion has two scenarios", () => {
    for (const lesson of SOIL_LESSONS) assert.ok((SOIL_DIAGRAMS[lesson.topicId] ?? []).length >= 1, lesson.topicId);
    assert.equal(SOIL_DIAGRAMS["soil:erosion-conservation"]!.length, 2);
  });

  it("AC-6 every record maps to a painted plate, 10-80KB each", () => {
    for (const r of SOIL_LAB_RECORDS) assert.ok(SOIL_PLATE_REUSE[r.id], r.id);
    for (const slug of new Set(Object.values(SOIL_PLATE_REUSE))) {
      const bytes = statSync(new URL(`./film/plates/${slug}.webp`, import.meta.url)).size;
      assert.ok(bytes >= 10_000 && bytes <= 80_000, `${slug}.webp is ${bytes}B`);
    }
    // Bespoke coverage: the pH topic does not reuse the strip plate.
    assert.equal(SOIL_PLATE_REUSE["soil-lab:ph-nutrients-fertility:lime-lifts"], "ph-nutrients");
    assert.equal(SOIL_PLATE_REUSE["soil-lab:chemistry:acid"], "chemistry-acid");
  });

  it("AC-1 lessons teach every key term; linear beginner-to-master deal", () => {
    assert.deepEqual(untaughtTermProblems(SOIL_LESSONS), []);
    assert.deepEqual(learnerTextProblems(SOIL_LESSONS, SOIL_LAB_RECORDS), []);
    const tiers = ["beginner", "explorer", "field-ready", "master"];
    for (const band of ["7-10", "10-18", "18+"] as const) {
      const dealt = soilDealOrder(SOIL_LAB_RECORDS.filter((r) => r.group === band));
      assert.deepEqual(itemsForGroup(band).map((i) => i.id), dealt.map((r) => r.id));
      const byTopic = new Map<string, number[]>();
      for (const r of dealt) byTopic.set(r.topicId!, [...(byTopic.get(r.topicId!) ?? []), tiers.indexOf(r.tier!)]);
      for (const order of byTopic.values())
        assert.deepEqual(order, [...order].sort((a, b) => a - b), "tier order never regresses");
    }
  });

  it("AC-4 manifest rejects host escapes and malformed words", () => {
    const base = { voice: "v", accent: "us", sampleRate: 24000, contentHash: "a".repeat(64),
      blocks: [{ text: "Hi there", words: [{ text: "Hi", start: 0, end: 0.4 }] }] };
    for (const audio of ["/\\evil.example/a.opus", "javascript:alert(1)", "../secret.opus", "//evil.example/a.opus"])
      assert.ok(!validNarrationManifest({ ...base, audio }), audio);
    assert.ok(!validNarrationManifest({ ...base, audio: "a.opus",
      blocks: [{ text: "Hi", words: [{ text: "Hi", start: 1, end: 0.5 }] }] }));
    assert.ok(validNarrationManifest({ ...base, audio: "soil/lesson.opus" }));
  });

  it("AC-1 lesson/diagram/film hashes in sidecar match shipped text", () => {
    const sidecar = JSON.parse(readFileSync(new URL("./educator/verification.json", import.meta.url), "utf8"));
    for (const lesson of SOIL_LESSONS) {
      const row = sidecar.lessons.find((l: { topicId: string }) => l.topicId === lesson.topicId);
      assert.equal(createHash("sha256").update(JSON.stringify(canon(lesson))).digest("hex"), row.contentHash, lesson.topicId);
    }
    assert.ok(sidecar.diagrams.length >= 7 && sidecar.films.length === 7);
    for (const row of sidecar.diagrams) {
      const diagram = (SOIL_DIAGRAMS[row.topicId] ?? []).find((d) => d.id === row.id);
      assert.ok(diagram, row.id);
      assert.equal(createHash("sha256").update(JSON.stringify(canon(diagram))).digest("hex"), row.contentHash, row.id);
    }
    for (const row of sidecar.films) {
      const film = SOIL_LESSON_FILMS.find((f) => `soil:${f.topicId}` === row.topicId);
      assert.ok(film, row.topicId);
      assert.equal(createHash("sha256").update(JSON.stringify(canon(film))).digest("hex"), row.contentHash, row.topicId);
    }
  });

  it("AC-2 global Start over (key removed same page) is not resurrected by the cache", () => {
    const backing = new Map<string, string>();
    const backend = { getItem: (k: string) => backing.get(k) ?? null, setItem: (k: string, v: string) => { backing.set(k, v); }, removeItem: (k: string) => { backing.delete(k); } };
    const store = createEnvirothonProgressStore(backend);
    store.save("soil:texture-feel", completeLesson(emptyProgress(), 1));
    backend.removeItem("meridian.envirothon-progress.v1"); // global reset, same page
    assert.equal(store.load("soil:texture-feel"), null, "cleared progress stays cleared");
    store.save("soil:erosion-conservation", completeLesson(emptyProgress(), 2));
    const reloaded = createEnvirothonProgressStore(backend);
    assert.equal(reloaded.load("soil:texture-feel"), null, "old topic not written back");
    assert.ok(reloaded.load("soil:erosion-conservation"));
  });

  it("AC-4 narration: paused seek resumes at the seeked sentence; Stop cancels a pending voice retry", () => {
    const spoken: string[] = [];
    let voices: { name: string; lang: string; localService: boolean }[] = [];
    const listeners = new Set<() => void>();
    const synth = {
      getVoices: () => voices,
      speak: (u: { text: string }) => { spoken.push(u.text); },
      cancel: () => {}, pause: () => {}, resume: () => {},
      addEventListener: (_t: string, fn: () => void) => { listeners.add(fn); },
      removeEventListener: (_t: string, fn: () => void) => { listeners.delete(fn); },
    };
    const g = globalThis as Record<string, unknown>;
    const prevWindow = g.window; const prevUtterance = g.SpeechSynthesisUtterance;
    g.window = { speechSynthesis: synth };
    g.SpeechSynthesisUtterance = class { text: string; constructor(text: string) { this.text = text; } };
    try {
      const heard: number[] = [];
      const narration = createLessonNarration(["One.", "Two.", "Three."], (i) => heard.push(i), () => {});
      narration.play(0); // no voices yet: retry pending
      narration.stop(); // must cancel the pending retry
      voices = [{ name: "Local", lang: "en-US", localService: true }];
      for (const fn of [...listeners]) fn();
      assert.deepEqual(spoken, [], "voices loading after Stop speaks nothing");
      narration.play(0);
      assert.deepEqual(spoken, ["One."]);
      narration.pause();
      narration.seek(2);
      narration.resume();
      assert.equal(spoken.at(-1), "Three.", "resume speaks the seeked sentence");
      narration.stop();
    } finally {
      g.window = prevWindow; g.SpeechSynthesisUtterance = prevUtterance;
    }
  });

  it("AC-5 diagram step follows the sentence content, not its position", () => {
    const horizons = SOIL_DIAGRAMS["soil:formation-horizons"]![0]!;
    assert.equal(diagramStepForSentence(horizons, "R is solid bedrock at the bottom."), 4);
    assert.equal(diagramStepForSentence(horizons, "Fallen leaves darken the top layer."), 0);
    assert.equal(diagramStepForSentence(horizons, "Rain washes tiny bits down into a pale band."), 1);
  });

  it("SABOTAGE: untaught concept, audit tag and answer leak are caught", () => {
    const untaught = SOIL_LAB_RECORDS.map((r, i) => i === 0 ? { ...r, taughtConcepts: ["never-taught"] } : r);
    assert.ok(soilSchemaProblems(untaught).length > 0);
    const tagged = SOIL_LESSONS.map((l, i) => i === 0 ? { ...l, teach: ["[Moderate 1/1] secret"] } : l);
    assert.ok(learnerTextProblems(tagged, SOIL_LAB_RECORDS).some((x) => x.includes("audit tag")));
    const leaked = SOIL_LESSONS.map((l) => l.topicId === "soil:texture-feel"
      ? { ...l, workedExample: "Answer: Smooth like flour, with a short flaky ribbon" } : l);
    assert.ok(learnerTextProblems(leaked, SOIL_LAB_RECORDS).some((x) => x.includes("leaks exact answer")));
    const untaughtTerm = SOIL_LESSONS.map((l) => l.topicId === "soil:erosion-conservation"
      ? { ...l, teach: l.teach.map((x) => x.replaceAll(/[Ss]heet erosion/g, "thin loss")) } : l);
    assert.ok(untaughtTermProblems(untaughtTerm).some((x) => x.includes("sheet erosion")));
  });
});
