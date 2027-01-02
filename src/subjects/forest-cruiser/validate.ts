/**
 * Forest Cruiser records validator — build-time check, run from records.test.ts (not prebuild).
 *
 * Imports the records + schema from ./items.ts (down, Content) and zod
 * only. Checks per record: (a) schema parse, (b) answer present,
 * (c) giveaway — the lead (why) must not contain the answer, including
 * any follow-up answer, (d) every media id exists, (e) no stored
 * current year in child-read text, (f) no two records share an id.
 *
 * One check is this subject's own: every computed answer equals
 * the pure math function in ./answers.ts run on the item's
 * givens (RECOMPUTED below), and the number in the graded
 * `correct` string equals the stored `value`, main answer and
 * follow-up alike, so a stored answer can never drift from the
 * math it teaches or from the string a player is graded against.
 *
 * The giveaway, year, media-registry and child-string helpers
 * are imported from ../kit/validate-helpers.ts, the shared
 * originals (they mirror scripts/lint-subject-leads.mjs
 * exactly) — not copied here. The validator scans the same
 * strings lint:subjects scans for a subject item: the why lead plus
 * the answer's child-read strings (prompt, choices, correct, derivation).
 *
 * Media ids: clip ids are the keys of public/videos/journal-manifest.json
 * ("movies"); there is no still registry file, so still ids are the
 * filename stems in public/images/journal (*.webp). A still id that is
 * not a stem there fails, and that is documented, not worked around.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FOREST_CRUISER_RECORDS, SubjectItemSchema } from "./items.ts";
import {
  basalAreaPerAcre,
  basalAreaSqFt,
  basalAreaSqM,
  boardFeet,
  cylinderVolume,
  dbhFromCircumference,
  heightFromAngle,
  heightFromPercent,
  plotExpansionFactor,
  roundTo,
  squaresInPlot,
  treesInRow,
  treesPerAcre,
} from "./answers.ts";
import type { SubjectItem } from "./items.ts";
import {
  childStrings,
  findGiveawayIn,
  findLiteralYear,
  loadClipIds,
  loadStillIds,
} from "../kit/validate-helpers.ts";

/**
 * Validate records, throwing an Error naming the record id and the rule
 * on the first failure.
 */
export function validateForestCruiserRecords(records: readonly unknown[]): void {
  const seenIds = new Set<string>();
  for (const record of records) {
    const id =
      record !== null && typeof record === "object" && "id" in record &&
      typeof (record as { id: unknown }).id === "string"
        ? (record as { id: string }).id
        : "(missing id)";
    if (id !== "(missing id)") {
      if (seenIds.has(id)) {
        throw new Error(`${id}: duplicate id`);
      }
      seenIds.add(id);
    }
    if (
      record === null ||
      typeof record !== "object" ||
      Array.isArray(record) ||
      !("answer" in record) ||
      (record as { answer: unknown }).answer === null ||
      (record as { answer: unknown }).answer === undefined
    ) {
      throw new Error(`${id}: missing answer`);
    }
    let parsed: SubjectItem;
    try {
      parsed = SubjectItemSchema.parse(record);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`${id}: invalid record — ${detail}`);
    }
    const leaked = findGiveawayIn(parsed.why, parsed.answer);
    if (leaked) {
      throw new Error(
        `${id}: lead contains the answer (token "${leaked}"): the lead is shown before the question`,
      );
    }
    for (const medium of parsed.media) {
      const known =
        medium.kind === "clip" ? loadClipIds().has(medium.id) : loadStillIds().has(medium.id);
      if (!known) {
        throw new Error(`${id}: unknown ${medium.kind} media id "${medium.id}"`);
      }
    }
    for (const text of childStrings(parsed)) {
      const year = findLiteralYear(text);
      if (year) {
        throw new Error(`${id}: stored year ${year}: never store the current year`);
      }
    }
    // Strict coverage checks apply to every record, calculation
    // records included: dark, taught, sourced, answerable.
    if (parsed.released !== false) throw new Error(`${id}: record must be released: false`);
    if (!parsed.topicId || !parsed.tier || !parsed.lessonId) throw new Error(`${id}: missing coverage fields`);
    if (!parsed.taughtConcepts || parsed.taughtConcepts.length === 0) throw new Error(`${id}: missing taughtConcepts`);
    if (!parsed.source || !parsed.educatorVerdict) throw new Error(`${id}: missing source or educatorVerdict`);
    if (parsed.answer.kind !== "number" && !parsed.answer.choices.includes(parsed.answer.correct)) {
      throw new Error(`${id}: correct is not among choices`);
    }
    if (parsed.answer.derivation.length < 20) throw new Error(`${id}: derivation too short to explain why`);
    const recomputed = RECOMPUTED[parsed.id];
    if (!recomputed) continue;
    const gradedMain = Number(parsed.answer.correct.replace(/,/g, "").match(/-?[0-9]+(?:\.[0-9]+)?/)?.[0]);
    const storedMain = parsed.answer.value ?? gradedMain;
    if (storedMain !== recomputed[0]) {
      throw new Error(
        `${id}: stored answer ${storedMain} does not equal the recomputed ${recomputed[0]}`,
      );
    }
    if (parsed.answer.followUp && parsed.answer.followUp.value !== recomputed[1]) {
      throw new Error(
        `${id}: stored follow-up answer ${parsed.answer.followUp.value} does not equal the recomputed ${recomputed[1]}`,
      );
    }
    for (const [where, answer] of [
      ["answer", parsed.answer],
      ...(parsed.answer.followUp ? [["follow-up", parsed.answer.followUp] as const] : []),
    ] as const) {
      if (answer.value === undefined) continue;
      const graded = Number(answer.correct.replace(/,/g, "").match(/-?[0-9]+(?:\.[0-9]+)?/)?.[0]);
      if (graded !== answer.value) {
        throw new Error(
          `${id}: graded ${where} "${answer.correct}" does not equal the stored value ${answer.value}`,
        );
      }
    }
  }
  assertChoicePositions(records as readonly { id?: string; answer?: unknown }[]);
}


// --- Recomputed answers -------------------------------------------------
//
// Each entry runs the item's pure math function on the givens its
// question states and rounds the way the stored answer was
// rounded: [main value, follow-up value]. The givens are repeated
// here on purpose — they are the question's numbers, and this
// table is the pin that keeps question, function and stored
// answer in agreement.

const RECOMPUTED: Record<string, [number, number]> = {
  "forest-cruiser:dbh:tape-around-trunk": [
    roundTo(dbhFromCircumference(31.4), 0),
    roundTo(dbhFromCircumference(62.8), 0),
  ],
  "forest-cruiser:spacing:row-of-trees": [treesInRow(40, 10), treesInRow(60, 10)],
  "forest-cruiser:spacing:square-spaces": [
    squaresInPlot(40, 30, 10),
    squaresInPlot(50, 20, 10),
  ],
  "forest-cruiser:height:look-up-triangle": [
    roundTo(heightFromAngle(20, 45, 4), 0),
    roundTo(heightFromAngle(30, 45, 4), 0),
  ],
  "forest-cruiser:height:clinometer-sightline": [
    roundTo(heightFromAngle(50, 45, 5), 0),
    roundTo(heightFromAngle(40, 45, 5), 0),
  ],
  "forest-cruiser:height:percent-slope": [
    roundTo(heightFromPercent(80, 60, 4), 0),
    roundTo(heightFromPercent(100, 40, 5), 0),
  ],
  "forest-cruiser:dbh:tape-reading": [
    roundTo(dbhFromCircumference(47.1), 0),
    roundTo(dbhFromCircumference(78.5), 0),
  ],
  "forest-cruiser:basal-area:one-trunk": [
    roundTo(basalAreaSqFt(10), 2),
    roundTo(basalAreaSqFt(20), 2),
  ],
  "forest-cruiser:basal-area:metric-trunk": [
    roundTo(basalAreaSqM(0.4), 2),
    roundTo(basalAreaSqM(0.6), 2),
  ],
  "forest-cruiser:spacing:trees-per-acre": [
    roundTo(treesPerAcre(10), 0),
    roundTo(treesPerAcre(20), 0),
  ],
  "forest-cruiser:volume:log-cylinder": [
    roundTo(cylinderVolume(1, 10), 1),
    roundTo(cylinderVolume(1, 20), 1),
  ],
  "forest-cruiser:volume:board-feet-rule": [
    roundTo(boardFeet(14, 12), 0),
    roundTo(boardFeet(10, 8), 0),
  ],
  "forest-cruiser:spacing:plot-expansion": [
    12 * plotExpansionFactor(0.1),
    7 * plotExpansionFactor(0.05),
  ],
  "forest-cruiser:basal-area:per-acre": [
    basalAreaPerAcre(9, 0.1),
    basalAreaPerAcre(16, 0.2),
  ],
  // New calculation records (no follow-up; second slot unused).
  "forest-cruiser:trunk-diameter:dbh-place": [4.5, 4.5],
  "forest-cruiser:trunk-diameter:circ-to-diam": [roundTo(dbhFromCircumference(62.8), 0), 0],
  "forest-cruiser:tree-height:percent-meaning": [50, 0],
  "forest-cruiser:tree-height:percent-height": [roundTo(heightFromPercent(80, 50, 5), 0), 0],
  "forest-cruiser:tree-height:slope-signs": [(100 * (60 - -20)) / 100, 0],
  "forest-cruiser:spacing-and-plots:acre-size": [43560, 0],
  "forest-cruiser:spacing-and-plots:expand-tenth": [14 * plotExpansionFactor(0.1), 0],
  "forest-cruiser:spacing-and-plots:factor-size": [plotExpansionFactor(0.25), 0],
  "forest-cruiser:basal-area-and-volume:basal-calc": [roundTo(basalAreaSqFt(10), 2), 0],
  "forest-cruiser:basal-area-and-volume:per-acre-basal": [8 * plotExpansionFactor(0.1), 0],
};

/** The recomputed [main, follow-up] values for an item, or null. */
export function recomputedValues(itemId: string): [number, number] | null {
  return RECOMPUTED[itemId] ?? null;
}


/**
 * Multiple-choice corrects must not share one slot. An all-first
 * set (or any all-same set) is a position tell, and so is a set
 * where half or more of the corrects sit in slot A. Four-choice
 * answers must use every slot from A through D.
 */
function assertChoicePositions(records: readonly { id?: string; answer?: unknown }[]): void {
  const slots: number[] = [];
  const four: number[] = [];
  for (const record of records) {
    const id = typeof record.id === "string" ? record.id : "(missing id)";
    const answer = record.answer;
    if (answer === null || typeof answer !== "object") continue;
    const parts = [answer as { choices?: unknown; correct?: unknown; followUp?: unknown }];
    const follow = (answer as { followUp?: unknown }).followUp;
    if (follow !== null && follow !== undefined) parts.push(follow as { choices?: unknown; correct?: unknown });
    for (const part of parts) {
      const choices = part.choices;
      const correct = part.correct;
      if (!Array.isArray(choices) || choices.length < 2 || typeof correct !== "string") continue;
      const index = choices.indexOf(correct);
      if (index < 0) {
        throw new Error(`${id}: correct is not among choices`);
      }
      slots.push(index);
      if (choices.length >= 4) four.push(index);
    }
  }
  if (slots.length < 2) return;
  if (new Set(slots).size < 2) {
    throw new Error("choice positions: every multiple-choice correct sits in the same slot");
  }
  const atZero = slots.filter((index) => index === 0).length;
  if (atZero * 2 >= slots.length) {
    throw new Error(
      `choice positions: ${atZero} of ${slots.length} multiple-choice corrects are first`,
    );
  }
  if (four.length > 0 && new Set(four).size < 4) {
    throw new Error("choice positions: four-choice corrects do not cover A through D");
  }
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateForestCruiserRecords(FOREST_CRUISER_RECORDS);
    console.log(`forest cruiser records: ${FOREST_CRUISER_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
