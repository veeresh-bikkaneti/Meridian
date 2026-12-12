/**
 * Shared subject-validator helpers — the single originals every
 * subject validator imports (check:duplicate-helpers rejects copies).
 * Extracted from src/subjects/math/validate.ts when Forest Cruiser
 * (PR #715) needed them: feature-layer validators cannot import
 * another subject, so shared code lives here in the kit (content
 * layer), where every subject can reach down to it.
 *
 * The giveaway and year checks mirror scripts/lint-subject-leads.mjs
 * (findGiveaway / findLiteralYear) exactly — same tokens, same stop
 * list, same date-stamp and pinned-year exclusions — so validators
 * and lint:subjects cannot disagree about a lead.
 *
 * Media ids: clip ids are the keys of
 * public/videos/journal-manifest.json ("movies"); there is no still
 * registry file, so still ids are the filename stems in
 * public/images/journal (*.webp).
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { SubjectItem } from "../math/items.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = join(HERE, "..", "..", "..");

// --- Mirrors of scripts/lint-subject-leads.mjs (kept identical on purpose) ---

/** Pinned play-time year in the lint script; a literal of it is not stored. */
const PIN_YEAR = 2091;

/** First literal 2020s-or-later year in a text that is not a date stamp
 *  and not the pinned play-time year, or null. */
export function findLiteralYear(text: string): string | null {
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
export function findGiveaway(lead: string, answer: SubjectItem["answer"]): string | null {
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

export function loadClipIds(): Set<string> {
  if (!clipIds) {
    const manifest = JSON.parse(
      readFileSync(join(REPO, "public", "videos", "journal-manifest.json"), "utf8"),
    ) as { movies?: Record<string, unknown> };
    clipIds = new Set(Object.keys(manifest.movies ?? {}));
  }
  return clipIds;
}

export function loadStillIds(): Set<string> {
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
export function childStrings(record: SubjectItem): string[] {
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
export function findGiveawayIn(lead: string, answer: SubjectItem["answer"]): string | null {
  return findGiveaway(lead, answer) ?? (answer.followUp ? findGiveawayIn(lead, answer.followUp) : null);
}

