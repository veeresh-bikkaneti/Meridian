/**
 * Forest Cruiser records — validation (the subject's own
 * validator runs here, so it runs in npm test even though
 * prebuild does not list it), band shape, recomputed answers,
 * standards posture, and the stage's height pinned to its
 * record. Plain Node test runner, relative imports only.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { recomputedValues, validateForestCruiserRecords } from "./validate.ts";
import {
  FOREST_CRUISER_IDS,
  FOREST_CRUISER_RECORDS,
  forestCruiserUnits,
  itemsForGroup,
} from "./items.ts";
import { FOREST_CRUISER_ANSWERS, answerFor } from "./answers.ts";
import { FOREST_TOPIC_ORDER } from "./lessons.ts";
import {
  STAGE_DISTANCE_FT,
  STAGE_EYE_HEIGHT_FT,
  STAGE_HEIGHT_CHOICES,
  STAGE_HEIGHT_FT,
  STAGE_TARGET_ANGLE_DEG,
} from "./stage/clinometer-data.ts";

const BANDS = ["7-10", "10-18", "18+"] as const;
const TOPICS = [
  "height", "dbh", "basal-area", "volume", "spacing",
  "meet-the-forest", "trunk-diameter", "tree-height", "succession",
  "spacing-and-plots", "basal-area-and-volume", "fire-and-stewardship",
] as const;
// The 14 original numeric records: pinned so a lost recomputed
// entry can never silently turn a numeric check conceptual.
const NUMERIC_IDS = [
  "forest-cruiser:dbh:tape-around-trunk",
  "forest-cruiser:spacing:row-of-trees",
  "forest-cruiser:spacing:square-spaces",
  "forest-cruiser:height:look-up-triangle",
  "forest-cruiser:height:clinometer-sightline",
  "forest-cruiser:height:percent-slope",
  "forest-cruiser:dbh:tape-reading",
  "forest-cruiser:basal-area:one-trunk",
  "forest-cruiser:basal-area:metric-trunk",
  "forest-cruiser:spacing:trees-per-acre",
  "forest-cruiser:volume:log-cylinder",
  "forest-cruiser:volume:board-feet-rule",
  "forest-cruiser:spacing:plot-expansion",
  "forest-cruiser:basal-area:per-acre",
] as const;

it("the 70 records validate, with unique ids in the forest-cruiser namespace", () => {
  validateForestCruiserRecords(FOREST_CRUISER_RECORDS);
  assert.equal(FOREST_CRUISER_RECORDS.length, 70);
  assert.equal(new Set(FOREST_CRUISER_IDS).size, 70);
  for (const record of FOREST_CRUISER_RECORDS) {
    const [subject, topic] = record.id.split(":");
    assert.equal(subject, "forest-cruiser", record.id);
    assert.ok((TOPICS as readonly string[]).includes(topic ?? ""), record.id);
    for (const parent of record.buildsOn) {
      assert.ok(FOREST_CRUISER_IDS.includes(parent), `${record.id} builds on ${parent}`);
    }
    assert.ok(record.useElsewhere.length >= 1, `${record.id} bridges elsewhere`);
    assert.equal(record.released, false, `${record.id} stays dark`);
  }
  assert.equal(FOREST_TOPIC_ORDER.length, 7);
  for (const topic of FOREST_TOPIC_ORDER) {
    assert.equal(
      FOREST_CRUISER_RECORDS.filter((r) => r.topicId === topic).length,
      10,
      topic,
    );
  }
});

it("bands deal 21 / 35 / 14, every band playable, 10-18 deepest", () => {
  assert.equal(itemsForGroup("7-10").length, 21);
  assert.equal(itemsForGroup("10-18").length, 35);
  assert.equal(itemsForGroup("18+").length, 14);
  assert.equal(forestCruiserUnits().length, 70);
  for (const band of BANDS) {
    assert.ok(itemsForGroup(band).length >= 1, band);
  }
});

it("every stored answer equals the pure math on its givens", () => {
  for (const record of FOREST_CRUISER_RECORDS) {
    const recomputed = recomputedValues(record.id);
    if ((NUMERIC_IDS as readonly string[]).includes(record.id)) {
      assert.ok(recomputed, `${record.id} has a recomputed entry`);
      assert.equal(record.answer.value, recomputed[0], record.id);
      assert.ok(record.answer.followUp, `${record.id} carries a follow-up`);
      assert.equal(record.answer.followUp.value, recomputed[1], record.id);
    } else if (recomputed) {
      // New calculation record: graded number equals recomputed math.
      const graded = Number(record.answer.correct.replace(/,/g, "").match(/-?[0-9]+(?:\.[0-9]+)?/)?.[0]);
      assert.equal(graded, recomputed[0], record.id);
      assert.ok(record.answer.choices.includes(record.answer.correct), record.id);
    } else {
      // Conceptual record: no numeric recomputation, strict answer shape.
      assert.equal(recomputed, null, `${record.id} is conceptual, not numeric`);
      assert.equal(record.answer.value, undefined, record.id);
      assert.equal(record.answer.followUp, undefined, record.id);
      assert.ok(record.answer.choices.includes(record.answer.correct), record.id);
      assert.equal(
        new Set(record.answer.choices).size,
        record.answer.choices.length,
        record.id,
      );
      assert.equal(
        record.answer.choices.length,
        record.group === "7-10" ? 3 : 4,
        record.id,
      );
    }
    const entry = answerFor(record.id);
    assert.ok(entry, record.id);
    assert.equal(entry.correct, record.answer.correct, record.id);
    if (entry.kind !== "number") {
      // Choice count by band: 7-10 keeps three choices; 10-18 and
      // 18+ carry a fourth close distractor, no exceptions (the
      // clinometer stage reads its height choices from the record,
      // so four choices flow to the stage unchanged).
      const wantMain = record.group === "7-10" ? 3 : 4;
      assert.equal(entry.choices.length, wantMain, record.id);
      assert.ok(entry.choices.includes(entry.correct), record.id);
      assert.equal(new Set(entry.choices).size, entry.choices.length, record.id);
    }
    if (entry.followUp && entry.followUp.kind !== "number") {
      assert.equal(
        entry.followUp.choices.length,
        record.group === "7-10" ? 3 : 4,
        `${record.id} follow-up`,
      );
      assert.ok(entry.followUp.choices.includes(entry.followUp.correct), record.id);
      assert.equal(
        new Set(entry.followUp.choices).size,
        entry.followUp.choices.length,
        record.id,
      );
    }
  }
  assert.equal(Object.keys(FOREST_CRUISER_ANSWERS).length, 70);
});

it("standards posture: no invented codes, provenance names a government source", () => {
  for (const record of FOREST_CRUISER_RECORDS) {
    assert.equal(record.standard, "UNVERIFIED", record.id);
    assert.notEqual(record.provenance, "UNVERIFIED", record.id);
    if (record.provenance !== "UNVERIFIED") {
      assert.match(record.provenance.source, /^https:\/\/[^/]*\.gov\//, record.id);
      assert.match(record.provenance.verifiedOn, /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/, record.id);
    }
    assert.deepEqual(record.media, [], record.id);
    assert.equal(record.leadPolicy, "answer-not-in-lead", record.id);
  }
});

it("the stage asks for the height its record stores", () => {
  const entry = answerFor("forest-cruiser:height:clinometer-sightline");
  assert.ok(entry);
  assert.equal(STAGE_HEIGHT_FT, entry.value);
  const record = FOREST_CRUISER_RECORDS.find(
    (r) => r.id === "forest-cruiser:height:clinometer-sightline",
  );
  assert.ok(record);
  assert.ok(record.answer.prompt.includes(`${STAGE_DISTANCE_FT} feet`));
  assert.ok(record.answer.prompt.includes(`${STAGE_TARGET_ANGLE_DEG} degrees`));
  assert.ok(record.answer.prompt.includes(`${STAGE_EYE_HEIGHT_FT} feet`));
  assert.deepEqual(
    [...STAGE_HEIGHT_CHOICES],
    record.answer.choices.map((c) => Number(c.replace(/[^0-9.]/g, ""))).sort((a, b) => a - b),
  );
});

// --- Negative cases: every validator rule must reject, not just
// accept. Each case breaks exactly one rule on a clone of a live
// record, so switching that rule off turns the case green (the
// round-3 review mutation-checked these by hand).

const GOOD_ID = "forest-cruiser:dbh:tape-around-trunk";

function goodRecord() {
  const record = FOREST_CRUISER_RECORDS.find((r) => r.id === GOOD_ID);
  assert.ok(record, GOOD_ID);
  return structuredClone(record);
}

function rejects(records: readonly unknown[], rule: string) {
  assert.throws(
    () => validateForestCruiserRecords(records),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(GOOD_ID) &&
      error.message.includes(rule),
  );
}

it("validator rejects a lead that contains the correct answer", () => {
  const leaked = goodRecord();
  leaked.why = `${leaked.why} It is 10 inches across.`;
  rejects([leaked], "lead contains the answer");
});

it("validator rejects a lead that contains the follow-up answer", () => {
  const leaked = goodRecord();
  // 20 is only the follow-up's answer; the main answer stays clean,
  // so only the follow-up giveaway check can fire.
  leaked.why = `${leaked.why} The next one measures 20 across.`;
  rejects([leaked], "lead contains the answer");
});

it("validator rejects a record with no answer", () => {
  const { answer: _removed, ...noAnswer } = goodRecord();
  rejects([noAnswer], "missing answer");
});

it("validator rejects two records sharing an id", () => {
  rejects([goodRecord(), goodRecord()], "duplicate id");
});

it("validator rejects an unknown still media id", () => {
  const bad = goodRecord();
  bad.media = [{ id: "no-such-still", kind: "still", revealsAnswer: false }];
  rejects([bad], 'unknown still media id "no-such-still"');
});

it("validator rejects an unknown clip media id", () => {
  const bad = goodRecord();
  bad.media = [{ id: "no-such-clip", kind: "clip", revealsAnswer: false }];
  rejects([bad], 'unknown clip media id "no-such-clip"');
});

it("validator rejects a stored year in child-read text", () => {
  const bad = goodRecord();
  bad.answer.derivation = `${bad.answer.derivation} Measured in 2026.`;
  rejects([bad], "stored year 2026");
});

it("validator rejects a stored value that disagrees with the recomputed math", () => {
  const bad = goodRecord();
  bad.answer.value = 11;
  bad.answer.correct = "11 inches";
  bad.answer.choices = ["11 inches", "15.7 inches", "31.4 inches"];
  rejects([bad], "does not equal the recomputed 10");
});

it("validator rejects a wrong follow-up value", () => {
  const bad = goodRecord();
  assert.ok(bad.answer.followUp);
  bad.answer.followUp.value = 21;
  bad.answer.followUp.correct = "21 inches";
  bad.answer.followUp.choices = ["20 inches", "21 inches", "62.8 inches"];
  rejects([bad], "stored follow-up answer 21 does not equal the recomputed 20");
});

it("validator rejects a graded correct string that disagrees with the stored value", () => {
  const bad = goodRecord();
  // Another real choice, so the schema stays happy and only the
  // graded-string pin can fire.
  bad.answer.correct = "15.7 inches";
  rejects([bad], 'graded answer "15.7 inches" does not equal the stored value 10');
});

it("validator rejects a graded follow-up string that disagrees with its stored value", () => {
  const bad = goodRecord();
  assert.ok(bad.answer.followUp);
  bad.answer.followUp.correct = "12 inches";
  rejects([bad], 'graded follow-up "12 inches" does not equal the stored value 20');
});

it("validator rejects a set whose every correct answer is first", () => {
  const piled = FOREST_CRUISER_RECORDS.map((record) => {
    const clone = structuredClone(record);
    for (const part of [clone.answer, clone.answer.followUp]) {
      if (!part || part.choices.length < 2) continue;
      const rest = part.choices.filter((choice) => choice !== part.correct);
      part.choices = [part.correct, ...rest];
    }
    return clone;
  });
  assert.throws(
    () => validateForestCruiserRecords(piled),
    (error: unknown) =>
      error instanceof Error && error.message.includes("choice positions"),
  );
});

it("validator rejects a wrong new calculation answer (basal-calc sabotage)", () => {
  const bad = structuredClone(FOREST_CRUISER_RECORDS.find((r) => r.id === "forest-cruiser:basal-area-and-volume:basal-calc")!);
  bad.answer.correct = "5.5 square feet";
  bad.answer.choices = bad.answer.choices.map((c) => c === "0.55 square feet" ? "5.5 square feet" : c);
  assert.throws(() => validateForestCruiserRecords([bad]), /does not equal the recomputed 0.55/);
});
it("every record is answerable: choices or a numeric kind, follow-ups too", () => {
  for (const r of FOREST_CRUISER_RECORDS) {
    for (const part of [r.answer, r.answer.followUp]) {
      if (!part) continue;
      assert.ok(part.choices.length >= 2 || part.kind === "number", r.id);
    }
  }
});
