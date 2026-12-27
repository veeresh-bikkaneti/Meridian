/** Soil gameplay gates: locked tiers never deal, misses reset the
 * streak, 3 consecutive first-try picks unlock the next tier. */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { completeLesson, emptyProgress, type TopicProgress } from "../../game/envirothon/progression.ts";
import { gatedItemsForGroup, recordSoilOutcome } from "./gameplay.ts";
import { SOIL_LAB_RECORDS } from "./items.ts";

const tierOf = new Map(SOIL_LAB_RECORDS.map((r) => [r.id, r.tier]));
const topicOf = new Map(SOIL_LAB_RECORDS.map((r) => [r.id, r.topicId]));
const solved = (wrongCount: number) => ({ kind: "solved" as const, wrongCount });
const revealed = { kind: "revealed" as const, wrongCount: 2 };

describe("soil gameplay", () => {
  it("negative: fresh progress deals entry tiers only, never locked tiers", () => {
    const none = () => null;
    for (const item of gatedItemsForGroup("7-10", none))
      assert.equal(tierOf.get(item.id), "beginner", item.id);
    for (const item of gatedItemsForGroup("10-18", none))
      assert.equal(tierOf.get(item.id), "explorer", item.id);
    for (const item of gatedItemsForGroup("18+", none))
      assert.equal(tierOf.get(item.id), "master", item.id);
    assert.ok(gatedItemsForGroup("10-18", none).length > 0, "lesson carrier still deals");
  });

  it("negative: lesson alone does not deal field-ready or master in 10-18", () => {
    const taught = () => completeLesson(emptyProgress());
    for (const item of gatedItemsForGroup("10-18", taught))
      assert.equal(tierOf.get(item.id), "explorer", item.id);
  });

  it("3 consecutive first-try explorer picks unlock field-ready for that topic only", () => {
    const store = new Map<string, TopicProgress>();
    const progressFor = (topicId: string) => store.get(topicId) ?? null;
    let progress = completeLesson(emptyProgress());
    for (let i = 0; i < 2; i++)
      progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    store.set("soil:texture-feel", progress);
    assert.ok(
      gatedItemsForGroup("10-18", progressFor).every((i) => tierOf.get(i.id) === "explorer"),
      "two in a row is not enough",
    );
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    store.set("soil:texture-feel", progress);
    const dealt = gatedItemsForGroup("10-18", progressFor);
    assert.ok(
      dealt.some((i) => tierOf.get(i.id) === "field-ready" && topicOf.get(i.id) === "soil:texture-feel"),
      "earned field-ready deals",
    );
    assert.ok(
      dealt.every((i) => tierOf.get(i.id) !== "field-ready" || topicOf.get(i.id) === "soil:texture-feel"),
      "other topics stay locked",
    );
    assert.ok(dealt.every((i) => tierOf.get(i.id) !== "master"), "master stays locked");
  });

  it("negative: miss-then-solve and lose reveal reset the streak, never cumulative", () => {
    let progress = completeLesson(emptyProgress());
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(1));
    assert.equal(progress.streak, 0, "solve after a miss resets");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    progress = recordSoilOutcome(progress, "explorer", "10-18", revealed);
    assert.equal(progress.streak, 0, "lose reveal resets, never counts as a solve");
    assert.deepEqual(progress.earnedUnlocks, [], "no unlock from cumulative solves");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0));
    assert.equal(progress.streak, 1);
  });

  it("negative: pre-lesson first-try picks earn no streak", () => {
    let progress = emptyProgress();
    for (let i = 0; i < 3; i++)
      progress = recordSoilOutcome(progress, "beginner", "7-10", solved(0));
    assert.equal(progress.streak, 0);
    assert.deepEqual(progress.earnedUnlocks, []);
  });
});

describe("soil gameplay round-2 gates", () => {
  it("negative: quiz blocked until the lesson is done", async () => {
    const { quizBlockedFor } = await import("./gameplay.ts");
    assert.equal(quizBlockedFor(null), true);
    assert.equal(quizBlockedFor(emptyProgress()), true);
    assert.equal(quizBlockedFor(completeLesson(emptyProgress())), false);
  });

  it("perfect 10-18 walk reaches Master in every topic that deals it", async () => {
    const { streakNeededFor } = await import("./gameplay.ts");
    // Field-ready deals 2 per topic, so 2 in a row must earn Master.
    assert.equal(streakNeededFor("soil:structure-color-drainage", "field-ready", "10-18"), 2);
    assert.equal(streakNeededFor("soil:structure-color-drainage", "explorer", "10-18"), 3);
    const store = new Map<string, TopicProgress>();
    const progressFor = (topicId: string) => store.get(topicId) ?? null;
    const topics = [...new Set(SOIL_LAB_RECORDS.map((r) => r.topicId!))];
    for (const topic of topics) store.set(topic, completeLesson(emptyProgress()));
    const masterTopics = new Set(
      SOIL_LAB_RECORDS.filter((r) => r.group === "10-18" && r.tier === "master").map((r) => r.topicId),
    );
    assert.equal(masterTopics.size, 4);
    // Play the actual deal: answer each dealt item first-try in
    // deal order, re-dealing after each answer as the shell does.
    const answered = new Set<string>();
    for (let guard = 0; guard < 200; guard++) {
      const dealt = gatedItemsForGroup("10-18", progressFor)
        .filter((i) => !answered.has(i.id));
      if (dealt.length === 0) break;
      const item = dealt[0]!;
      answered.add(item.id);
      const topic = topicOf.get(item.id)!;
      const tier = tierOf.get(item.id)!;
      store.set(topic, recordSoilOutcome(store.get(topic)!, tier, "10-18", solved(0), topic));
    }
    const finalDeal = gatedItemsForGroup("10-18", progressFor);
    for (const topic of masterTopics)
      assert.ok(
        finalDeal.some((i) => topicOf.get(i.id) === topic && tierOf.get(i.id) === "master"),
        `master dealt for ${topic}`,
      );
  });

  it("negative: one explorer miss blocks field-ready until replay rebuilds the streak", async () => {
    const { soilEndLine } = await import("./gameplay.ts");
    let progress = completeLesson(emptyProgress());
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(1), "soil:texture-feel");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    const store = new Map([["soil:texture-feel", progress]]);
    assert.ok(
      gatedItemsForGroup("10-18", (t) => store.get(t) ?? null)
        .every((i) => tierOf.get(i.id) !== "field-ready"),
      "2 of 3 with a miss earns nothing yet",
    );
    const line = soilEndLine("10-18", (t) => store.get(t) ?? null);
    assert.ok(line && !/solved all/.test(line) && /play again/i.test(line), line ?? "");
    // Replay: three consecutive first-try picks earn it.
    for (let i = 0; i < 3; i++)
      progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    store.set("soil:texture-feel", progress);
    assert.ok(
      gatedItemsForGroup("10-18", (t) => store.get(t) ?? null)
        .some((i) => topicOf.get(i.id) === "soil:texture-feel" && tierOf.get(i.id) === "field-ready"),
      "replay streak earns field-ready",
    );
  });

  it("negative: blocked save and pre-lesson picks are never claimed as saved/streak", async () => {
    const { soilProgressNoteText } = await import("./gameplay.ts");
    const blocked = soilProgressNoteText({
      storageNotice: true, lessonDone: true, firstTry: true, streakNeeded: 2, unlocked: ["explorer"],
    });
    assert.ok(!/saved on this device/.test(blocked) && /would not save/.test(blocked), blocked);
    const preLesson = soilProgressNoteText({
      storageNotice: false, lessonDone: false, firstTry: true, streakNeeded: 3, unlocked: ["explorer"],
    });
    assert.ok(!/streak grows/.test(preLesson) && /Finish the lesson first/.test(preLesson), preLesson);
  });
});
