/**
 * Water & Watershed records — validator + projection +
 * computed answers. Plain Node test runner, relative imports
 * only (the src suite runs under node
 * --experimental-strip-types), same style as the soil-lab
 * records test.
 *
 * The pinned-answer tests prove every typed correct choice
 * equals its pure function's output for the same inputs —
 * the layer rule keeps the content file from importing the
 * computation, so this test is the agreement point.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateWaterWatershedRecords } from "./validate.ts";
import {
  WATER_WATERSHED_RECORDS,
  WATER_WATERSHED_ITEM_IDS,
  waterWatershedUnits,
  itemsForGroup,
  toAnswerEntry,
} from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";
import {
  WATER_WATERSHED_ANSWERS,
  COMPUTED_INPUTS,
  computedAnswerFor,
} from "./answers.ts";

// Pin: the zod mirror (SubjectAnswer) must stay the same shape as the
// shared AnswerEntry. Strict type equality is impossible by design —
// the mirror is one level only (a follow-up has no follow-up), while
// AnswerEntry recurses — so the pin checks key equality plus
// assignability in both directions. If any of these fail to compile,
// the mirror has drifted. (Test files are exempt from the layer rule:
// eslint/layer-rule.mjs classify() returns null for *.test.ts, so this
// import adds no baseline entry.)
type _EqualKeys<A, B> =
  keyof A extends keyof B ? (keyof B extends keyof A ? true : false) : false;
type _AnswerKeysPin = _EqualKeys<SubjectAnswer, AnswerEntry>;
const _answerKeysPin: _AnswerKeysPin = true;
type _MirrorFitsShared = SubjectAnswer extends AnswerEntry ? true : false;
const _mirrorFitsShared: _MirrorFitsShared = true;
type _SharedFitsMirrorOneLevel =
  Omit<AnswerEntry, "followUp"> extends Omit<SubjectAnswer, "followUp"> ? true : false;
const _sharedFitsMirrorOneLevel: _SharedFitsMirrorOneLevel = true;

describe("water-watershed records", () => {
  it("holds seventy records (14 original + 56 aquatic), deal order starts with original slice", () => {
    assert.equal(WATER_WATERSHED_RECORDS.length, 70);
    assert.deepEqual(
      WATER_WATERSHED_RECORDS.slice(0, 14).map((r) => r.id),
      [...WATER_WATERSHED_ITEM_IDS],
    );
    assert.equal(itemsForGroup("7-10").length, 4);
    assert.equal(itemsForGroup("10-18").length, 63);
    assert.equal(itemsForGroup("18+").length, 3);
  });

  it("covers original topics plus seven Envirothon topics", () => {
    const topics = new Set(
      WATER_WATERSHED_RECORDS.map((r) => r.id.split(":")[1]),
    );
    assert.deepEqual(
      [...topics].sort(),
      ["detective","fish","macroinvertebrates","monitoring-policy","pollution-ogallala","quality","readings","stewardship","stream-order","streams-wetlands","watershed","watersheds"],
    );
  });

  it("passes the validator", () => {
    validateWaterWatershedRecords(WATER_WATERSHED_RECORDS);
  });

  it("projects every record to a unit and an answer entry", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      const unit = waterWatershedUnits().find((u) => u.id === record.id);
      assert.ok(unit, `no unit for ${record.id}`);
      assert.equal(unit.group, record.group);
      const entry = WATER_WATERSHED_ANSWERS[record.id];
      assert.ok(entry, `no answer for ${record.id}`);
      assert.deepEqual(entry, toAnswerEntry(record));
    }
  });

  it("pins every stored correct choice to its computed answer", () => {
    const computedIds = Object.keys(COMPUTED_INPUTS);
    assert.equal(computedIds.length, 10);
    for (const id of computedIds) {
      const record = WATER_WATERSHED_RECORDS.find((r) => r.id === id);
      assert.ok(record, `no record for ${id}`);
      const computed = computedAnswerFor(id);
      assert.ok(computed !== null, `no computed answer for ${id}`);
      const normalize = (text: string): string =>
        text.toLowerCase().replace(/^the /, "").trim();
      assert.equal(
        normalize(record.answer.correct),
        normalize(computed),
        `${id}: stored "${record.answer.correct}" vs computed "${computed}"`,
      );
    }
  });

  it("carries no year in any record; biology ban retained on the original 14 only (Envirothon scope covers the 56)", () => {
    const banned = /\b20[2-9]\d\b/;
    const biology = /algae|bacteria|fish|insect|bug|microbe|organism|food web|wetland plant|macroinvertebrate/i;
    const originalIds = new Set(WATER_WATERSHED_ITEM_IDS);
    for (const record of WATER_WATERSHED_RECORDS) {
      const childRead = [
        record.why,
        record.answer.prompt,
        record.answer.correct,
        record.answer.derivation,
        ...record.answer.choices,
      ];
      for (const text of childRead) {
        assert.doesNotMatch(text, banned, `${record.id}: ${JSON.stringify(text)}`);
      }
      assert.doesNotMatch(record.why, /\d/, `${record.id} why has a digit`);
      assert.doesNotMatch(record.why, /20[2-9]\d/, `${record.id} why has a year`);
      if (originalIds.has(record.id)) {
        for (const text of childRead) {
          assert.doesNotMatch(text, biology, `${record.id}: original slice keeps zero biology`);
        }
      }
    }
  });

  it("spreads correct answers across all four slots, none over 40 percent, correct longest in at most 40 percent", () => {
    const aquatic = WATER_WATERSHED_RECORDS.slice(14);
    assert.equal(aquatic.length, 56);
    const slots = [0, 0, 0, 0];
    let longest = 0;
    for (const record of aquatic) {
      slots[record.answer.choices.indexOf(record.answer.correct)] += 1;
      if (record.answer.correct.length >= Math.max(...record.answer.choices.map((c) => c.length))) longest += 1;
    }
    for (const count of slots) {
      assert.ok(count > 0, `slot counts ${slots}: no slot may be empty`);
      assert.ok(count / aquatic.length <= 0.4, `slot counts ${slots}: no slot over 40 percent`);
    }
    assert.ok(longest / aquatic.length <= 0.4, `correct is longest in ${longest}/56, over 40 percent`);
  });

  it("gives every aquatic record a real, unique clue, never the placeholder", () => {
    const aquatic = WATER_WATERSHED_RECORDS.slice(14);
    for (const record of aquatic) {
      assert.notEqual(record.why, "Field question. Choose carefully.", record.id);
      assert.ok(record.why.length >= 40, `${record.id} clue too thin`);
    }
    assert.equal(new Set(aquatic.map((r) => r.why)).size, aquatic.length, "clues must be unique");
  });

  it("names no standard code and no educator sign-off", () => {
    for (const record of WATER_WATERSHED_RECORDS) {
      assert.equal(record.standard, "UNVERIFIED");
      assert.equal(record.provenance, "UNVERIFIED");
    }
  });

  it("keeps the educator packet option order in sync with the records", async () => {
    const { readFileSync } = await import("node:fs");
    const packet = readFileSync(new URL("./EDUCATOR-PACKET.md", import.meta.url), "utf8");
    const optionLines = packet.split("\n").filter((line) => line.startsWith("Options: "));
    const aquatic = WATER_WATERSHED_RECORDS.slice(14);
    assert.equal(optionLines.length, aquatic.length);
    aquatic.forEach((record, index) => {
      assert.equal(
        optionLines[index],
        `Options: ${record.answer.choices.join(" | ")}`,
        `${record.id} packet options drifted from the record`,
      );
    });
  });
});
