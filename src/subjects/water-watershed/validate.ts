/**
 * Water & Watershed records validator — build-time check,
 * run from validate.test.ts (CI `npm test` runs it). Not
 * wired into package.json prebuild in this PR; that wiring
 * is owed later (see Open in the PR comment).
 *
 * Imports the records + schema from ./items.ts and the
 * computed answers from ./answers.ts. Checks per record:
 * (a) schema parse, (b) answer present, (c) giveaway — the
 * lead (why) must not contain the answer, including any
 * follow-up answer, (d) every media id exists, (e) no
 * stored current year in child-read text, (f) no two
 * records share an id, (g) computed answer — a record with
 * an entry in COMPUTED_INPUTS must store the answer the
 * pure functions compute for its own inputs (case-insensitive,
 * with a leading "The " ignored, so a choice can read as a
 * sentence while the computation stays a bare value).
 *
 * The giveaway and year checks mirror
 * scripts/lint-subject-leads.mjs (findGiveaway /
 * findLiteralYear) exactly — same tokens, same stop list,
 * same date-stamp and pinned-year exclusions — so the
 * validator and lint:subjects cannot disagree about a lead.
 * The validator scans the same strings lint:subjects scans
 * for a subject item: the why lead plus the answer's
 * child-read strings (prompt, choices, correct, derivation).
 *
 * The giveaway, year, media-registry and child-string
 * helpers live in ../kit/validate-helpers.ts (one shared
 * copy, imported below); the six baselined duplicate
 * groups they formed are deleted in this round.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { childStrings, findGiveawayIn, findLiteralYear, loadClipIds, loadStillIds } from "../kit/validate-helpers.ts";
import { WATER_WATERSHED_RECORDS, SubjectItemSchema } from "./items.ts";
import type { SubjectItem } from "./items.ts";
import { computedAnswerFor } from "./answers.ts";
import { WATER_COVERAGE, WATER_LESSONS, WATER_LESSON_RECORDS } from "./lessons.ts";
import { assertCoverage } from "../kit/coverage-validator.ts";
import type { CoverageRow, WaterLesson } from "./lessons.ts";


// The giveaway, year, media-registry and child-string checks live
// in ../kit/validate-helpers.ts (one shared copy) and mirror
// scripts/lint-subject-leads.mjs exactly — see that module.

/** Compare a stored correct choice against a computed value:
 *  case-insensitive, with a leading "The " ignored, so the
 *  choice can read as a sentence ("The east outlet") while
 *  the computation stays a bare value ("the east outlet"). */
const sameAnswer = (stored: string, computed: string): boolean => {
  const normalize = (text: string): string =>
    text.toLowerCase().replace(/^the /, "").trim();
  return normalize(stored) === normalize(computed);
};

/**
 * Validate records, throwing an Error naming the record id and the rule
 * on the first failure.
 */
export const validateWaterWatershedRecords = (records: readonly unknown[]): void => {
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
    const computed = computedAnswerFor(parsed.id);
    if (computed !== null && !sameAnswer(parsed.answer.correct, computed)) {
      throw new Error(
        `${id}: stored answer "${parsed.answer.correct}" disagrees with the computed answer "${computed}": the computation is the source of truth`,
      );
    }
  }
};



/** Teach-first coverage: every record mapped, taught subset of lesson covers, vocab taught. */
export const validateWaterCoverage = (
  records: readonly { id: string }[],
  coverage: Record<string, CoverageRow> = WATER_COVERAGE,
  lessons: readonly WaterLesson[] = WATER_LESSONS,
): void => {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  for (const lesson of lessons) {
    if (lesson.covers.length === 0 || lesson.vocabulary.length === 0 || !lesson.practice || lesson.teach.length === 0 || lesson.teach.some((t) => !t.trim()) || lesson.sources.length === 0) {
      throw new Error(`${lesson.id}: section needs teaching text, sources, vocabulary and practice before quiz`);
    }
    for (const v of lesson.vocabulary) {
      if (!lesson.covers.includes(v.conceptId)) {
        throw new Error(`${lesson.id}: vocabulary "${v.term}" not in covers checklist`);
      }
    }
  }
  for (const record of records) {
    const row = coverage[record.id];
    if (!row) throw new Error(`${record.id}: no lessonId/coverage row (quiz before lesson)`);
    const lesson = byId.get(row.lessonId);
    if (!lesson) throw new Error(`${record.id}: unknown lesson ${row.lessonId}`);
    if (lesson.topicId !== row.topicId) throw new Error(`${record.id}: topic/lesson mismatch`);
    for (const concept of row.taughtConcepts) {
      if (!lesson.covers.includes(concept)) {
        throw new Error(`${record.id}: untaught concept "${concept}" not in ${lesson.id} covers`);
      }
    }
  }
};

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateWaterWatershedRecords(WATER_WATERSHED_RECORDS);
    validateWaterCoverage(WATER_WATERSHED_RECORDS);
    assertCoverage(WATER_WATERSHED_RECORDS, WATER_LESSON_RECORDS);
    console.log(`water-watershed records: ${WATER_WATERSHED_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
