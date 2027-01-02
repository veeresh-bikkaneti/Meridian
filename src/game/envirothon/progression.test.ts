import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LADDER_TIERS } from "../../subjects/kit/lesson-schema.ts";
import { REVIEW_INTERVALS_DAYS } from "../review-deck.ts";
import {
  TIER_ORDER,
  completeLesson,
  completePractice,
  emptyProgress,
  highestMasteredTier,
  practiceUnlocked,
  recordAnswer,
  recordPlacement,
  recordRevisit,
  recordTierScore,
  revisitDue,
  tierUnlocked,
} from "./progression.ts";

const DAY = 24 * 60 * 60 * 1000;
const taught = () => completeLesson(emptyProgress());

describe("envirothon progression / mastery gates", () => {
  it("tier order matches the schema v1 freeze", () => {
    assert.deepEqual(TIER_ORDER, [...LADDER_TIERS]);
  });

  it("negative: no tier or practice unlocks before the lesson", () => {
    const p = emptyProgress();
    assert.equal(tierUnlocked(p, "beginner"), false);
    assert.equal(tierUnlocked(p, "master"), false);
    assert.equal(practiceUnlocked(p), false);
    assert.equal(completePractice(p).practiceDone, false);
  });

  it("negative: answers and scores before the lesson earn nothing", () => {
    let p = emptyProgress();
    for (let i = 0; i < 3; i++) p = recordAnswer(p, "beginner", true);
    p = recordTierScore(p, "beginner", 1);
    assert.deepEqual(p, emptyProgress());
  });

  it("lesson unlocks Beginner and practice only", () => {
    const p = taught();
    assert.equal(tierUnlocked(p, "beginner"), true);
    assert.equal(tierUnlocked(p, "explorer"), false);
    assert.equal(practiceUnlocked(p), true);
    assert.equal(completePractice(p).practiceDone, true);
  });

  it("80% at a tier unlocks the next; 79% does not", () => {
    assert.equal(tierUnlocked(recordTierScore(taught(), "beginner", 0.79), "explorer"), false);
    assert.equal(tierUnlocked(recordTierScore(taught(), "beginner", 0.8), "explorer"), true);
  });

  it("negative: scoring a locked tier earns nothing; NaN never poisons best", () => {
    const p = recordTierScore(taught(), "master", 1);
    assert.equal(p.tierBest.master, undefined);
    assert.equal(tierUnlocked(p, "master"), false);
    assert.equal(recordTierScore(taught(), "beginner", Number.NaN).tierBest.beginner, undefined);
  });

  it("streak: three correct at a tier unlocks the next; a miss never re-locks", () => {
    let p = taught();
    p = recordAnswer(recordAnswer(p, "beginner", true), "beginner", true);
    assert.equal(tierUnlocked(p, "explorer"), false);
    p = recordAnswer(p, "beginner", true);
    assert.equal(tierUnlocked(p, "explorer"), true);
    p = recordAnswer(p, "beginner", false);
    assert.equal(p.streak, 0);
    assert.equal(tierUnlocked(p, "explorer"), true);
  });

  it("negative: a streak unlocks the next tier only, never further", () => {
    let p = taught();
    for (let i = 0; i < 6; i++) p = recordAnswer(p, "beginner", true);
    assert.equal(tierUnlocked(p, "explorer"), true);
    assert.equal(tierUnlocked(p, "field-ready"), false);
    assert.equal(tierUnlocked(p, "master"), false);
  });

  it("negative: a miss resets the streak even at a locked tier; cumulative solves never unlock", () => {
    let p = taught();
    p = recordAnswer(recordAnswer(p, "beginner", true), "beginner", true);
    p = recordAnswer(p, "explorer", false);
    assert.equal(p.streak, 0);
    p = recordAnswer(p, "beginner", true);
    assert.equal(p.streak, 1, "two solves, a miss, one solve is a streak of 1, not 3");
    assert.equal(tierUnlocked(p, "explorer"), false);
  });

  it("entry tier records after the lesson; locked non-entry and pre-lesson entry earn nothing", () => {
    let p = taught();
    for (let i = 0; i < 3; i++) p = recordAnswer(p, "explorer", true, { entryTier: true });
    assert.equal(tierUnlocked(p, "field-ready"), true, "3 consecutive entry-tier picks earn the next tier");
    assert.equal(tierUnlocked(p, "master"), false);
    let locked = taught();
    for (let i = 0; i < 3; i++) locked = recordAnswer(locked, "field-ready", true);
    assert.equal(locked.streak, 0);
    assert.deepEqual(recordAnswer(emptyProgress(), "explorer", true, { entryTier: true }), emptyProgress());
  });

  it("negative: switching tier starts a fresh streak", () => {
    let p = taught();
    p = recordAnswer(recordAnswer(p, "beginner", true), "beginner", true);
    p = recordAnswer(recordTierScore(p, "beginner", 0.8), "explorer", true);
    assert.equal(p.streak, 1);
    assert.equal(p.streakTier, "explorer");
    assert.equal(tierUnlocked(p, "field-ready"), false);
  });

  it("placement: pass after lesson skips ahead; fail and pre-lesson earn nothing", () => {
    const passed = recordPlacement(taught(), "explorer", 0.85);
    assert.equal(tierUnlocked(passed, "explorer"), true);
    assert.equal(tierUnlocked(passed, "field-ready"), true);
    assert.equal(tierUnlocked(passed, "master"), false);
    const failed = recordPlacement(taught(), "explorer", 0.5);
    assert.equal(tierUnlocked(failed, "beginner"), true);
    assert.equal(tierUnlocked(failed, "explorer"), false);
    assert.deepEqual(recordPlacement(emptyProgress(), "master", 1), emptyProgress());
    const placed = recordPlacement(taught(), "master", 0.8);
    for (const tier of TIER_ORDER) assert.equal(tierUnlocked(placed, tier), true);
  });

  it("best score never regresses on a worse retry", () => {
    const p = recordTierScore(recordTierScore(taught(), "beginner", 0.9), "beginner", 0.4);
    assert.equal(p.tierBest.beginner, 0.9);
  });

  it("journal stamp is the highest mastered tier, derived", () => {
    assert.equal(highestMasteredTier(taught()), null);
    assert.equal(highestMasteredTier({ ...emptyProgress(), tierBest: { master: 1 } }), null);
    assert.equal(highestMasteredTier(recordTierScore(taught(), "beginner", 0.8)), "beginner");
    let p = recordPlacement(taught(), "field-ready", 0.9);
    assert.equal(highestMasteredTier(p), "field-ready");
    p = recordAnswer(recordAnswer(recordAnswer(p, "master", true), "master", true), "master", true);
    assert.equal(highestMasteredTier(p), "master");
  });

  it("negative: Master stamp survives a later miss and another tier", () => {
    let p = recordPlacement(taught(), "field-ready", 0.9);
    p = recordAnswer(recordAnswer(recordAnswer(p, "master", true), "master", true), "master", true);
    assert.equal(highestMasteredTier(recordAnswer(p, "master", false)), "master");
    assert.equal(highestMasteredTier(recordAnswer(p, "beginner", true)), "master");
  });

  it("revisit: lesson schedules +1d, success walks review intervals, miss resets", () => {
    const now = 1_700_000_000_000;
    let p = completeLesson(emptyProgress(), now);
    assert.equal(revisitDue(p, now), false);
    assert.equal(revisitDue(p, now + DAY), true);
    p = recordRevisit(p, true, now + DAY);
    assert.equal(p.revisitDueAt, now + DAY + REVIEW_INTERVALS_DAYS[2] * DAY);
    assert.equal(recordRevisit(p, true, now + 2 * DAY).revisitStep, p.revisitStep);
    p = recordRevisit(p, false, now + DAY + REVIEW_INTERVALS_DAYS[2] * DAY);
    assert.equal(p.revisitStep, 0);
    assert.equal(revisitDue(p, now + DAY + REVIEW_INTERVALS_DAYS[2] * DAY), true);
    const clockless = completeLesson(completeLesson(emptyProgress()), now);
    assert.equal(clockless.revisitDueAt, now + DAY);
    assert.deepEqual(recordRevisit(emptyProgress(), true, now), emptyProgress());
  });
});
