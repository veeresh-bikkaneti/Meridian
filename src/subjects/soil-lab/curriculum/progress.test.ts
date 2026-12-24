import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { emptyProgress, recordAnswer, recordTierScore, tierUnlocked } from "./progress.ts";

describe("soil progress / mastery gates", () => {
  it("negative: no tier unlocks before the lesson", () => {
    const p = emptyProgress();
    assert.equal(tierUnlocked(p, "beginner"), false);
    assert.equal(tierUnlocked(p, "master"), false);
  });

  it("lesson unlocks Beginner only", () => {
    const p = { ...emptyProgress(), lessonDone: true };
    assert.equal(tierUnlocked(p, "beginner"), true);
    assert.equal(tierUnlocked(p, "explorer"), false);
  });

  it("80% at a tier unlocks the next; 79% does not", () => {
    const base = { ...emptyProgress(), lessonDone: true };
    assert.equal(tierUnlocked(recordTierScore(base, "beginner", 0.79), "explorer"), false);
    assert.equal(tierUnlocked(recordTierScore(base, "beginner", 0.8), "explorer"), true);
  });

  it("streak: three correct at a tier unlocks the next; a miss never re-locks", () => {
    let p = { ...emptyProgress(), lessonDone: true };
    p = recordAnswer(recordAnswer(p, "beginner", true), "beginner", true);
    assert.equal(p.streak, 2);
    assert.equal(tierUnlocked(p, "explorer"), false);
    p = recordAnswer(p, "beginner", true);
    assert.equal(tierUnlocked(p, "explorer"), true);
    // Rock, 2026-12-24: the earned unlock is kept — a miss resets the
    // streak, not the unlock.
    p = recordAnswer(p, "beginner", false);
    assert.equal(p.streak, 0);
    assert.equal(tierUnlocked(p, "explorer"), true);
  });

  it("negative: a streak unlocks the next tier only, never further", () => {
    let p = { ...emptyProgress(), lessonDone: true };
    for (let i = 0; i < 6; i++) p = recordAnswer(p, "beginner", true);
    assert.equal(tierUnlocked(p, "explorer"), true);
    assert.equal(tierUnlocked(p, "field"), false);
    assert.equal(tierUnlocked(p, "master"), false);
  });

  it("negative: switching tier starts a fresh streak", () => {
    let p = { ...emptyProgress(), lessonDone: true };
    p = recordAnswer(recordAnswer(p, "beginner", true), "beginner", true);
    p = recordAnswer(p, "explorer", true);
    assert.equal(p.streak, 1);
    assert.equal(p.streakTier, "explorer");
    assert.equal(tierUnlocked(p, "field"), false);
  });

  it("streak at Master earns nothing and does not crash", () => {
    let p = { ...emptyProgress(), lessonDone: true };
    for (let i = 0; i < 3; i++) p = recordAnswer(p, "master", true);
    assert.deepEqual(p.streakUnlocked, []);
  });

  it("best score never regresses on a worse retry", () => {
    const p = recordTierScore(
      recordTierScore({ ...emptyProgress(), lessonDone: true }, "beginner", 0.9),
      "beginner",
      0.4,
    );
    assert.equal(p.tierBest.beginner, 0.9);
  });
});
