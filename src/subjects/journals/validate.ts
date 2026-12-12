/**
 * Journals records validator (Phase 3) — build-time check, run from prebuild.
 *
 * Imports the records + schema from ./items.ts (down, Content) and zod
 * only. Checks per record: (a) schema parse, (b) answer present,
 * (c) giveaway — the lead (why) must not contain the answer, including
 * any follow-up answer, (d) every media id exists, (e) no stored
 * current year in child-read text, (f) no two records share an id,
 * (g) a year-gap record still carries its anchor placeholders.
 *
 * The giveaway and year checks mirror scripts/lint-subject-leads.mjs
 * (findGiveaway / findLiteralYear) exactly — same tokens, same stop list,
 * same date-stamp and pinned-year exclusions — so the validator and
 * lint:subjects cannot disagree about a lead. The validator scans the
 * same strings lint:subjects scans for a subject item: the why lead plus
 * the answer's child-read strings (prompt, choices, correct, derivation).
 * For a year-gap record those strings are templates ({year} / {years});
 * the projected entry at the pinned year is asserted separately below.
 *
 * Media ids: clip ids are the keys of public/videos/journal-manifest.json
 * ("movies"); there is no still registry file, so still ids are the
 * filename stems in public/images/journal (*.webp). A still id that is
 * not a stem there fails, and that is documented, not worked around.
 * (All 16 journals records carry empty media today, so the registries
 * load only if a future record adds media.)
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { childStrings, findGiveawayIn, findLiteralYear, loadClipIds, loadStillIds } from "../kit/validate-helpers.ts";
import { JOURNAL_ITEM_IDS, JOURNAL_RECORDS, SubjectItemSchema } from "./items.ts";
import type { SubjectItem } from "./items.ts";
import { YEAR_GAP_ANCHORS, journalAnswers } from "./answers.ts";


/** The year the frozen fixture (records.test.ts) pins projections at. */
const PROJECTION_YEAR = 2026;

// The giveaway, year, media-registry and child-string checks live
// in ../kit/validate-helpers.ts (one shared copy) and mirror
// scripts/lint-subject-leads.mjs exactly — see that module.

/** Leaks lint:subjects already baselines (see the header): the record id
 *  and the exact token findGiveaway returns for it. A leak whose id and
 *  token both match an entry here is a known case, not a failure. No
 *  journals case is baselined today, so this list is empty. */
const KNOWN_GIVEAWAY_CASES: readonly { id: string; token: string }[] = [];

/**
 * Validate records, throwing an Error naming the record id and the rule
 * on the first failure.
 */
export function validateJournalRecords(records: readonly unknown[]): void {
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
    if (parsed.id in YEAR_GAP_ANCHORS) {
      // A year-gap record's answer is a template the generator in
      // answers.ts fills from the anchor year. Without its {year} /
      // {years} placeholders the anchor data is gone and the
      // projected answer would freeze or break.
      if (!parsed.answer.prompt.includes("{year}") || parsed.answer.correct !== "{years}") {
        throw new Error(
          `${id}: missing anchor data — a year-gap answer must carry its {year} and {years} placeholders`,
        );
      }
    }
    const leaked = findGiveawayIn(parsed.why, parsed.answer);
    if (leaked) {
      const known = KNOWN_GIVEAWAY_CASES.find((c) => c.id === parsed.id && c.token === leaked);
      if (!known) {
        throw new Error(
          `${id}: lead contains the answer (token "${leaked}"): the lead is shown before the question`,
        );
      }
      console.log(
        `known case: ${parsed.id}: lead contains the answer (token "${leaked}") — ` +
          `baselined in scripts/lint-subject-leads-baseline.json; content unchanged in this PR`,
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

/**
 * The records alone cannot prove a computed answer: at the pinned
 * year, every live id's projected answer must exist and be
 * well-formed (correct is one of the choices, prompt and derivation
 * present).
 */
export function assertJournalAnswersAtYear(year: number): void {
  const answers = journalAnswers(year);
  for (const id of JOURNAL_ITEM_IDS) {
    const entry = answers[id];
    if (!entry) {
      throw new Error(`${id}: no projected answer at year ${year}`);
    }
    if (!entry.prompt || !entry.derivation || !entry.choices.includes(entry.correct)) {
      throw new Error(`${id}: projected answer at year ${year} is not well-formed`);
    }
  }
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateJournalRecords(JOURNAL_RECORDS);
    assertJournalAnswersAtYear(PROJECTION_YEAR);
    console.log(`journals records: ${JOURNAL_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
