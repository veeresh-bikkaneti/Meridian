import assert from "node:assert/strict";
import test from "node:test";
import { claimStory, counts, expireClaim, freshness, percentDelivered, validate, whatsNext, type BoardData, type Story } from "./model.ts";
const story = (p: Partial<Story>): Story => ({ id: "x", num: null, lane: "product", plainTitle: "Make the thing work", why: "Learners need it", scope: "must-ship", scopeVerified: true, owner: null, rank: 1, tasksDone: 0, tasksTotal: 1, column: "Backlog", liveTrace: "UNVERIFIED", claim: null, ...p });
const data = (stories: Story[]): BoardData => ({ schemaVersion: 3, asOf: "2026-12-29", baseline: { frozenAt: "2026-12-29", denominator: stories.length, note: "" }, endGoal: [], worksToday: [], stories });

test("merged-not-live never counts Done (sabotage: % gaming)", () => {
  const d = data([story({ column: "Done", pr: 1 }), story({ id: "y", liveVisible: true, blackboxPass: true })]);
  assert.equal(counts(d.stories).done, 1);
  assert.equal(percentDelivered(d).pct, 50);
});
test("re-scoping to after-launch cannot raise frozen %", () => {
  const before = data([story({ liveVisible: true, blackboxPass: true }), story({ id: "y" })]);
  const after = data([before.stories[0], story({ id: "y", scope: "after-launch" })]);
  assert.equal(percentDelivered(after).pct, percentDelivered(before).pct);
});
test("freshness is oldest layer, failed layer named (stale lie sabotage)", () => {
  const f = freshness([{ name: "curated", asOf: "2026-12-20" }, { name: "checks", asOf: null }]);
  assert.equal(f.oldest, "2026-12-20");
  assert.deepEqual(f.failed, ["checks"]);
});
test("claim race: first wins, expiry returns unclaimed", () => {
  const s = story({});
  const a = claimStory(s, { seat: "a", claimedAt: "2026-12-29", eta: "2026-12-30", baseSha: "x" }, "2026-12-29");
  assert.equal(a.ok, true);
  const b = claimStory(a.story, { seat: "b", claimedAt: "2026-12-29", eta: "2026-12-30", baseSha: "x" }, "2026-12-29");
  assert.equal(b.ok, false);
  assert.equal(expireClaim(a.story, "2026-12-31").claim, null);
});
test("whats next is ranked unassigned backlog, max 3", () => {
  const list = [story({ id: "c", rank: 3 }), story({ id: "a", rank: 1 }), story({ id: "b", rank: 2, owner: "seat" }), story({ id: "d", rank: 4 })];
  assert.deepEqual(whatsNext(list).map((s) => s.id), ["a", "c", "d"]);
});
test("validator rejects jargon title and denominator drift", () => {
  const d = data([story({ plainTitle: "Refactor middleware hydration" })]);
  d.baseline.denominator = 99;
  assert.ok(validate(d).length >= 2);
});
