import { it } from "node:test";
import assert from "node:assert/strict";
import { EXPIRED_ITEM_ID, EXPIRED_MESSAGE, dealItems, gatedItems, isVerificationExpired, parseDateOnly } from "./expiry.ts";

const record = { expiresOn: "2027-12-27" };
it("day before ok, expiry day and after fail closed", () => {
  assert.equal(isVerificationExpired(record, new Date(Date.UTC(2027, 11, 26))), false);
  assert.equal(isVerificationExpired(record, new Date(Date.UTC(2027, 11, 27))), true);
  assert.equal(isVerificationExpired(record, new Date(Date.UTC(2027, 11, 28))), true);
});
it("leap day and malformed/missing fail closed", () => {
  assert.ok(parseDateOnly("2028-02-29"));
  assert.equal(parseDateOnly("2027-02-29"), null);
  assert.equal(parseDateOnly("2027-13-01"), null);
  assert.equal(isVerificationExpired({ expiresOn: "soon" }, new Date()), true);
  assert.equal(isVerificationExpired(null, new Date()), true);
  assert.equal(isVerificationExpired({}, new Date()), true);
});
it("expired verification deals no questions; before expiry deals", () => {
  const items = ["q1", "q2"];
  assert.deepEqual(gatedItems(items, new Date(Date.UTC(2027, 11, 26))), items);
  assert.deepEqual(gatedItems(items, new Date(Date.UTC(2027, 11, 27))), []);
});

it("expired dealing is the sentinel only, carrying the updating message", () => {
  const items = [{ id: "q1", group: "7-10" as const }];
  const dealt = dealItems(items, "7-10", new Date(Date.UTC(2028, 0, 1)));
  assert.equal(dealt.length, 1);
  assert.equal(dealt[0].id, EXPIRED_ITEM_ID);
  assert.equal(EXPIRED_MESSAGE, "This adventure is being updated. Come back soon!");
  const live = dealItems(items, "7-10", new Date(Date.UTC(2027, 0, 1)));
  assert.deepEqual(live.map((i) => i.id), ["q1"]);
});
