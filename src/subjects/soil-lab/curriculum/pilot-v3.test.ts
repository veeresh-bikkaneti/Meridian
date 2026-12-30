import { it } from "node:test";
import assert from "node:assert/strict";
import {
  SOIL_PILOT_STATUS, SOIL_PILOT_TOPIC_ID, soilPilotQuickTake,
  soilPilotTaughtIn, taughtIn,
} from "./pilot-v3.ts";

it("soil v3 pilot quick take is a short standalone layer (<=5 bullets)", () => {
  const take = soilPilotQuickTake();
  assert.ok(take.length > 0 && take.length <= 5);
});
it("soil v3 interim pilot is INCOMPLETE with no lip-sync claim", () => {
  assert.match(SOIL_PILOT_STATUS, /INCOMPLETE/);
  assert.match(SOIL_PILOT_STATUS, /no pilot pass/);
  assert.match(SOIL_PILOT_STATUS, /face-morph check/);
  assert.match(SOIL_PILOT_STATUS, /face-consistency QA gate/);
});
it("every soil pilot quiz item carries taught_in for each concept", () => {
  const mapped = soilPilotTaughtIn();
  assert.ok(mapped.length > 0);
  for (const item of mapped) {
    assert.ok(item.taught_in.length > 0);
    for (const ref of item.taught_in) assert.ok(ref.startsWith(`${SOIL_PILOT_TOPIC_ID}/covers/`));
  }
});
it("sabotage: an untaught concept fails the taught_in check", () => {
  assert.throws(() => taughtIn(SOIL_PILOT_TOPIC_ID, ["not-a-taught-concept"]), /not taught/);
});
