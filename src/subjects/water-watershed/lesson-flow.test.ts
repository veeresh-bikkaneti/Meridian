import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { WATER_WATERSHED_RECORDS } from "./items.ts";
import { WATER_LESSONS, WATER_LESSON_RECORDS, WATER_FILM_SLOTS } from "./lessons.ts";
import { courseSteps, cumulativeCoverageProblems } from "./course.ts";
import { createWaterProgressPort, ENVIROTHON_PROGRESS_KEY } from "./progress-store.ts";
import {
  activeWordIndex, manifestMatchesText, parseNarrationManifest,
  pickUsVoice, speechText, utteranceChunks,
} from "./narration.ts";
import { WATER_DIAGRAMS, diagramFor } from "./diagrams.ts";
import { coverageProblems } from "../kit/coverage-validator.ts";
import { emptyProgress } from "../../game/envirothon/progression.ts";

const here = dirname(fileURLToPath(import.meta.url));
const canon = (v: unknown): unknown => Array.isArray(v) ? v.map(canon)
  : v && typeof v === "object"
    ? Object.fromEntries(Object.keys(v as object).sort()
      .map((k) => [k, canon((v as Record<string, unknown>)[k])]))
    : v;
const hashOf = (r: object) => {
  const { contentHash: _drop, ...rest } = r as Record<string, unknown>;
  return createHash("sha256").update(JSON.stringify(canon(rest))).digest("hex");
};

describe("water packet and schema v1", () => {
  it("packet and records contain exactly the same 70 ids with matching hashes", () => {
    const packet = readFileSync(join(here, "EDUCATOR-PACKET.md"), "utf8");
    const packetIds = [...packet.matchAll(/^### (water-watershed:\S+)$/gm)].map((m) => m[1]);
    assert.deepEqual([...packetIds].sort(), WATER_WATERSHED_RECORDS.map((r) => r.id).sort());
    for (const record of WATER_WATERSHED_RECORDS) {
      assert.equal(record.contentHash, hashOf(record), record.id);
      assert.ok(packet.includes(record.contentHash as string), record.id);
      assert.ok(packet.includes(record.answer.prompt), record.id);
      assert.equal(record.released, false);
      assert.equal(record.educatorVerdict, "UNVERIFIED");
    }
    assert.ok(packet.includes("beta waiver"));
    assert.ok(packet.includes("not human-verified"));
  });
  it("coverage validator passes and sabotage bites", () => {
    assert.deepEqual(coverageProblems(WATER_WATERSHED_RECORDS, WATER_LESSON_RECORDS), []);
    const bad = WATER_WATERSHED_RECORDS.map((r, i) =>
      i === 0 ? { ...r, taughtConcepts: ["quantum-tunnelling"] } : r);
    assert.ok(coverageProblems(bad, WATER_LESSON_RECORDS)
      .some((p) => p.includes("untaught concept")));
    const live = WATER_WATERSHED_RECORDS.map((r, i) => i === 0 ? { ...r, released: true } : r);
    assert.ok(coverageProblems(live, WATER_LESSON_RECORDS)
      .some((p) => p.includes("educator gate")));
  });
  it("course is linear lessons 1-7, tiers in ladder order, cumulative coverage clean", () => {
    const steps = courseSteps();
    assert.equal(new Set(steps.map((s) => s.lesson.id)).size, 7);
    assert.deepEqual(cumulativeCoverageProblems(), []);
    const total = steps.reduce((n, s) => n + s.questionIds.length, 0);
    assert.equal(total, 70);
  });
  it("seven film slots, one film wired, six honest unavailable, narration pushed", () => {
    assert.equal(WATER_FILM_SLOTS.length, 7);
    assert.equal(new Set(WATER_FILM_SLOTS.map((f) => f.slug)).size, 7);
    const ready = WATER_FILM_SLOTS.filter((f) => f.status === "ready");
    assert.deepEqual(ready.map((f) => f.slug), ["kick-net-sampling"]);
    assert.equal(ready[0].film?.src, "assets/water/kick-net-sampling.mp4");
    assert.equal(ready[0].film?.loop, "assets/water/kick-net-sampling-loop.mp4");
    const filmBytes = readFileSync(join(here, "..", "..", "..", "public", ready[0].film!.src));
    assert.ok(filmBytes.length > 100_000 && filmBytes.length <= 1_160_000, "film size budget");
    const loopBytes = readFileSync(join(here, "..", "..", "..", "public", ready[0].film!.loop));
    assert.ok(loopBytes.length > 10_000 && loopBytes.length <= 160_000, "loop size budget");
    for (const slot of WATER_FILM_SLOTS.filter((f) => f.status !== "ready")) {
      assert.equal(slot.status, "unavailable", slot.slug);
      assert.equal(slot.film, null, slot.slug);
    }
    for (const slot of WATER_FILM_SLOTS) {
      assert.equal(slot.narration.status, "ready");
      assert.equal(slot.narration.audio, `assets/water/${slot.slug}.opus`);
      assert.equal(slot.narration.captions, `assets/water/${slot.slug}.vtt`);
      const opus = readFileSync(join(here, "..", "..", "..", "public", slot.narration.audio));
      assert.ok(opus.length > 10_000 && opus.length <= 1_160_000, slot.slug);
      const vtt = readFileSync(join(here, "..", "..", "..", "public", slot.narration.captions), "utf8");
      assert.ok(vtt.startsWith("WEBVTT") && vtt.includes("-->"), slot.slug);
    }
    const manifest = JSON.parse(readFileSync(
      join(here, "..", "..", "..", "public", "assets", "water", "manifest.json"), "utf8"));
    assert.equal(manifest.accent, "en-US");
    assert.equal(manifest.films.length, 7);
    for (const film of manifest.films) {
      if (film.slug === "kick-net-sampling") {
        assert.equal(film.video, "kick-net-sampling.mp4");
        assert.equal(film.videoStatus, "ready");
        assert.equal(film.videoLoop, "kick-net-sampling-loop.mp4");
      } else {
        assert.equal(film.video, null, film.slug);
        assert.equal(film.videoStatus, "still-needed", film.slug);
      }
      assert.ok(film.blocks.length > 0);
      assert.ok(film.blocks.every((b: { words: unknown[] }) => b.words.length > 0));
    }
  });
});

describe("water progress persistence", () => {
  const fakeStorage = (initial: Record<string, string> = {}) => {
    const map = new Map(Object.entries(initial));
    return {
      read: (k: string) => map.get(k) ?? null,
      write: (k: string, v: string) => { map.set(k, v); },
      map,
    };
  };
  it("round-trips and preserves other stations", () => {
    const storage = fakeStorage({
      [ENVIROTHON_PROGRESS_KEY]: JSON.stringify({
        version: 1, entries: { "soil:texture": { lessonDone: true } },
      }),
    });
    const port = createWaterProgressPort(storage);
    port.save("water:watersheds", { ...emptyProgress(), lessonDone: true });
    assert.equal(port.load("water:watersheds")?.lessonDone, true);
    const stored = JSON.parse(storage.map.get(ENVIROTHON_PROGRESS_KEY) as string);
    assert.ok(stored.entries["soil:texture"], "other station preserved");
  });
  it("corrupt JSON and legacy field tier never crash", () => {
    const corrupt = createWaterProgressPort(fakeStorage({ [ENVIROTHON_PROGRESS_KEY]: "{nope" }));
    assert.equal(corrupt.load("water:watersheds"), null);
    const legacy = createWaterProgressPort(fakeStorage({
      [ENVIROTHON_PROGRESS_KEY]: JSON.stringify({
        version: 1,
        entries: { "water:watersheds": {
          lessonDone: true, practiceDone: false, tierBest: { field: 0.9 },
          streak: 2, streakTier: "field", earnedUnlocks: ["field"],
          revisitStep: 1, revisitDueAt: null,
        } },
      }),
    }));
    const loaded = legacy.load("water:watersheds");
    assert.equal(loaded?.tierBest["field-ready"], 0.9);
    assert.equal(loaded?.streakTier, "field-ready");
  });
  it("storage failure falls back to memory", () => {
    const port = createWaterProgressPort({
      read: () => { throw new Error("full"); },
      write: () => { throw new Error("full"); },
    });
    port.save("water:quality", { ...emptyProgress(), lessonDone: true });
    assert.equal(port.load("water:quality")?.lessonDone, true);
  });
});

describe("water narration helpers", () => {
  it("manifest validation rejects unsafe audio and bad timings", () => {
    const good = {
      slug: "x", voice: "af_heart", accent: "us", sampleRate: 24000,
      duration: 10, contentHash: "abc", audio: "narration.opus",
      blocks: [{ text: "Hello creek", words: [
        { text: "Hello", start: 0, end: 0.5 }, { text: "creek", start: 0.5, end: 1 }] }],
    };
    assert.ok(parseNarrationManifest(good));
    assert.equal(parseNarrationManifest({ ...good, audio: "../secret.opus" }), null);
    assert.equal(parseNarrationManifest({ ...good, accent: "gb" }), null);
    assert.ok(manifestMatchesText(parseNarrationManifest(good)!, ["Hello   creek"]));
    assert.equal(activeWordIndex(good.blocks[0].words, 0.6), 1);
    assert.equal(activeWordIndex(good.blocks[0].words, 5), -1);
  });
  it("voice pick, symbol expansion and chunking", () => {
    const voice = pickUsVoice([
      { name: "Plain", lang: "en-US" },
      { name: "Natural Neural", lang: "en-US" },
      { name: "Natural", lang: "en-GB" },
    ]);
    assert.equal(voice?.name, "Natural Neural");
    assert.equal(speechText("runoff → creek & 50%"), "runoff leads to creek and 50 percent");
    assert.ok(utteranceChunks("One. Two. Three.", 6).length >= 2);
  });
});

describe("water diagrams", () => {
  it("every lesson has a diagram; required chains present", () => {
    for (const lesson of WATER_LESSONS) assert.ok(diagramFor(lesson.id), lesson.id);
    const text = JSON.stringify(WATER_DIAGRAMS).toLowerCase();
    for (const needle of ["runoff", "mayflies", "buffer", "order 1", "eutrophication", "algal bloom"]) {
      assert.ok(text.includes(needle), needle);
    }
    for (const diagram of WATER_DIAGRAMS) {
      assert.ok(diagram.steps.length >= 3, diagram.lessonId);
      const lastStep = diagram.steps[diagram.steps.length - 1];
      assert.equal(lastStep.nodes.length, diagram.nodes.length, diagram.lessonId);
    }
  });
  it("player-facing lesson text carries no audit tags or URLs", () => {
    for (const lesson of WATER_LESSONS) {
      const playerText = [...lesson.teach, lesson.practice,
        ...lesson.vocabulary.map((v) => v.plainMeaning)].join(" ");
      assert.ok(!/\[High|\[Moderate|\[Low|\[Inferred|\[Tested|https?:\/\//.test(playerText), lesson.id);
    }
  });
});
