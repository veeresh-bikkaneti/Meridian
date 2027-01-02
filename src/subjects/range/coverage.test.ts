/**
 * Counts, kit coverage, plate files, and packet hashes.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { rangeProblems } from "./validate.ts";
import { RANGE_RECORDS } from "./items.ts";
import { RANGE_LESSONS } from "./lessons.ts";
import { RANGE_PLATES } from "./plates.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      out[key] = sortValue((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

function sha(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(sortValue(value))).digest("hex");
}

it("coverage, tiers, and plates pass", () => {
  assert.deepEqual(rangeProblems(), []);
  assert.equal(RANGE_LESSONS.length, 7);
  assert.equal(RANGE_PLATES.length, 70);
  for (const plate of RANGE_PLATES) {
    const file = join(HERE, "plates", plate.file);
    const bytes = statSync(file).size;
    assert.equal(bytes, plate.bytes, plate.file);
    assert.ok(plate.alt.trim().length >= 8);
    assert.equal(/https?:\/\//.test(plate.alt), false);
  }
});

it("record hashes and the packet aggregate match the canonical bytes", () => {
  for (const record of RANGE_RECORDS) {
    const { contentHash, ...rest } = record;
    assert.equal(sha(rest), contentHash, record.id);
  }
  const lessonHashes = RANGE_LESSONS.map((lesson) => ({ id: lesson.id, contentHash: sha(lesson) }));
  const recordHashes = RANGE_RECORDS.map((record) => ({ id: record.id, contentHash: record.contentHash }));
  const aggregate = sha({ lessons: lessonHashes, records: recordHashes });
  const packet = readFileSync(join(HERE, "EDUCATOR-PACKET.md"), "utf8");
  assert.equal(packet.includes(aggregate), true);
});
