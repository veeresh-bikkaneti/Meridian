/** Canonical Envirothon progress store (rock ruling): unified
 * { topics: { "<station>:<slug>": progress } } shape, legacy flat
 * shape migrates non-destructively, field-plan is a valid station,
 * corrupt entries drop alone and never take neighbours with them. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createEnvirothonProgressStore, saveReadMoreOpen } from "./envirothon-progress.ts";
import { completeLesson, emptyProgress } from "../../game/envirothon/progression.ts";

const KEY = "meridian.envirothon-progress.v1";
function backend(seed?: string) {
  const backing = new Map<string, string>();
  if (seed !== undefined) backing.set(KEY, seed);
  return {
    backing,
    getItem: (k: string) => backing.get(k) ?? null,
    setItem: (k: string, v: string) => { backing.set(k, v); },
    removeItem: (k: string) => { backing.delete(k); },
  };
}
const done = () => completeLesson(emptyProgress(), 1000);

describe("envirothon progress canonical shape", () => {
  it("persists the unified { topics } shape and reloads it", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    store.save("soil:texture-feel", done());
    const stored = JSON.parse(be.backing.get(KEY) ?? "{}") as Record<string, unknown>;
    assert.deepEqual(Object.keys(stored), ["topics"]);
    assert.ok((stored.topics as Record<string, unknown>)["soil:texture-feel"]);
    assert.deepEqual(createEnvirothonProgressStore(be).load("soil:texture-feel"), done());
  });

  it("legacy flat shape reads and migrates on next write, other stations preserved", () => {
    const be = backend(JSON.stringify({
      "soil:texture-feel": done(),
      "forest:meet-the-forest": done(),
      "field-plan:site-map": done(),
    }));
    const store = createEnvirothonProgressStore(be);
    assert.deepEqual(store.load("soil:texture-feel"), done());
    assert.deepEqual(store.load("forest:meet-the-forest"), done());
    store.save("soil:erosion-conservation", done());
    const stored = JSON.parse(be.backing.get(KEY) ?? "{}") as { topics: Record<string, unknown> };
    assert.deepEqual(Object.keys(stored.topics).sort(), [
      "field-plan:site-map", "forest:meet-the-forest",
      "soil:erosion-conservation", "soil:texture-feel",
    ]);
    const reloaded = createEnvirothonProgressStore(be);
    assert.ok(reloaded.load("forest:meet-the-forest"), "other station survives migration");
    assert.ok(reloaded.load("field-plan:site-map"), "field-plan survives migration");
  });

  it("field-plan topicIds save and load (validator alignment)", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    store.save("field-plan:site-map", done());
    assert.deepEqual(createEnvirothonProgressStore(be).load("field-plan:site-map"), done());
  });

  it("corrupt entries drop alone; neighbours and legacy half survive", () => {
    const be = backend(JSON.stringify({
      "water:streams": done(),
      topics: {
        "soil:texture-feel": done(),
        "soil:bad": { nope: 1 },
        "mars:olympus": done(),
      },
      junk: true,
    }));
    const store = createEnvirothonProgressStore(be);
    assert.ok(store.load("soil:texture-feel"));
    assert.ok(store.load("water:streams"), "legacy half of a hybrid record survives");
    assert.equal(store.load("soil:bad"), null);
    assert.equal(store.load("mars:olympus"), null);
    assert.ok(store.storageNotice());
  });

  it("corrupt JSON and non-record topics never throw and keep legacy entries", () => {
    const broken = createEnvirothonProgressStore(backend("{not json"));
    assert.equal(broken.load("soil:texture-feel"), null);
    assert.ok(broken.storageNotice());
    const be = backend(JSON.stringify({ "soil:texture-feel": done(), topics: "nope" }));
    const store = createEnvirothonProgressStore(be);
    assert.ok(store.load("soil:texture-feel"), "legacy entry survives corrupt topics");
    assert.ok(store.storageNotice());
  });

  it("save refuses a topicId outside the canonical station set", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    store.save("mars:olympus", done());
    store.save("bare-slug", done());
    assert.equal(store.load("mars:olympus"), null);
    assert.equal(be.backing.has(KEY), false, "nothing persisted for refused ids");
    assert.ok(store.storageNotice());
  });

  it("clearStation removes only that station from the unified store", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    store.save("soil:texture-feel", done());
    store.save("field-plan:site-map", done());
    store.clearStation("soil");
    const reloaded = createEnvirothonProgressStore(be);
    assert.equal(reloaded.load("soil:texture-feel"), null);
    assert.ok(reloaded.load("field-plan:site-map"));
  });
});

describe("envirothon narration position", () => {
  it("saves and reloads a listening position per topic", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    store.saveNarrationPosition("soil:texture-feel", 42.5);
    assert.equal(createEnvirothonProgressStore(be).loadNarrationPosition("soil:texture-feel"), 42.5);
    assert.equal(store.loadNarrationPosition("soil:erosion-conservation"), null);
  });

  it("old saves without narration still read; progress saves keep the position", () => {
    const be = backend(JSON.stringify({ topics: { "soil:texture-feel": done() } }));
    const store = createEnvirothonProgressStore(be);
    assert.equal(store.loadNarrationPosition("soil:texture-feel"), null);
    store.saveNarrationPosition("soil:texture-feel", 12);
    store.save("soil:texture-feel", done());
    const reloaded = createEnvirothonProgressStore(be);
    assert.deepEqual(reloaded.load("soil:texture-feel"), done());
    assert.equal(reloaded.loadNarrationPosition("soil:texture-feel"), 12);
  });

  it("clearing a position, a station, and corrupt entries stay contained", () => {
    const be = backend(JSON.stringify({
      topics: { "soil:texture-feel": done() },
      narration: { "soil:texture-feel": 9, "forest:meet-the-forest": 3, "soil:bad": "soon", "mars:x": 1 },
    }));
    const store = createEnvirothonProgressStore(be);
    assert.equal(store.loadNarrationPosition("soil:texture-feel"), 9);
    assert.equal(store.loadNarrationPosition("soil:bad"), null, "corrupt entry drops alone");
    store.saveNarrationPosition("soil:texture-feel", null);
    assert.equal(createEnvirothonProgressStore(be).loadNarrationPosition("soil:texture-feel"), null);
    store.clearStation("forest");
    assert.equal(createEnvirothonProgressStore(be).loadNarrationPosition("forest:meet-the-forest"), null);
    assert.ok(createEnvirothonProgressStore(be).load("soil:texture-feel"), "progress survives");
  });
});

describe("envirothon read-more choice (rock required fix, PR #975)", () => {
  const scored = () => ({
    ...done(), practiceDone: true,
    tierBest: { beginner: 0.9, explorer: 0.85 },
    tierAttempts: { beginner: { seen: 10, firstTry: 9 } },
    streak: 2, streakTier: "explorer" as const,
    earnedUnlocks: ["beginner" as const, "explorer" as const],
  });

  it("pre-change save (no readMoreOpen) toggles and reloads with progress intact", () => {
    // Save written before readMoreOpen existed: no such field at all.
    const be = backend(JSON.stringify({ topics: { "soil:texture-feel": scored() } }));
    const store = createEnvirothonProgressStore(be);
    assert.equal(store.load("soil:texture-feel")?.readMoreOpen, undefined);
    saveReadMoreOpen(store, "soil:texture-feel", true);
    // Reload = a fresh store over the same backing bytes.
    assert.deepEqual(
      createEnvirothonProgressStore(be).load("soil:texture-feel"),
      { ...scored(), readMoreOpen: true },
      "completed lesson, practice and scores survive toggle + reload",
    );
    saveReadMoreOpen(store, "soil:texture-feel", false);
    assert.deepEqual(
      createEnvirothonProgressStore(be).load("soil:texture-feel"),
      { ...scored(), readMoreOpen: false },
      "closing choice also survives reload, progress still intact",
    );
  });

  it("toggle applies to latest stored progress, never a stale snapshot", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    store.save("soil:texture-feel", emptyProgress());
    // Quiz progress lands after the panel rendered its snapshot.
    store.save("soil:texture-feel", scored());
    saveReadMoreOpen(store, "soil:texture-feel", true);
    assert.deepEqual(
      createEnvirothonProgressStore(be).load("soil:texture-feel"),
      { ...scored(), readMoreOpen: true },
    );
  });

  it("first visit: no record until toggled, then choice alone persists", () => {
    const be = backend();
    const store = createEnvirothonProgressStore(be);
    assert.equal(store.load("soil:formation-horizons"), null);
    saveReadMoreOpen(store, "soil:formation-horizons", true);
    const reloaded = createEnvirothonProgressStore(be).load("soil:formation-horizons");
    assert.equal(reloaded?.readMoreOpen, true);
    assert.equal(reloaded?.lessonDone, false, "toggling never fakes completion");
  });

  it("corrupt readMoreOpen drops that topic alone, neighbours survive", () => {
    const be = backend(JSON.stringify({ topics: {
      "soil:texture-feel": { ...scored(), readMoreOpen: "yes" },
      "soil:formation-horizons": { ...scored(), readMoreOpen: true },
    } }));
    const store = createEnvirothonProgressStore(be);
    assert.equal(store.load("soil:texture-feel"), null);
    assert.equal(store.load("soil:formation-horizons")?.readMoreOpen, true);
    assert.ok(store.storageNotice());
  });
});
