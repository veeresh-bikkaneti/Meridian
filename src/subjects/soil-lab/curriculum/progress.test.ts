import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { emptyProgress, recordTierScore, tierUnlocked } from "./progress.ts";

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

  it("best score never regresses on a worse retry", () => {
    const p = recordTierScore(
      recordTierScore({ ...emptyProgress(), lessonDone: true }, "beginner", 0.9),
      "beginner",
      0.4,
    );
    assert.equal(p.tierBest.beginner, 0.9);
  });
});
