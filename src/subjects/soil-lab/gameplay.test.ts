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

  it("walk: perfect 10-18 deal reaches every Master question; a miss earns via replay", () => {
    const store = new Map<string, TopicProgress>();
    const progressFor = (topicId: string) => store.get(topicId) ?? null;
    for (const topicId of new Set(SOIL_LAB_RECORDS.map((r) => r.topicId!)))
      store.set(topicId, completeLesson(emptyProgress()));
    // Answer every dealt question first-try, re-dealing after each
    // so newly unlocked tiers join the set, until nothing new deals.
    const answered = new Set<string>();
    for (let guard = 0; guard < 200; guard++) {
      const next = gatedItemsForGroup("10-18", progressFor).find((i) => !answered.has(i.id));
      if (!next) break;
      answered.add(next.id);
      const topicId = topicOf.get(next.id)!;
      store.set(topicId, recordSoilOutcome(store.get(topicId)!, tierOf.get(next.id)!, "10-18", solved(0), topicId));
    }
    const masterIds = SOIL_LAB_RECORDS.filter((r) => r.group === "10-18" && r.tier === "master").map((r) => r.id);
    assert.equal(masterIds.length, 4);
    for (const id of masterIds) assert.ok(answered.has(id), `master dealt and answered: ${id}`);
    // One miss in 3 Explorer: 2/3 first-try is under 80%, so no
    // unlock yet; replaying first-try picks lifts the tier score
    // to 80% and Field-ready deals without a fresh 3-streak.
    let progress = completeLesson(emptyProgress());
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(1), "soil:texture-feel");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    store.set("soil:texture-feel", progress);
    assert.ok(gatedItemsForGroup("10-18", progressFor).every(
      (i) => tierOf.get(i.id) !== "field-ready" || topicOf.get(i.id) !== "soil:texture-feel"), "2/3 stays locked");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    progress = recordSoilOutcome(progress, "explorer", "10-18", solved(0), "soil:texture-feel");
    store.set("soil:texture-feel", progress);
    assert.ok(gatedItemsForGroup("10-18", progressFor).some(
      (i) => tierOf.get(i.id) === "field-ready" && topicOf.get(i.id) === "soil:texture-feel"), "80% replay earns field-ready");
  });

  it("negative: pre-lesson first-try picks earn no streak", () => {
    let progress = emptyProgress();
    for (let i = 0; i < 3; i++)
      progress = recordSoilOutcome(progress, "beginner", "7-10", solved(0));
    assert.equal(progress.streak, 0);
    assert.deepEqual(progress.earnedUnlocks, []);
  });
});
