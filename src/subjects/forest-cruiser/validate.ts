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
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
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

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..", "..");

// --- Mirrors of scripts/lint-subject-leads.mjs (kept identical on purpose) ---

/** Pinned play-time year in the lint script; a literal of it is not stored. */
const PIN_YEAR = 2091;

/** First literal 2020s-or-later year in a text that is not a date stamp
 *  and not the pinned play-time year, or null. */
function findLiteralYear(text: string): string | null {
  const undated = String(text ?? "").replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ");
  for (const m of undated.matchAll(/(?<![\d.,])20[2-9]\d(?![\d,])/g)) {
    if (Number(m[0]) !== PIN_YEAR) return m[0];
  }
  return null;
}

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
function findGiveaway(lead: string, answer: SubjectItem["answer"]): string | null {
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
}

// --- Media registries (loaded lazily, only when a record carries media) ---

let clipIds: Set<string> | null = null;
let stillIds: Set<string> | null = null;

function loadClipIds(): Set<string> {
  if (!clipIds) {
    const manifest = JSON.parse(
      readFileSync(join(REPO, "public", "videos", "journal-manifest.json"), "utf8"),
    ) as { movies?: Record<string, unknown> };
    clipIds = new Set(Object.keys(manifest.movies ?? {}));
  }
  return clipIds;
}

function loadStillIds(): Set<string> {
  if (!stillIds) {
    stillIds = new Set(
      readdirSync(join(REPO, "public", "images", "journal"))
        .filter((name) => name.endsWith(".webp"))
        .map((name) => name.slice(0, -".webp".length)),
    );
  }
  return stillIds;
}

/** Child-read strings of a record: the why lead plus the answer strings. */
function childStrings(record: SubjectItem): string[] {
  const out: string[] = [record.why];
  const walk = (answer: SubjectItem["answer"]): void => {
    out.push(answer.prompt, answer.correct, answer.derivation, ...answer.choices);
    if (answer.followUp) walk(answer.followUp);
  };
  walk(record.answer);
  return out;
}

/** The answer word or number a lead leaks from an answer or any of its
 *  follow-ups, or null. The lead is shown before the whole case, so a
 *  follow-up's answer counts the same as the main one. */
function findGiveawayIn(lead: string, answer: SubjectItem["answer"]): string | null {
  return findGiveaway(lead, answer) ?? (answer.followUp ? findGiveawayIn(lead, answer.followUp) : null);
}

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
    const recomputed = RECOMPUTED[parsed.id];
    if (!recomputed) {
      throw new Error(`${id}: no recomputed-answer entry: add its givens to RECOMPUTED`);
    }
    if (parsed.answer.value !== recomputed[0]) {
      throw new Error(
        `${id}: stored answer ${parsed.answer.value} does not equal the recomputed ${recomputed[0]}`,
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
      const graded = Number(answer.correct.replace(/,/g, "").match(/-?[0-9]+(?:\.[0-9]+)?/)?.[0]);
      if (graded !== answer.value) {
        throw new Error(
          `${id}: graded ${where} "${answer.correct}" does not equal the stored value ${answer.value}`,
        );
      }
    }
  }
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
};

/** The recomputed [main, follow-up] values for an item, or null. */
export function recomputedValues(itemId: string): [number, number] | null {
  return RECOMPUTED[itemId] ?? null;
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
