/**
 * Mental Math records validator — build-time check, run from prebuild.
 *
 * Imports the records + schema from ./items.ts (down, Content) and zod
 * only. Checks per record: (a) schema parse, (b) answer present,
 * (c) giveaway — the lead (why) must not contain the answer, including
 * any follow-up answer, (d) every media id exists, (e) no stored
 * current year in child-read text, (f) no two records share an id,
 * (g) a numeric value agrees with the displayed correct answer.
 *
 * The giveaway and year checks mirror scripts/lint-subject-leads.mjs
 * (findGiveaway / findLiteralYear) exactly — same tokens, same stop list,
 * same date-stamp and pinned-year exclusions — so the validator and
 * lint:subjects cannot disagree about a lead. The validator scans the
 * same strings lint:subjects scans for a subject item: the why lead plus
 * the answer's child-read strings (prompt, choices, correct, derivation).
 *
 * Media ids: clip ids are the keys of public/videos/journal-manifest.json
 * ("movies"); there is no still registry file, so still ids are the
 * filename stems in public/images/journal (*.webp). A still id that is
 * not a stem there fails, and that is documented, not worked around.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { assertNoFitNote, childStrings, findGiveawayIn, findLiteralYear, loadClipIds, loadStillIds } from "../kit/validate-helpers.ts";
import { MENTAL_MATH_RECORDS, SubjectItemSchema } from "./items.ts";
import type { SubjectItem } from "./items.ts";


// The giveaway, year, media-registry and child-string checks live
// in ../kit/validate-helpers.ts (one shared copy) and mirror
// scripts/lint-subject-leads.mjs exactly — see that module.

/**
 * A round carrying a numeric value must display that value as its
 * correct answer: a purely numeric correct equals it exactly
 * (commas allowed), and a verdict correct (the digit-sum rounds,
 * whose value is the digit sum) states it among its numbers. A
 * correct edited without its value — or the reverse — fails here
 * instead of shipping a self-contradicting record.
 */
function assertCorrectMatchesValue(
  id: string,
  answer: SubjectItem["answer"],
  round: string,
): void {
  if (answer.value === undefined) return;
  const numbers =
    answer.correct
      .replace(/(\d),(?=\d)/g, "$1")
      .match(/\d+(?:\.\d+)?/g)
      ?.map(Number) ?? [];
  const numericOnly = /^[\d,]+(?:\.\d+)?$/.test(answer.correct.trim());
  const ok = numericOnly
    ? numbers.length === 1 && numbers[0] === answer.value
    : numbers.includes(answer.value);
  if (!ok) {
    throw new Error(
      `${id}: ${round} correct "${answer.correct}" does not match value ${answer.value}`,
    );
  }
}

/**
 * Validate records, throwing an Error naming the record id and the rule
 * on the first failure.
 */
export function validateMentalMathRecords(records: readonly unknown[]): void {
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
    assertNoFitNote(id, parsed.why);
    assertCorrectMatchesValue(id, parsed.answer, "main");
    if (parsed.answer.followUp) {
      assertCorrectMatchesValue(id, parsed.answer.followUp, "followUp");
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
  }
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateMentalMathRecords(MENTAL_MATH_RECORDS);
    console.log(`mental math records: ${MENTAL_MATH_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
