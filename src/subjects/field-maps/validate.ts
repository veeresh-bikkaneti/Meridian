/**
 * Field Maps records validator. Not wired into prebuild while the
 * subject ships dark; validate.test.ts runs the exported validate().
 *
 * Checks per record: schema parse, answer present, giveaway, no stored
 * current year, unique ids, known media ids, and — for every computed
 * item — the stored answer equals field-math.ts (via expected.ts).
 *
 * Giveaway and year checks mirror scripts/lint-subject-leads.mjs.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FIELD_MAPS_RECORDS, SubjectItemSchema } from "./items.ts";
import type { SubjectItem } from "./items.ts";
import { computedFollowUp, computedMain, promptGivens } from "./expected.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..", "..");

const PIN_YEAR = 2091;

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

function findGiveaway(lead: string, answer: SubjectItem["answer"]): string | null {
  if (!answer || typeof answer.correct !== "string") return null;
  const others = new Set(
    (answer.choices ?? []).filter((c) => c !== answer.correct).flatMap(tokens),
  );
  const asked = new Set(tokens(answer.prompt));
  const leadTokens = new Set(tokens(lead));
  const mine = new Set(tokens(answer.correct));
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

function childStrings(record: SubjectItem): string[] {
  const out: string[] = [record.why];
  const walk = (answer: SubjectItem["answer"]): void => {
    out.push(answer.prompt, answer.correct, answer.derivation, ...answer.choices);
    if (answer.followUp) walk(answer.followUp);
  };
  walk(record.answer);
  return out;
}

function findGiveawayIn(lead: string, answer: SubjectItem["answer"]): string | null {
  return findGiveaway(lead, answer) ?? (answer.followUp ? findGiveawayIn(lead, answer.followUp) : null);
}

function textHasNumber(text: string, value: number): boolean {
  const flat = text.replace(/(\d),(\d)/g, "$1$2");
  const token = String(value).replace(/\./g, "\\.");
  return new RegExp(`(?<![\\d.])${token}(?![\\d.])`).test(flat);
}

function assertGivens(parsed: SubjectItem): void {
  const givens = promptGivens(parsed.id);
  if (!givens) return;
  for (const value of givens.prompt) {
    if (!textHasNumber(parsed.answer.prompt, value)) {
      throw new Error(`${parsed.id}: prompt is missing the given ${value}`);
    }
  }
  const follow = parsed.answer.followUp;
  for (const value of givens.followUp) {
    if (!follow || !textHasNumber(follow.prompt, value)) {
      throw new Error(`${parsed.id}: follow-up prompt is missing the given ${value}`);
    }
  }
}

function assertComputed(parsed: SubjectItem): void {
  const main = computedMain(parsed.id);
  if (typeof parsed.answer.value === "number" && !main) {
    throw new Error(`${parsed.id}: numeric answer has no field-math spec`);
  }
  if (main && (parsed.answer.value !== main.rounded || parsed.answer.correct !== main.correct)) {
    throw new Error(
      `${parsed.id}: stored answer does not match field-math (expected ${main.correct}, value ${main.rounded})`,
    );
  }
  if (
    main &&
    parsed.id === "field-maps:compass:azimuth-dial" &&
    textHasNumber(parsed.answer.prompt, main.rounded)
  ) {
    throw new Error(
      `${parsed.id}: prompt states the azimuth the dial asks for (${main.rounded})`,
    );
  }
  const follow = computedFollowUp(parsed.id);
  const got = parsed.answer.followUp;
  if (got && typeof got.value === "number" && !follow) {
    throw new Error(`${parsed.id}: numeric follow-up has no field-math spec`);
  }
  if (follow) {
    if (!got || got.value !== follow.rounded || got.correct !== follow.correct) {
      throw new Error(
        `${parsed.id}: stored follow-up does not match field-math (expected ${follow.correct}, value ${follow.rounded})`,
      );
    }
  }
  assertGivens(parsed);
}

/** Validate records. Defaults to the shipped Field Maps records. */
export function validate(records: readonly unknown[] = FIELD_MAPS_RECORDS): void {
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
    assertComputed(parsed);
  }
}

const isMain =
  process.argv[1] !== undefined &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  try {
    validate();
    console.log(`field maps records: ${FIELD_MAPS_RECORDS.length} valid`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
