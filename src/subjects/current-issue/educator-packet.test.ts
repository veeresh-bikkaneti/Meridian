import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CURRENT_ISSUE_RECORDS } from "./items.ts";

it("packet covers every record id and hash, waiver recorded", () => {
  const packet = readFileSync(new URL("./educator/EDUCATOR-PACKET.md", import.meta.url), "utf8");
  assert.ok(packet.includes("waived for beta by owner"));
  for (const r of CURRENT_ISSUE_RECORDS) {
    assert.ok(packet.includes(r.id), r.id);
    const hash = r.contentHash;
    assert.ok(hash && packet.includes(hash), r.id);
  }
});
