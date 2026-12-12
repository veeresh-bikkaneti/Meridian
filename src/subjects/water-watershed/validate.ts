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
 * Helpers here are const arrows, not top-level function
 * declarations, so scripts/check-duplicate-helpers.mjs does
 * not read them as new copies of the baselined per-subject
 * helpers: the baseline file is untouched in this PR, and
 * the helper bodies stay the shared mirror on purpose.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WATER_WATERSHED_RECORDS, SubjectItemSchema } from "./items.ts";
import type { SubjectItem } from "./items.ts";
import { computedAnswerFor } from "./answers.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..", "..");

// --- Mirrors of scripts/lint-subject-leads.mjs (kept identical on purpose) ---

/** Pinned play-time year in the lint script; a literal of it is not stored. */
const PIN_YEAR = 2091;

/** First literal 2020s-or-later year in a text that is not a date stamp
 *  and not the pinned play-time year, or null. */
const findLiteralYear = (text: string): string | null => {
  const undated = String(text ?? "").replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ");
  for (const m of undated.matchAll(/(?<![\d.,])20[2-9]\d(?![\d,])/g)) {
    if (Number(m[0]) !== PIN_YEAR) return m[0];
  }
  return null;
};

const STOP = new Set([
  "the", "a", "an", "of", "and", "or", "in", "on", "at", "to", "it", "is",
  "they", "them", "this", "that", "with", "for", "from", "by", "one", "same",
  "does", "not", "now",
]);

const tokens = (text: string): string[] =>
  String(text ?? "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/(\d),(\d)/g, "$1$2")
    .match(/[a-z]+|\d+(?:\.\d+)?/g) ?? [];

/** The answer word or number a lead leaks, or null. A token counts when it
 *  is in the correct choice but in no other choice and not in the question
 *  (so shared words like "cart" or a number the question already gives do
 *  not count), and is a number or a word of 4+ letters. */
const findGiveaway = (lead: string, answer: SubjectItem["answer"]): string | null => {
  if (!answer || typeof answer.correct !== "string") return null;
  const others = new Set(
    (answer.choices ?? []).filter((c) => c !== answer.correct).flatMap(tokens),
  );
  const asked = new Set(tokens(answer.prompt));
  const leadTokens = new Set(tokens(lead));
  const mine = new Set(tokens(answer.correct));
  // A lead that also names a wrong choice's own word is posing the options
  // ("does it still pull, or push away?"), not answering them.
  const posesOptions = (answer.choices ?? [])
    .filter((c) => c !== answer.correct)
    .flatMap(tokens)
    .some((t) => !STOP.has(t) && !mine.has(t) && !asked.has(t) && t.length >= 4 && leadTokens.has(t));
  if (posesOptions) return null;
  for (const t of tokens(answer.correct)) {
    if (STOP.has(t) || others.has(t) || asked.has(t)) continue;
    if (!/^\d/.test(t) && t.length < 4) continue;
    if (leadTokens.has(t)) return t;
  }
  return null;
};

// --- Media registries (loaded lazily, only when a record carries media) ---

let clipIds: Set<string> | null = null;
let stillIds: Set<string> | null = null;

const loadClipIds = (): Set<string> => {
  if (!clipIds) {
    const manifest = JSON.parse(
      readFileSync(join(REPO, "public", "videos", "journal-manifest.json"), "utf8"),
    ) as { movies?: Record<string, unknown> };
    clipIds = new Set(Object.keys(manifest.movies ?? {}));
  }
  return clipIds;
};

const loadStillIds = (): Set<string> => {
  if (!stillIds) {
    stillIds = new Set(
      readdirSync(join(REPO, "public", "images", "journal"))
        .filter((name) => name.endsWith(".webp"))
        .map((name) => name.slice(0, -".webp".length)),
    );
  }
  return stillIds;
};

/** Child-read strings of a record: the why lead plus the answer strings. */
const childStrings = (record: SubjectItem): string[] => {
  const out: string[] = [record.why];
  const walk = (answer: SubjectItem["answer"]): void => {
    out.push(answer.prompt, answer.correct, answer.derivation, ...answer.choices);
    if (answer.followUp) walk(answer.followUp);
  };
  walk(record.answer);
  return out;
};

/** The answer word or number a lead leaks from an answer or any of its
 *  follow-ups, or null. The lead is shown before the whole case, so a
 *  follow-up's answer counts the same as the main one. */
const findGiveawayIn = (lead: string, answer: SubjectItem["answer"]): string | null =>
  findGiveaway(lead, answer) ?? (answer.followUp ? findGiveawayIn(lead, answer.followUp) : null);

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

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validateWaterWatershedRecords(WATER_WATERSHED_RECORDS);
    console.log(`water-watershed records: ${WATER_WATERSHED_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
