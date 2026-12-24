/**
 * Soil Lab records — validator + projection + computed
 * answers. Plain Node test runner, relative imports only
 * (the src suite runs under node --experimental-strip-types),
 * same style as the chemistry records test.
 *
 * The validator contract: validateSoilLabRecords(records)
 * throws an Error naming the record id and the rule when
 * any record fails. The pinned-answer tests prove the
 * typed texture-class names equal the classifier's
 * output for the same mix — the layer rule keeps the
 * content file from importing the classifier, so this
 * test is the agreement point.
 */
import { it } from "node:test";
import assert from "node:assert/strict";
import { validateSoilLabRecords } from "./validate.ts";
import { soilLabUnits, SOIL_LAB_RECORDS, TEXTURE_DRAG_ITEM_ID } from "./items.ts";
import type { SubjectAnswer } from "./items.ts";
import type { AnswerEntry } from "../kit/answer.ts";
import { SOIL_LAB_ANSWERS } from "./answers.ts";
import { classifyTexture, type SoilMix } from "./texture.ts";
import { STAGE_MIX } from "./stage/soil-stage-data.ts";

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

const DRAG_ID = TEXTURE_DRAG_ITEM_ID;
const TERRACES_ID = "soil-lab:stewardship:terraces";

/** One good record, built from the live exports (no hand-typed content). */
function goodRecord(id: string = DRAG_ID) {
  const unit = soilLabUnits().find((u) => u.id === id);
  assert.ok(unit, `no unit for ${id}`);
  const answer = SOIL_LAB_ANSWERS[id];
  assert.ok(answer, `no answer for ${id}`);
  return {
    ...unit,
    answer,
    provenance: "UNVERIFIED" as const,
    media: [] as string[],
    leadPolicy: "answer-not-in-lead" as const,
  };
}

it("validator rejects a record whose lead contains its correct answer", () => {
  // The terraces record's correct choice is the single
  // unique token "terraces": its distractors share no word
  // with it, the question never says it, and the lead
  // names no wrong choice's word, so appending it leaks
  // the answer. (The drain and runoff records cannot serve
  // here: their distinctive words already sit in their
  // questions, or their leads pose the options, so the
  // validator rightly stays silent for them.)
  const good = goodRecord(TERRACES_ID);
  const leaked = { ...good, why: `${good.why} Terraces.` };
  assert.throws(
    () => validateSoilLabRecords([leaked]),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(TERRACES_ID) &&
      error.message.toLowerCase().includes("lead"),
  );
});

it("validator rejects a record with no answer", () => {
  const good = goodRecord();
  const { answer: _removed, ...noAnswer } = good;
  assert.throws(
    () => validateSoilLabRecords([noAnswer as typeof good]),
    (error: unknown) =>
      error instanceof Error && error.message.includes(DRAG_ID),
  );
});

it("validator rejects two records sharing an id", () => {
  const good = goodRecord();
  assert.throws(
    () => validateSoilLabRecords([good, { ...good }]),
    (error: unknown) =>
      error instanceof Error &&
      error.message.includes(DRAG_ID) &&
      error.message.includes("duplicate id"),
  );
});

it("validator accepts the live records", () => {
  validateSoilLabRecords(SOIL_LAB_RECORDS);
});

it("deals seventy items: 21 / 39 / 10 per band, majority contest age", () => {
  assert.equal(soilLabUnits().length, 70);
  assert.equal(Object.keys(SOIL_LAB_ANSWERS).length, 70);
  assert.equal(soilLabUnits().filter((u) => u.group === "7-10").length, 21);
  assert.equal(soilLabUnits().filter((u) => u.group === "10-18").length, 39);
  assert.equal(soilLabUnits().filter((u) => u.group === "18+").length, 10);
  // Every record id is namespaced soil-lab:<topic>:<slug>.
  for (const record of SOIL_LAB_RECORDS) {
    assert.match(record.id, /^soil-lab:[a-z-]+:[a-z-]+$/);
  }
});

it("texture answers match the classifier for the mix in the prompt", () => {
  // The prompt text is the one place the mix is stated. Parse it
  // out and prove the stored answer, and the drag stage's mix,
  // agree with the classifier for that same mix.
  const parseMix = (prompt: string): SoilMix => {
    const match = /(\d+)% sand, (\d+)% silt, and (\d+)% clay/.exec(prompt);
    assert.ok(match, `prompt states a sand/silt/clay mix: ${prompt}`);
    return {
      sand: Number(match[1]),
      silt: Number(match[2]),
      clay: Number(match[3]),
    };
  };
  const drag = SOIL_LAB_ANSWERS[DRAG_ID]!;
  const dragMix = parseMix(drag.prompt);
  assert.deepEqual(dragMix, STAGE_MIX);
  assert.equal(drag.correct, classifyTexture(dragMix.sand, dragMix.silt, dragMix.clay));
  assert.equal(drag.correct, "Sandy clay loam");
  assert.ok(drag.choices.includes(drag.correct));
  assert.equal(new Set(drag.choices).size, drag.choices.length);
  const read = SOIL_LAB_ANSWERS["soil-lab:texture:triangle-read"]!;
  const readMix = parseMix(read.prompt);
  assert.equal(read.correct, classifyTexture(readMix.sand, readMix.silt, readMix.clay));
  assert.equal(read.correct, "Silt loam");
  assert.ok(read.choices.includes(read.correct));
  assert.equal(new Set(read.choices).size, read.choices.length);
});

it("the typed item carries a numeric answer with an empty choice list", () => {
  const typed = SOIL_LAB_ANSWERS["soil-lab:texture:parts-sum"]!;
  assert.equal(typed.kind, "number");
  assert.equal(typed.value, 30);
  assert.deepEqual(typed.choices, []);
  assert.equal(typed.correct, "30");
});

it("every record carries the full UnitItem fields and no media", () => {
  for (const record of SOIL_LAB_RECORDS) {
    assert.ok(record.objective.length > 0, `${record.id}: objective`);
    assert.equal(record.standard, "UNVERIFIED", `${record.id}: no invented standard code`);
    assert.ok(record.why.length > 0, `${record.id}: why`);
    assert.equal(record.provenance, "UNVERIFIED", `${record.id}: provenance`);
    assert.deepEqual(record.media, [], `${record.id}: no media`);
    assert.equal(record.leadPolicy, "answer-not-in-lead", `${record.id}: lead policy`);
  }
});

it("deal order is pinned: original 14, then the 7 topic blocks in order", () => {
  assert.deepEqual(SOIL_LAB_RECORDS.map((r) => r.id), [
    "soil-lab:texture:feel",
    "soil-lab:profile:top",
    "soil-lab:profile:bedrock",
    "soil-lab:chemistry:acid",
    "soil-lab:texture:triangle-drag",
    "soil-lab:texture:triangle-read",
    "soil-lab:profile:subsoil",
    "soil-lab:chemistry:ten-times",
    "soil-lab:chemistry:drain",
    "soil-lab:stewardship:runoff",
    "soil-lab:stewardship:contour",
    "soil-lab:texture:parts-sum",
    "soil-lab:profile:order",
    "soil-lab:stewardship:terraces",
    "soil-lab:formation-horizons:formation-five",
    "soil-lab:formation-horizons:a-horizon-dark",
    "soil-lab:formation-horizons:e-horizon-pale",
    "soil-lab:formation-horizons:c-horizon-parent",
    "soil-lab:formation-horizons:hilltop-vs-hollow",
    "soil-lab:formation-horizons:profile-defend",
    "soil-lab:texture-feel:ribbon-long",
    "soil-lab:texture-feel:ball-crumbles",
    "soil-lab:texture-feel:silt-flour",
    "soil-lab:texture-feel:triangle-loam",
    "soil-lab:texture-feel:triangle-clayloam",
    "soil-lab:texture-feel:feel-vs-lab",
    "soil-lab:structure-color-drainage:crumb-structure",
    "soil-lab:structure-color-drainage:munsell-parts",
    "soil-lab:structure-color-drainage:dark-means-matter",
    "soil-lab:structure-color-drainage:grey-wet",
    "soil-lab:structure-color-drainage:mottles-rusty",
    "soil-lab:structure-color-drainage:drainage-order",
    "soil-lab:structure-color-drainage:permeability-clay",
    "soil-lab:structure-color-drainage:structure-compacted",
    "soil-lab:structure-color-drainage:site-drainage-call",
    "soil-lab:ph-nutrients-fertility:ph-basic",
    "soil-lab:ph-nutrients-fertility:lime-lifts",
    "soil-lab:ph-nutrients-fertility:ph-hundred",
    "soil-lab:ph-nutrients-fertility:acid-locks-nutrients",
    "soil-lab:ph-nutrients-fertility:dark-fertile",
    "soil-lab:ph-nutrients-fertility:cover-roots-health",
    "soil-lab:ph-nutrients-fertility:fertility-plan",
    "soil-lab:ph-nutrients-fertility:defend-fertility",
    "soil-lab:erosion-conservation:sheet-erosion",
    "soil-lab:erosion-conservation:rill-gully",
    "soil-lab:erosion-conservation:cover-armour",
    "soil-lab:erosion-conservation:fast-water-carries",
    "soil-lab:erosion-conservation:buffer-strip",
    "soil-lab:erosion-conservation:policy-cost-share",
    "soil-lab:erosion-conservation:defend-prescription",
    "soil-lab:land-capability-use:class-one-best",
    "soil-lab:land-capability-use:class-eight",
    "soil-lab:land-capability-use:limiting-factor-rules",
    "soil-lab:land-capability-use:subclass-e",
    "soil-lab:land-capability-use:subclass-w",
    "soil-lab:land-capability-use:classes-five-seven",
    "soil-lab:land-capability-use:septic-suitability",
    "soil-lab:land-capability-use:building-suitability",
    "soil-lab:land-capability-use:prime-farmland",
    "soil-lab:land-capability-use:site-recommend-defend",
    "soil-lab:survey-maps-site:what-is-survey",
    "soil-lab:survey-maps-site:map-unit-meaning",
    "soil-lab:survey-maps-site:wss-lookup",
    "soil-lab:survey-maps-site:rating-very-limited",
    "soil-lab:survey-maps-site:map-vs-field",
    "soil-lab:survey-maps-site:auger-checks",
    "soil-lab:survey-maps-site:health-plan-site",
    "soil-lab:survey-maps-site:policy-prime-paving",
    "soil-lab:survey-maps-site:scenario-chain-map",
    "soil-lab:survey-maps-site:defend-full-plan",
  ]);
});
