/**
 * Educator packet sync guard (rock review, 2026-12-24): the packet's
 * answer column went stale for 28 records rewritten in the
 * answer-length cure, because nothing tied the packet to the records.
 * Every non-legacy packet row must string-match its record's prompt,
 * correct choice and derivation exactly — regenerate the packet from
 * the records whenever a record changes, never hand-edit answers.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { SOIL_LAB_RECORDS } from "./items.ts";

const packet = readFileSync(
  new URL("./educator/EDUCATOR-PACKET.md", import.meta.url),
  "utf8",
);
const byId = new Map(SOIL_LAB_RECORDS.map((r) => [r.id, r]));

describe("soil educator packet stays in sync with records", () => {
  it("all 70 record rows string-match prompt + answer + derivation", () => {
    let checked = 0;
    for (const line of packet.split("\n")) {
      const m = line.match(
        /^\| (soil-lab:[^ |]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/,
      );
      if (!m || m[4]!.trim() === "see records") continue;
      const rec = byId.get(m[1]!);
      assert.ok(rec, `packet row ${m[1]} has no record`);
      assert.equal(m[3]!.trim(), rec.answer.prompt, `${m[1]} question`);
      assert.equal(
        m[4]!.trim(),
        `**${rec.answer.correct}** — ${rec.answer.derivation}`,
        `${m[1]} answer`,
      );
      checked += 1;
    }
    assert.equal(checked, 70);
  });
});
