import { it } from "node:test";
import assert from "node:assert/strict";
import {
  FOREST_PILOT_STATUS, FOREST_PILOT_TOPIC_ID, forestHeadline,
  forestPilotQuickTake, forestPilotTaughtIn, forestQuickTake, taughtIn,
} from "./pilot-v3.ts";
import { FOREST_LESSONS } from "./lessons.ts";

it("forest v3 pilot quick take is a short standalone layer (<=5 bullets)", () => {
  const take = forestPilotQuickTake();
  assert.ok(take.length > 0 && take.length <= 5);
});
it("incomplete code-drawn pilot, morph segment rejected, no final claim", () => {
  assert.match(FOREST_PILOT_STATUS, /INCOMPLETE pilot/);
  assert.match(FOREST_PILOT_STATUS, /never ship/);
  assert.match(FOREST_PILOT_STATUS, /face-consistency QA passed/);
  assert.match(FOREST_PILOT_STATUS, /locked Ranger Fern/);
  assert.match(FOREST_PILOT_STATUS, /face-consistency QA passed/);
  assert.match(FOREST_PILOT_STATUS, /no final lip-sync claim/);
});
it("ADHD layer: every topic has headline + <=5 quick-take bullets", () => {
  assert.equal(FOREST_LESSONS.length, 7);
  for (const lesson of FOREST_LESSONS) {
    assert.ok(forestHeadline(lesson.id).length > 10, lesson.id);
    const take = forestQuickTake(lesson.id);
    assert.ok(take.length > 0 && take.length <= 5, lesson.id);
  }
});
it("every forest pilot quiz item carries taught_in for each concept", () => {
  const mapped = forestPilotTaughtIn();
  assert.ok(mapped.length > 0);
  for (const item of mapped) {
    assert.ok(item.taught_in.length > 0);
    for (const ref of item.taught_in) assert.ok(ref.startsWith(`${FOREST_PILOT_TOPIC_ID}/covers/`));
  }
});
it("sabotage: an untaught concept fails the taught_in check", () => {
  assert.throws(() => taughtIn(FOREST_PILOT_TOPIC_ID, ["not-a-taught-concept"]), /not taught/);
});
