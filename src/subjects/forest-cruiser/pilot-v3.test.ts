import { it } from "node:test";
import assert from "node:assert/strict";
import {
  FOREST_PILOT_STATUS, FOREST_PILOT_TOPIC_ID, forestPilotQuickTake,
  forestPilotTaughtIn, taughtIn,
} from "./pilot-v3.ts";

it("forest v3 pilot quick take is a short standalone layer (<=5 bullets)", () => {
  const take = forestPilotQuickTake();
  assert.ok(take.length > 0 && take.length <= 5);
});
it("forest v3 interim pilot is INCOMPLETE with no lip-sync claim", () => {
  assert.match(FOREST_PILOT_STATUS, /INCOMPLETE/);
  assert.match(FOREST_PILOT_STATUS, /no lip-sync claim/);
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
