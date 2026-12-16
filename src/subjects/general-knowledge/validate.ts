/**
 * General-knowledge records validator (Phase 3) — build-time check, run
 * from prebuild.
 *
 * Imports the records + schema from ./items.ts (down, Content) and zod
 * only. Checks per record: (a) schema parse, (b) answer present,
 * (c) giveaway — the lead (why) must not contain the answer, including
 * any follow-up answer, (d) every media id exists, (e) no stored
 * current year in child-read text, (f) no two records share an id.
 *
 * The giveaway and year checks mirror scripts/lint-subject-leads.mjs
 * (findGiveaway / findLiteralYear) exactly — same tokens, same stop list,
 * same date-stamp and pinned-year exclusions — so the validator and
 * lint:subjects cannot disagree about a lead. The validator scans the
 * same strings lint:subjects scans for a subject item: the why lead plus
 * the answer's child-read strings (prompt, choices, correct, derivation).
 *
 * The opera-years record is the one computed case: its play-time answer
 * is built per year by operaYearsEntry (answers.ts) and never stored.
 * The record carries the generator's output at the lint system's pinned
 * year (2091) as the specimen of the answer's shape — the same year
 * lint:subjects evaluates the item at, and the year findLiteralYear
 * excludes — so the record validates without storing a current year.
 *
 * No known giveaway cases: scripts/lint-subject-leads-baseline.json
 * baselines no general-knowledge lead, so KNOWN_GIVEAWAY_CASES is empty
 * and any leak throws.
 *
 * Media ids: clip ids are the keys of public/videos/journal-manifest.json
 * ("movies"); there is no still registry file, so still ids are the
 * filename stems in public/images/journal (*.webp). A still id that is
 * not a stem there fails, and that is documented, not worked around.
 */
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { childStrings, findGiveawayIn, findLiteralYear, loadClipIds, loadStillIds } from "../kit/validate-helpers.ts";
import { GENERAL_KNOWLEDGE_RECORDS, SubjectItemSchema } from "./items.ts";
import type { SubjectItem } from "./items.ts";


// The giveaway, year, media-registry and child-string checks live
// in ../kit/validate-helpers.ts (one shared copy) and mirror
// scripts/lint-subject-leads.mjs exactly — see that module.

/** Leaks lint:subjects already baselines (see the header): the record id
 *  and the exact token findGiveaway returns for it. A leak whose id and
 *  token both match an entry here is a known case, not a failure. Empty
 *  for general-knowledge: the baseline holds no GK lead. */
const KNOWN_GIVEAWAY_CASES: readonly { id: string; token: string }[] = [];

/**
 * Validate records, throwing an Error naming the record id and the rule
 * on the first failure.
 */
export function validateGeneralKnowledgeRecords(records: readonly unknown[]): void {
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
    // PT-2: an internal reviewer note never reaches a child —
    // a "Fit:" standards note in the player-visible lead fails.
    if (parsed.why.includes("Fit:")) {
      throw new Error(`${id}: lead carries an internal "Fit:" reviewer note`);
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

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateGeneralKnowledgeRecords(GENERAL_KNOWLEDGE_RECORDS);
    console.log(`general-knowledge records: ${GENERAL_KNOWLEDGE_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
